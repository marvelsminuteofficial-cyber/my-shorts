#!/usr/bin/env python3
"""Dryly Told procedural mix: voice + original score + synthesized SFX.

Everything is generated with numpy; no sample libraries. The voice stays untouched, the score is ducked under
the words, SFX sit 6 dB under the bed, the master lands near -15 LUFS / <= -1.5 dBTP, and the last 0.5 s always
fades to silence (AGENTS.md rule 5).

Usage
  python templates/audio/mix.py                          # audio/voice.wav + audio/words.json -> audio/mix.wav
  python templates/audio/mix.py --cues my_cues.json      # explicit event table
  python templates/audio/mix.py --voice in.wav --out out/mix.wav

cues.json (optional):
  {
    "bpm": 84,
    "events": [
      {"at": 0.6, "type": "paper"},
      {"at": 3.1, "type": "pin"},
      {"at": 8.4, "type": "stamp"},
      {"at": 12.0, "type": "turn"}
    ]
  }
Types: paper, pin, stamp, type, turn, mug.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from dsp import SR, dbg, fades, integrated, ns, ramp, read_wav, true_peak, write_wav  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
FADE = 0.5

# D minor-ish, warm and dry. Root MIDI 50 = D3.
SCALE = [0, 3, 5, 7, 10, 12, 15]
ROOT_MIDI = 50


def midi_hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def felt_note(freq: float, dur: float, vel: float, seed: int) -> np.ndarray:
    """A short felt-piano-ish tone: fundamental + two soft partials, fast attack, exponential decay."""
    r = np.random.default_rng(seed)
    t = np.arange(ns(dur)) / SR
    env = np.exp(-t * (3.2 + 1.8 / max(dur, 0.2)))
    env *= 1 - np.exp(-t * 180)
    body = (
        np.sin(2 * np.pi * freq * t)
        + 0.34 * np.sin(2 * np.pi * freq * 2.003 * t)
        + 0.12 * np.sin(2 * np.pi * freq * 3.01 * t)
    )
    # tiny felt noise on the attack, then nothing
    attack = r.standard_normal(len(t)) * np.exp(-t * 55) * 0.025
    return (body * 0.5 + attack) * env * vel


def marimba(freq: float, dur: float, vel: float, seed: int) -> np.ndarray:
    t = np.arange(ns(dur)) / SR
    env = np.exp(-t * 7.5) * (1 - np.exp(-t * 400))
    y = np.sin(2 * np.pi * freq * t) + 0.28 * np.sin(2 * np.pi * freq * 4.02 * t)
    return y * env * vel


def paper(dur: float = 0.34, seed: int = 0) -> np.ndarray:
    r = np.random.default_rng(seed)
    n = ns(dur)
    t = np.arange(n) / SR
    x = r.standard_normal(n)
    # crude band-pass by differencing + smoothing (keeps the script dependency-free)
    x = np.diff(np.concatenate([[0.0], x]))
    k = max(1, ns(0.0012))
    x = np.convolve(x, np.ones(k) / k, mode="same")
    env = np.minimum(1, t / 0.02) * np.exp(-t * 9.0)
    return x * env * 0.22


def pin(seed: int = 0) -> np.ndarray:
    r = np.random.default_rng(seed)
    n = ns(0.09)
    t = np.arange(n) / SR
    click = r.standard_normal(n) * np.exp(-t * 260)
    tone = np.sin(2 * np.pi * 2450 * t) * np.exp(-t * 45)
    return (click * 0.5 + tone * 0.6) * 0.5


def stamp(seed: int = 0) -> np.ndarray:
    r = np.random.default_rng(seed)
    n = ns(0.34)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * (78 - 18 * t / 0.34) * t) * np.exp(-t * 16)
    grit = r.standard_normal(n) * np.exp(-t * 60)
    return (thud * 0.8 + grit * 0.18) * 0.65


def typeclick(seed: int = 0) -> np.ndarray:
    r = np.random.default_rng(seed)
    n = ns(0.05)
    t = np.arange(n) / SR
    return (r.standard_normal(n) * np.exp(-t * 200) * 0.5 + np.sin(2 * np.pi * 1600 * t) * np.exp(-t * 90) * 0.3) * 0.4


def mugclink(seed: int = 0) -> np.ndarray:
    n = ns(0.28)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 1180 * t) + 0.5 * np.sin(2 * np.pi * 1830 * t)) * np.exp(-t * 22) * 0.18


def turn_motif() -> np.ndarray:
    """One restrained two-note rise at the turn. Never a braam."""
    a = felt_note(midi_hz(57), 0.55, 0.20, 11)
    b = felt_note(midi_hz(62), 0.75, 0.22, 12)
    out = np.zeros(ns(1.4))
    out[: len(a)] += a
    off = ns(0.34)
    out[off : off + len(b)] += b
    return out


SFX = {"paper": paper, "pin": pin, "stamp": stamp, "type": typeclick, "mug": mugclink}


def load_words(path: Path) -> list[dict]:
    if not path.exists():
        return []
    meta = json.loads(path.read_text(encoding="utf-8"))
    words = meta.get("words", [])
    return [{"start": float(w["start"]), "end": float(w["end"])} for w in words if "start" in w and "end" in w]


def speech_spans(words: list[dict], merge: float = 0.32) -> list[list[float]]:
    spans: list[list[float]] = []
    for w in words:
        s, e = w["start"], w["end"]
        if spans and s - spans[-1][1] < merge:
            spans[-1][1] = max(spans[-1][1], e)
        else:
            spans.append([s, e])
    return spans


def make_music(duration: float, bpm: int, seed: int) -> np.ndarray:
    r = np.random.default_rng(seed)
    n = ns(duration)
    bed = np.zeros(n)
    beat = 60.0 / bpm
    # A slow broken chord every two beats, with a low root every bar.
    step = 0
    t = 0.35
    while t < duration - 0.1:
        chord = [0, 2, 4] if step % 2 == 0 else [1, 3, 5]
        for j, idx in enumerate(chord):
            note = felt_note(midi_hz(ROOT_MIDI + SCALE[idx] + 12), 1.6, 0.16, seed + step * 7 + j)
            off = ns(t + j * 0.045)
            if off < n:
                bed[off : off + len(note)] += note[: n - off]
        if step % 4 == 0:
            root = felt_note(midi_hz(ROOT_MIDI - 12), 2.8, 0.14, seed + step + 900)
            off = ns(t)
            bed[off : off + len(root)] += root[: n - off]
        # a soft marimba answer, sparse
        if step % 2 == 1:
            m = marimba(midi_hz(ROOT_MIDI + SCALE[r.integers(0, len(SCALE))] + 24), 0.45, 0.055, seed + step + 5)
            off = ns(t + beat * 0.55)
            if off < n:
                bed[off : off + len(m)] += m[: n - off]
        t += beat * 2
        step += 1

    # Low room tone so the silence is never digital.
    room = r.standard_normal(n)
    k = ns(0.02)
    room = np.convolve(room, np.ones(k) / k, mode="same")
    room *= np.linspace(1.0, 0.8, n)
    bed += room * 0.006
    return fades(bed, 0.02, 0.4)


def auto_events(duration: float, spans: list[list[float]], words: list[dict]) -> list[dict]:
    """Paper on new sentences, pins on quarter marks, a stamp near the button, type ticks on numbers."""
    ev: list[dict] = [{"at": 0.25, "type": "paper"}]
    # new sentence = a gap > 0.38 s between words
    for a, b in zip(words, words[1:]):
        if b["start"] - a["end"] > 0.38:
            ev.append({"at": round(b["start"] - 0.12, 3), "type": "paper"})
    for q in (0.28, 0.52, 0.76):
        ev.append({"at": round(duration * q, 3), "type": "pin"})
    ev.append({"at": round(max(0.5, duration - 1.5), 3), "type": "stamp"})
    if spans:
        ev.append({"at": round(min(duration - 2.0, max(spans[-1][0] - 0.2, duration * 0.78)), 3), "type": "turn"})
    return ev


def build(duration: float, bpm: int, events: list[dict], seed: int) -> np.ndarray:
    n = ns(duration)
    sfx = np.zeros(n)
    for i, e in enumerate(events):
        at = float(e["at"])
        kind = e["type"]
        if at < 0 or at >= duration:
            continue
        if kind == "turn":
            x = turn_motif()
        elif kind in SFX:
            x = SFX[kind](seed + i)
        else:
            continue
        off = ns(at)
        sfx[off : off + len(x)] += x[: n - off]
    return sfx


def duck_curve(n: int, spans: list[list[float]], depth_db: float = -3.0) -> np.ndarray:
    g = np.ones(n)
    target = dbg(depth_db)
    att, rel = ns(0.08), ns(0.45)
    for s, e in spans:
        a, b = max(0, ns(s) - att), min(n, ns(e) + rel)
        if a >= n or b <= 0:
            continue
        g[a:b] = target
    # smooth the blocky gain into a real envelope
    k = ns(0.08)
    kernel = np.ones(k) / k
    return np.convolve(g, kernel, mode="same")


def main() -> None:
    ap = argparse.ArgumentParser(description="Dryly Told procedural mix")
    ap.add_argument("--voice", default="audio/voice.wav")
    ap.add_argument("--words", default="audio/words.json")
    ap.add_argument("--out", default="audio/mix.wav")
    ap.add_argument("--cues", default="")
    ap.add_argument("--duration", type=float, default=0.0, help="override the mix length (default: voice length)")
    ap.add_argument("--bpm", type=int, default=84)
    ap.add_argument("--seed", type=int, default=7)
    args = ap.parse_args()

    voice_path = Path(args.voice)
    if not voice_path.exists():
        sys.exit(f"{voice_path} not found: run make_voice.py first")
    v, sr = read_wav(str(voice_path))
    if sr != SR:
        sys.exit(f"{voice_path} is {sr} Hz, expected {SR}")
    v = v[0] if v.shape[0] == 1 else v.mean(0)
    duration = args.duration or (len(v) / SR)
    n = ns(duration)
    voice = np.zeros(n)
    voice[: min(n, len(v))] = v[:n]

    # voice stays untouched except for a clean -16 LUFS reference level
    cur = integrated(voice)
    if np.isfinite(cur):
        voice *= dbg(-16.0 - cur)

    words = load_words(Path(args.words))
    spans = speech_spans(words)

    if args.cues:
        cues = json.loads(Path(args.cues).read_text(encoding="utf-8"))
        bpm = int(cues.get("bpm", args.bpm))
        events = cues.get("events", [])
    else:
        bpm = args.bpm
        events = auto_events(duration, spans, words)

    music = make_music(duration, bpm, args.seed)
    cur = integrated(music)
    if np.isfinite(cur):
        music *= dbg(-23.0 - cur)  # +3 dB over the old -26 bed
    music *= duck_curve(n, spans)

    sfx = build(duration, bpm, events, args.seed)
    peak = np.max(np.abs(sfx)) + 1e-12
    sfx = sfx / peak * dbg(-19.0)  # events sit about 6 dB under the bed

    mix = voice + music + sfx
    cur = integrated(mix)
    if np.isfinite(cur):
        mix *= dbg(-15.0 - cur)
    tp = true_peak(mix)
    if tp > -1.5:
        mix *= dbg(-1.5 - tp)

    # 0.5 s fade-out tail, always the last processing step
    mix = fades(np.stack([mix, mix]), 0.004, FADE)
    mix = np.clip(mix, -1.0, 1.0)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    write_wav(str(out), mix, bits=24)
    print(f"wrote {out}  {duration:.2f}s  {SR} Hz stereo 24-bit")
    print(f"  {len(words)} words, {len(spans)} speech spans, {len(events)} SFX events, {bpm} bpm")
    print(f"  integrated {integrated(mix):.1f} LUFS, true peak {true_peak(mix):.1f} dBTP, tail fade {FADE:.1f}s")


if __name__ == "__main__":
    main()
