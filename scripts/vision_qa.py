#!/usr/bin/env python3
"""Gemini vision gate for the two mandatory Dryly Told stills.

The cloud agent must never read a JPG/PNG itself (the NVIDIA endpoint rejects image inputs), so the
visual check is delegated to Gemini's REST API and reduced to machine-readable issues with exact fixes.

Usage
  python scripts/vision_qa.py
  python scripts/vision_qa.py out/frame0.jpg out/all_shots_sheet.jpg
  python scripts/vision_qa.py --script SCRIPT.md --json out/vision_qa.json

Environment
  GEMINI_API_KEY   required
  GEMINI_MODEL     optional, force one model instead of the free-tier fallback list
  GEMINI_TIMEOUT   optional, default 120 seconds per request

Model fallback order: gemini-3.8-flash, gemini-3.6-flash, gemini-3.5-flash-lite.
On HTTP 404/429/503 the response body is printed and the next model is tried. Any other HTTP error is fatal.

Exit 0 = both images pass. Exit 1 = blocked/buried/floating/mismatched shot, or the API failed.
Fix policy: at most MAX_FIX_ROUNDS = 2 QA rounds (initial check + one recheck). On a second failure, stop and
report the exact shot and fix instead of regenerating stills indefinitely.
"""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

API_ROOT = "https://generativelanguage.googleapis.com/v1beta/models"
GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"]
# Only these statuses mean "this model is unavailable or out of quota" and justify trying the next one.
FALLBACK_STATUSES = {404, 429, 503}
DEFAULT_TIMEOUT = int(os.environ.get("GEMINI_TIMEOUT", "120"))
# The author gets one check and one recheck after fixes. A third round is a hung loop, not more QA.
MAX_FIX_ROUNDS = 2

RUBRIC = """You are the final visual gate for a vertical 1080x1920 documentary short made in Three.js.
You see two images:
1) FRAME 0: the first rendered frame (0.0 s). It must be a wide, clear, bright, mid-action cold open.
2) SHOT SHEET: a 4-column grid of one still per beat, labelled S<id> <from>-<to> in reading order.

Fail the image if ANY of these are true:
- BLOCKED FRAME: a wall, roof, ground plane, vehicle body, prop or particle cloud fills most of the frame
  with no readable hero subject, or the camera is inside geometry (clipped polygons, backfaces, uniform
  black/white slab). Frame 0 must never be a blocked close-up of a surface.
- BURIED / UNDERGROUND CAMERA: the ground plane cuts through the camera, the camera looks at the underside
  of terrain, or the camera is below y=0 with no side cross-section cutaway showing the underground room.
  A legitimate underground shot is a clean side cross-section: a cut wall, a visible room, a camera outside
  the cut plane. Floating above a surface is fine; clipping through it is not.
- FLOATING BUILDING: a house, tower, skyscraper or prop hovers above the ground with a visible gap and no
  foundation/terrain contact, or its shadow is detached from its base.
- STORY MISMATCH: the visible subject contradicts the script line for that beat (e.g. a ship story shows a
  desert, a pipeline story shows an empty field). Use the supplied script as the source of truth.
- CALM FRAME 0: frame 0 is a static establishing shot, a title card, a fade from black, a texture close-up,
  or has no hero object and no visible stakes.
- DEAD TILE: a sheet tile is blank, black, white, an obvious placeholder, or repeats the previous tile.
- LABEL / OVERLAY VIOLATION: a headline, subtitle, body paragraph, telemetry bar, chip row, footer, source
  line or more than two tiny floating labels appears inside a beat.

Do not fail for style preferences (colour, lighting, low-poly look). Fail only the physical/visual errors
above. For every problem return the exact shot label and a concrete fix the scene author can apply.

Return strict JSON only, no markdown:
{
  "pass": true|false,
  "frame0": {"pass": true|false, "issues": [{"shot": "frame0", "problem": "...", "fix": "..."}]},
  "sheet":  {"pass": true|false, "issues": [{"shot": "S3", "problem": "...", "fix": "..."}]},
  "summary": "one sentence"
}
If an image is clean, return an empty issues array for it. Never invent an issue to seem useful.
"""


def mime_for(path: Path) -> str:
    return "image/png" if path.suffix.lower() == ".png" else "image/jpeg"


def inline_part(path: Path) -> dict:
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return {"inline_data": {"mime_type": mime_for(path), "data": data}}


def call_gemini(model: str, key: str, parts: list[dict], timeout: int) -> dict:
    url = f"{API_ROOT}/{model}:generateContent?key={key}"
    payload = {
        "contents": [{"role": "user", "parts": parts}],
        "generationConfig": {
            "temperature": 0.1,
            "responseMimeType": "application/json",
        },
    }
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json", "User-Agent": "DrylyToldVisionQA/1.0"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def http_error_body(exc: urllib.error.HTTPError) -> str:
    """Read the Gemini error body so a 404/429/503 is never reported as a blind status code."""
    try:
        raw = exc.read()
    except Exception:  # noqa: BLE001 - the HTTP status still gets reported
        return ""
    if isinstance(raw, bytes):
        return raw.decode("utf-8", errors="replace").strip()
    return str(raw).strip()


def extract_json(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start, end = text.find("{"), text.rfind("}")
        if start >= 0 and end > start:
            return json.loads(text[start : end + 1])
        raise


def script_excerpt(path: Path | None) -> str:
    if not path or not path.exists():
        return ""
    text = path.read_text(encoding="utf-8", errors="replace")
    match = re.search(r"^##\s+Voice script\s*$(.*?)(?=^##\s|\Z)", text, re.M | re.S | re.I)
    body = (match.group(1) if match else text).strip()
    return body[:6000]


def main() -> None:
    ap = argparse.ArgumentParser(description="Gemini visual gate for Dryly Told frame0 + shot sheet")
    ap.add_argument("frame0", nargs="?", default="out/frame0.jpg")
    ap.add_argument("sheet", nargs="?", default="out/all_shots_sheet.jpg")
    ap.add_argument("--script", default="SCRIPT.md", help="script used to judge story mismatch")
    ap.add_argument("--json", default="out/vision_qa.json", help="write the full verdict here")
    ap.add_argument("--model", default=os.environ.get("GEMINI_MODEL", ""),
                    help="force one model instead of the free-tier fallback list")
    ap.add_argument("--timeout", type=int, default=DEFAULT_TIMEOUT)
    args = ap.parse_args()

    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        sys.exit("FAIL: GEMINI_API_KEY is not set. Add the repository secret before running vision QA.")

    frame0 = Path(args.frame0)
    sheet = Path(args.sheet)
    missing = [str(p) for p in (frame0, sheet) if not p.exists()]
    if missing:
        sys.exit("FAIL: missing image(s): " + ", ".join(missing))

    script = script_excerpt(Path(args.script) if args.script else None)
    parts = [
        {"text": RUBRIC},
        {"text": "FRAME 0 (first rendered frame, 0.0 s):"},
        inline_part(frame0),
        {"text": "SHOT SHEET (one still per beat, S<id> <from>-<to>, reading order):"},
        inline_part(sheet),
    ]
    if script:
        parts.append({"text": "SCRIPT (source of truth for story matching):\n" + script})

    models = [args.model] if args.model else GEMINI_MODELS
    verdict: dict | None = None
    used_model = ""
    last_error = ""

    for index, model in enumerate(models):
        print(f"vision_qa: trying {model}", file=sys.stderr)
        try:
            response = call_gemini(model, key, parts, args.timeout)
            candidates = response.get("candidates") or []
            if not candidates:
                raise RuntimeError(f"no candidates: {json.dumps(response)[:500]}")
            text = "".join(
                p.get("text", "") for p in candidates[0].get("content", {}).get("parts", [])
            )
            verdict = extract_json(text)
            used_model = model
            break
        except urllib.error.HTTPError as exc:
            body = http_error_body(exc)
            last_error = f"{model} returned HTTP {exc.code} {exc.reason}"
            print(f"vision_qa: {last_error}", file=sys.stderr)
            print("vision_qa: Gemini response body:", file=sys.stderr)
            print(body or "(empty response body)", file=sys.stderr)
            if exc.code in FALLBACK_STATUSES and index + 1 < len(models):
                print(f"vision_qa: falling back to {models[index + 1]}", file=sys.stderr)
                continue
            sys.exit(f"FAIL: Gemini vision QA could not run ({last_error}); response body above.")
        except (urllib.error.URLError, TimeoutError, RuntimeError, json.JSONDecodeError) as exc:
            last_error = f"{model}: {type(exc).__name__}: {exc}"
            print(f"vision_qa: {last_error}", file=sys.stderr)
            sys.exit(f"FAIL: Gemini vision QA could not run ({last_error})")

    if verdict is None:
        sys.exit(f"FAIL: Gemini vision QA could not run ({last_error})")

    print(f"vision_qa: using {used_model}", file=sys.stderr)
    verdict["model"] = used_model
    verdict["fixRoundCap"] = MAX_FIX_ROUNDS
    out = Path(args.json)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(verdict, indent=2) + "\n", encoding="utf-8")

    issues: list[dict] = []
    for section in ("frame0", "sheet"):
        block = verdict.get(section) or {}
        issues.extend(block.get("issues") or [])

    passed = bool(verdict.get("pass")) and not issues
    for issue in issues:
        shot = issue.get("shot", "?")
        problem = issue.get("problem", "unspecified problem")
        fix = issue.get("fix", "no fix supplied")
        print(f"FAIL [{shot}] {problem}")
        print(f"     FIX: {fix}")

    print(f"vision_qa: {'PASS' if passed else 'FAIL'} — {verdict.get('summary', '')}")
    print(f"wrote {out}")
    if not passed:
        print(
            f"vision_qa: fix round cap is {MAX_FIX_ROUNDS}. Apply the fixes above and re-run once; "
            "if the recheck still fails, stop and report the exact shot and fix.",
            file=sys.stderr,
        )
        sys.exit(1)


if __name__ == "__main__":
    main()
