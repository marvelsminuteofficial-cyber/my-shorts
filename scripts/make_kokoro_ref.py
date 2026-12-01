"""make_kokoro_ref.py - build assets/kokoro_ref.wav, the Chatterbox clone reference.

One clean 10-second take of the permanent Dryly Told narrator:

    0.55 * am_michael + 0.30 * am_fenrir + 0.15 * af_heart      speed 0.96

The clip is deliberately plain: no music, no SFX, one voice, natural pauses. Chatterbox copies the timbre and
the unhurried storytelling cadence from it in the cloud, so this file is the channel voice's fingerprint.

Usage
  python scripts/make_kokoro_ref.py                 # writes assets/kokoro_ref.wav
  python scripts/make_kokoro_ref.py --out tmp/ref.wav

Requires: kokoro, soundfile, numpy, ffmpeg on PATH.
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 24000
OUT_SR = 48000

BLEND = {"am_michael": 0.55, "am_fenrir": 0.30, "af_heart": 0.15}
SPEED = 0.96

# ~22 spoken words at 2.65 w/s = 8.3 s, plus the scripted pauses = a 9.7 s take. Padded to exactly 10.0 s.
REF_TEXT = (
    "In nineteen eighteen, a single spark in a Minnesota forest became a firestorm. "
    "Twelve towns burned in four hours. Nobody saw it coming."
)

LEAD = 0.18
TAIL = 0.35
GAP = 0.28
TARGET = 10.0


def blend_voice(pipe):
    total = None
    for name, weight in BLEND.items():
        v = pipe.load_voice(name) * weight
        total = v if total is None else total + v
    return total


def trim(x: np.ndarray, thresh_db: float = -45.0, head: float = 0.03, tail: float = 0.10) -> np.ndarray:
    thr = 10 ** (thresh_db / 20)
    idx = np.flatnonzero(np.abs(x) > thr)
    if not len(idx):
        return x
    a = max(0, idx[0] - int(head * SR))
    b = min(len(x), idx[-1] + int(tail * SR))
    return x[a:b].copy()


def main() -> None:
    ap = argparse.ArgumentParser(description="Generate the 10 s Kokoro narrator reference for Chatterbox cloning")
    ap.add_argument("--out", default="assets/kokoro_ref.wav")
    args = ap.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found on PATH")

    from kokoro import KPipeline

    print("loading Kokoro-82M...", flush=True)
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    voice = blend_voice(pipe)
    print("  voice: " + " + ".join(f"{w:.2f}*{n}" for n, w in BLEND.items()) + f" @ {SPEED}x", flush=True)

    sentences = [s.strip() for s in REF_TEXT.replace("!", ".").replace("?", ".").split(".") if s.strip()]
    chunks = [np.zeros(int(LEAD * SR), dtype="float32")]
    for i, sentence in enumerate(sentences):
        print(f"  [{i + 1}/{len(sentences)}] {sentence}", flush=True)
        audio = [a for _, _, a in pipe(sentence + ".", voice=voice, speed=SPEED)]
        if not audio:
            sys.exit(f"Kokoro returned no audio for {sentence!r}")
        joined = np.concatenate(
            [a.detach().cpu().numpy() if hasattr(a, "detach") else np.asarray(a) for a in audio]
        ).astype("float32")
        joined = trim(joined)
        f = min(int(0.005 * SR), len(joined) // 2)
        if f:
            ramp = np.linspace(0.0, 1.0, f, dtype="float32")
            joined[:f] *= ramp
            joined[-f:] *= ramp[::-1]
        chunks.append(joined)
        chunks.append(np.zeros(int(GAP * SR), dtype="float32"))

    samples = np.concatenate(chunks).astype("float32")
    # Replace the final gap with the longer tail so the clip breathes out.
    samples = samples[: len(samples) - int(GAP * SR)]
    samples = np.concatenate([samples, np.zeros(int(TAIL * SR), dtype="float32")])

    # Fit exactly TARGET seconds: trim only silence at the end, pad if short.
    want = int(TARGET * SR)
    if len(samples) > want:
        samples = samples[:want]
    else:
        samples = np.concatenate([samples, np.zeros(want - len(samples), dtype="float32")])

    peak = float(np.max(np.abs(samples))) or 1.0
    if peak > 1.0:
        samples = samples / peak * 0.99

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="kokoro_ref_") as td:
        raw = Path(td) / "raw.wav"
        sf.write(raw, samples, SR, subtype="PCM_16")
        # Clean voice, no processing tricks: gentle high-pass, level to -16 LUFS, 48 kHz mono, 24-bit.
        af = "highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000:resampler=soxr"
        subprocess.run(
            ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(raw),
             "-af", af, "-ar", str(OUT_SR), "-ac", "1", "-c:a", "pcm_s24le", str(out)],
            check=True,
        )

    info = sf.info(str(out))
    print(f"\nwrote {out}  {info.duration:.2f}s  {info.samplerate} Hz  {info.channels} ch  {info.subtype}")
    if abs(info.duration - TARGET) > 0.02:
        print(f"WARNING: expected {TARGET:.1f}s, got {info.duration:.2f}s")


if __name__ == "__main__":
    main()
