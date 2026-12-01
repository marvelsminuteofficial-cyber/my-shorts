#!/usr/bin/env python3
"""Programmatic gate for out/all_shots_sheet.jpg.

This does not replace a human/vision look; it catches the failures a look would catch first: a missing sheet,
blank/black/white tiles, a frozen tile, wrong grid size, or almost no colour separation between beats.

Usage
  python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats 10
  python scripts/sheet_qa.py out/all_shots_sheet.jpg --beats 10 --json out/sheet_qa.json

Exit 0 = pass, 1 = fail.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

try:
    from PIL import Image, ImageStat
except ImportError:
    sys.exit("pillow is required: python -m pip install pillow")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("sheet", nargs="?", default="out/all_shots_sheet.jpg")
    ap.add_argument("--beats", type=int, required=True, help="number of beats/tiles in the sheet")
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--json", default="")
    args = ap.parse_args()

    path = Path(args.sheet)
    if not path.exists():
        sys.exit(f"FAIL: {path} is missing")
    im = Image.open(path).convert("RGB")
    w, h = im.size
    cols = args.cols
    rows = math.ceil(args.beats / cols)
    expected = (270 * cols, 480 * rows)
    problems: list[str] = []
    if (w, h) != expected:
        problems.append(f"sheet is {w}x{h}, expected {expected[0]}x{expected[1]} for {args.beats} beats")

    tw, th = w // cols, h // rows
    tiles = []
    prev_hist = None
    for i in range(args.beats):
        c, r = i % cols, i // cols
        tile = im.crop((c * tw, r * th, (c + 1) * tw, (r + 1) * th))
        stat = ImageStat.Stat(tile)
        mean = sum(stat.mean) / 3
        std = sum(stat.stddev) / 3
        colors = len(tile.getcolors(maxcolors=1_000_000) or [])
        hist = tile.resize((32, 32)).histogram()
        drift = 0.0
        if prev_hist is not None:
            drift = sum(abs(a - b) for a, b in zip(hist, prev_hist)) / sum(hist)
        prev_hist = hist
        ok = mean > 18 and mean < 242 and std > 12 and colors > 500 and (i == 0 or drift > 0.012)
        if not ok:
            problems.append(
                f"tile {i + 1}: mean={mean:.1f} std={std:.1f} colors={colors} drift={drift:.3f}"
            )
        tiles.append({"tile": i + 1, "mean": round(mean, 1), "std": round(std, 1), "colors": colors, "drift": round(drift, 3), "ok": ok})

    result = {
        "sheet": str(path),
        "size": [w, h],
        "beats": args.beats,
        "grid": f"{cols}x{rows}",
        "pass": not problems,
        "problems": problems,
        "tiles": tiles,
    }
    if args.json:
        out = Path(args.json)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8")

    for t in tiles:
        print(f"  beat {t['tile']:2d}: mean {t['mean']:6.1f}  std {t['std']:5.1f}  colors {t['colors']:6d}  drift {t['drift']:.3f}  {'ok' if t['ok'] else 'FAIL'}")
    if problems:
        print("\nFAIL")
        for p in problems:
            print("  -", p)
        sys.exit(1)
    print(f"\nPASS  {path}  {w}x{h}  {args.beats} beats  {cols}x{rows}")


if __name__ == "__main__":
    main()
