"""make_voice.py - voice.wav + words.json for a Dryly Told short.

Two engines, one narrator identity:

  1. CLOUD (preferred): Chatterbox clones the 10 s reference take in assets/kokoro_ref.wav
     (exaggeration=0.55, cfg_weight=0.45). That reference was synthesised from the permanent Kokoro blend
     0.55 * am_michael + 0.30 * am_fenrir + 0.15 * af_heart at speed 0.96, so the channel timbre survives.
  2. LOCAL fallback: the same Kokoro blend with dynamic per-sentence speed (weightier punchlines, brisker
     long explanations), so the read never sounds metronomic.

Both engines synthesise sentence by sentence (0.22 s between sentences, 0.35 s before a punchline / twist /
callback, 0.15 s of silence at the very start), then the take gets the studio warmth pass in ffmpeg at 48 kHz
(highpass 85 Hz, +2 dB at 220 Hz, gentle compression, loudnorm to -16 LUFS).
faster-whisper supplies the word timings, which are force-aligned onto the script we know was spoken.

Usage
  python make_voice.py SCRIPT.md                       # reads the "## Voice script" section
  python make_voice.py SCRIPT.md --dry-run             # parse + normalise + print only
  python make_voice.py SCRIPT.md --engine kokoro       # force the local fallback
  python make_voice.py SCRIPT.md --engine chatterbox   # force the cloud clone (fails if not installed)
  python make_voice.py --text "one line to test" --out tmp/vtest
  python make_voice.py --retime --out audio            # re-time an existing voice.wav
  python make_voice.py SCRIPT.md --voice af_heart --speed 1.0    # one-off override, not the channel voice

Outputs (in --out, default "audio")
  voice.wav    mono 24-bit, 48 kHz, warmed + loudness-normalised (mix.py reads it as-is)
  words.json   {"engine", "voice", "blend", "speed", "model", "sample_rate", "duration", "speech_end",
                "words_per_second", "lead_silence", "gaps", "text", "words": [{"word", "start", "end"}, ...]}
  script.txt   the exact normalised text that was spoken (so --retime can re-align it)

Notes
  - Markdown beat labels (lines ending in ":") and rules ("---") are dropped: only spoken lines are read.
  - Numbers are spoken the way a person says them: 1919 -> "nineteen nineteen", 1907 -> "nineteen oh seven".
  - Clock times are spoken: 3:17 -> "three seventeen", 12:30 -> "twelve thirty", 7:05 -> "seven oh five".
  - PRONOUNCE below is the pronunciation guard: it removes TTS trap words before synthesis.
  - Word timings come from faster-whisper and are meant to be spot-checked afterwards (see AGENTS.md).
"""

from __future__ import annotations

import argparse
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from pathlib import Path

KOKORO_SR = 24000   # Kokoro-82M native rate
OUT_SR = 48000      # everything downstream (mix.py / dsp.py) runs at 48 kHz
LEAD_SILENCE = 0.15  # never clip the first syllable
SENT_GAP = 0.22      # between normal sentences
BEAT_GAP = 0.35      # before a punchline, a Lucklily/Unfortunately twist, or the final callback
TAIL_SILENCE = 0.30  # room after the last word
HEAD_PAD = 0.03      # natural pad kept at the start of every trimmed take
TAIL_PAD = 0.08      # natural pad kept after the last sample of every trimmed take

# The permanent channel narrator. Weights must sum to 1.0.
VOICE_BLEND = {"am_michael": 0.55, "am_fenrir": 0.30, "af_heart": 0.15}
DEFAULT_VOICE = "blend"
DEFAULT_SPEED = 0.96

# Chatterbox clones this clean 10 s reference take (made by scripts/make_kokoro_ref.py from the blend above).
CHATTERBOX_REF = Path(__file__).resolve().parent / "assets" / "kokoro_ref.wav"
CHATTERBOX_EXAGGERATION = 0.55
CHATTERBOX_CFG_WEIGHT = 0.45
# Chatterbox on CPU spends most of its time on per-call overhead. Synthesising 5 sentences in one call is
# roughly 4x faster than 5 calls, while still keeping the text short enough to stay stable. If a chunk
# stalls past the timeout, the whole take is re-rendered with Kokoro so the narrator identity never mixes.
CHATTERBOX_CHUNK_SENTENCES = max(1, int(os.environ.get("CHATTERBOX_CHUNK_SENTENCES", "5")))
CHATTERBOX_CHUNK_TIMEOUT = max(30.0, float(os.environ.get("CHATTERBOX_CHUNK_TIMEOUT", "240")))

# Dynamic local Kokoro speed: never one flat tempo. Beat lines lean back, long explanations move.
SPEED_BEAT = 0.92
SPEED_SHORT = 0.94
SPEED_LONG = 0.99
SPEED_BASE = 0.96
SPEED_MIN, SPEED_MAX = 0.90, 1.02

# Calibrated 2026-11-27: this blend at 0.96 speaks ~2.65 words/s of speech once Kokoro's own padding is trimmed
# (rich, unhurried storytelling). 55-70 s therefore needs roughly 150-180 spoken words.
EST_WPS = 2.65
RATE_BAND = (2.4, 3.0)

# ---------------------------------------------------------------- pronunciation guard
# Applied to every spoken line before synthesis. Keep entries lowercase-insensitive (\b boundaries).
PRONOUNCE = [
    (r"\bhalving\b", "cutting in half"),
    (r"\bauditor\b", "investigator"),
    (r"\bauditors\b", "investigators"),
    (r"\bunluckily\b", "unfortunately"),
    (r"\bkm/h\b", "kilometres an hour"),
    (r"\bmph\b", "miles an hour"),
    (r"\be\.g\.\b", "for example"),
    (r"\bi\.e\.\b", "that is"),
    (r"\bvs\.\b", "versus"),
    (r"\bMr\.\b", "Mister"),
    (r"\bMrs\.\b", "Missus"),
    (r"\bDr\.\b", "Doctor"),
    (r"\bSt\.\b", "Saint"),
]

_ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen "
         "sixteen seventeen eighteen nineteen").split()
_TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split()

# A 4-digit number is a year unless a unit follows it ("1500 metres", "1080 px").
_YEAR_RE = re.compile(r"(?<![\d$.,])\b(1[0-9]{3}|20[0-9]{2})\b(?!\s*(?:px|p\b|metres?|meters?|m\b|mm|cm|km|kg|"
                      r"tonnes?|tons?|gallons?|litres?|liters?|feet|ft|dollars?|people|frames?|fps|hz|khz))", re.I)

# Clock times: "3:17" must be spoken "three seventeen", never "three thousand seven".
# The minute must be two digits (00-59), so ratios like "16:9" are left alone.
_CLOCK_RE = re.compile(r"(?<![\d:])(\d{1,2}):([0-5]\d)(?![\d:])")


def num_words(n: int) -> str:
    if n < 20:
        return _ONES[n]
    if n < 100:
        t, o = divmod(n, 10)
        return _TENS[t - 2] + (f"-{_ONES[o]}" if o else "")
    if n < 1000:
        h, r = divmod(n, 100)
        return f"{_ONES[h]} hundred" + (f" and {num_words(r)}" if r else "")
    return str(n)


def year_words(y: int) -> str:
    """1919 -> nineteen nineteen, 1907 -> nineteen oh seven, 1900 -> nineteen hundred, 2004 -> two thousand four."""
    if 1000 <= y <= 1999:
        hi, lo = divmod(y, 100)
        if lo == 0:
            return f"{num_words(hi)} hundred"
        if lo < 10:
            return f"{num_words(hi)} oh {_ONES[lo]}"
        return f"{num_words(hi)} {num_words(lo)}"
    if y == 2000:
        return "two thousand"
    if 2001 <= y <= 2009:
        return f"two thousand {_ONES[y - 2000]}"
    if 2010 <= y <= 2099:
        hi, lo = divmod(y, 100)
        return f"{num_words(hi)} {num_words(lo)}"
    return str(y)


def clock_words(hour: int, minute: int) -> str:
    """3:17 -> three seventeen, 12:30 -> twelve thirty, 7:05 -> seven oh five, 3:00 -> three o'clock."""
    h = hour % 12 or 12
    if minute == 0:
        return f"{num_words(h)} o'clock"
    if minute < 10:
        return f"{num_words(h)} oh {_ONES[minute]}"
    return f"{num_words(h)} {num_words(minute)}"


def normalise(text: str) -> str:
    """Speakable text: clock times and years in words, trap words replaced, whitespace collapsed."""
    for pat, rep in PRONOUNCE:
        text = re.sub(pat, rep, text, flags=re.I)
    text = _CLOCK_RE.sub(lambda m: clock_words(int(m.group(1)), int(m.group(2))), text)
    text = _YEAR_RE.sub(lambda m: year_words(int(m.group(1))), text)
    return re.sub(r"\s+", " ", text).strip()


# ---------------------------------------------------------------- script parsing
def parse_script(path: Path) -> list[str]:
    """Spoken paragraphs from a .md (its '## Voice script' section) or a plain .txt file."""
    raw = path.read_text(encoding="utf-8")
    if path.suffix.lower() in {".md", ".markdown"}:
        if "## Voice script" not in raw:
            sys.exit(f"{path}: no '## Voice script' section")
        raw = raw.split("## Voice script", 1)[1]
        raw = re.split(r"\n##\s", raw, maxsplit=1)[0]
    out = []
    for line in raw.splitlines():
        s = line.strip()
        if not s or s.startswith("---") or s.endswith(":"):
            continue  # rule or beat label ("Hook:", "Setting:", ...)
        out.append(re.sub(r"\s+", " ", s))
    if not out:
        sys.exit(f"{path}: no spoken lines found")
    return out


def split_sentences(paragraph: str) -> list[str]:
    # "2.3 million" is safe: the split needs whitespace after the punctuation.
    return [s.strip() for s in re.split(r"(?<=[.!?])\s+", paragraph.strip()) if s.strip()]


BEAT_OPENER = re.compile(r"^(luckily|unfortunately|unluckily|but|then)\b", re.I)
PUNCHLINE = re.compile(r"(never across|except once|with paint|half as thick)", re.I)


def is_beat(sentence: str, index: int, total: int) -> bool:
    """A sentence that deserves the longer 0.35 s run-up: a twist opener, a punchline, or the callback."""
    return index == total - 1 or bool(BEAT_OPENER.match(sentence)) or bool(PUNCHLINE.search(sentence))


def plan_sentences(paragraphs: list[str]) -> list[tuple[str, float]]:
    """(spoken sentence, silence AFTER it) for the whole script."""
    sentences = [s for p in paragraphs for s in split_sentences(p)]
    plan = []
    for i, s in enumerate(sentences):
        if i == len(sentences) - 1:
            gap = TAIL_SILENCE
        else:
            gap = BEAT_GAP if is_beat(sentences[i + 1], i + 1, len(sentences)) else SENT_GAP
        plan.append((normalise(s), gap))
    return plan


def speed_for(sentence: str, index: int, total: int) -> float:
    """Local Kokoro fallback tempo. Beat lines and the callback lean back; long explanations move.

    Chatterbox ignores this (it copies the cadence of the reference take), but a local render still needs
    shape, so every sentence gets its own speed inside the 0.90-1.02 band.
    """
    words = len(sentence.split())
    if index == total - 1 or is_beat(sentence, index, total):
        s = SPEED_BEAT
    elif words >= 20:
        s = SPEED_LONG
    elif words <= 7:
        s = SPEED_SHORT
    else:
        s = SPEED_BASE
    return round(min(SPEED_MAX, max(SPEED_MIN, s)), 3)


# ---------------------------------------------------------------- synthesis
def load_voice(pipe, spec: str):
    """A blended voice tensor (the channel narrator) or one named Kokoro voice."""
    if spec != "blend":
        return pipe.load_voice(spec)
    total = None
    for name, weight in VOICE_BLEND.items():
        v = pipe.load_voice(name) * weight
        total = v if total is None else total + v
    print("  voice blend: " + " + ".join(f"{w:.2f}*{n}" for n, w in VOICE_BLEND.items()), flush=True)
    return total


def trim_silence(x, sr: int = KOKORO_SR, thresh_db: float = -45.0, head: float = HEAD_PAD,
                 tail: float = TAIL_PAD):
    """Kokoro/Chatterbox put their own 0.3-0.5 s of silence around every take. Strip it, keep a small natural
    pad, so the scripted 0.22 / 0.35 s pauses are the pauses the viewer actually hears."""
    import numpy as np

    thr = 10 ** (thresh_db / 20)
    idx = np.flatnonzero(np.abs(x) > thr)
    if not len(idx):
        return x
    a = max(0, idx[0] - int(head * sr))
    b = min(len(x), idx[-1] + int(tail * sr))
    x = x[a:b].copy()
    f = min(int(0.005 * sr), len(x) // 2)  # 5 ms fade, so a cut never clicks
    if f:
        ramp = np.linspace(0.0, 1.0, f, dtype="float32")
        x[:f] *= ramp
        x[-f:] *= ramp[::-1]
    return x


def _join_gap(chunks: list, gap: float, sr: int) -> None:
    import numpy as np

    insert = max(0.05, gap - HEAD_PAD - TAIL_PAD)
    chunks.append(np.zeros(int(insert * sr), dtype="float32"))


def synthesise_kokoro(plan: list[tuple[str, float]], voice: str, speed: float) -> tuple:
    """Local fallback: the channel blend, one sentence at a time, with dynamic speed."""
    import numpy as np
    from kokoro import KPipeline

    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    vt = load_voice(pipe, voice)
    chunks = [np.zeros(int(LEAD_SILENCE * KOKORO_SR), dtype="float32")]
    for i, (text, gap) in enumerate(plan, 1):
        t0 = time.time()
        this_speed = speed if voice != DEFAULT_VOICE else speed_for(text, i - 1, len(plan))
        audio = [a for _, _, a in pipe(text, voice=vt, speed=this_speed)]
        if not audio:
            sys.exit(f"Kokoro returned no audio for sentence {i}: {text!r}")
        joined = np.concatenate(
            [a.detach().cpu().numpy() if hasattr(a, "detach") else np.asarray(a) for a in audio]
        ).astype("float32")
        joined = trim_silence(joined, KOKORO_SR)
        chunks.append(joined)
        _join_gap(chunks, gap, KOKORO_SR)
        print(f"  [{i}/{len(plan)}] {len(joined) / KOKORO_SR:5.2f}s @ {this_speed:.2f}x +{gap:.2f}s  "
              f"{text[:58]}", flush=True)
        print(f"        ({time.time() - t0:.1f}s to synthesise)", flush=True)
    return np.concatenate(chunks), KOKORO_SR


def chatterbox_available() -> bool:
    return importlib.util.find_spec("chatterbox") is not None and CHATTERBOX_REF.exists()


class ChunkTimeout(RuntimeError):
    """A Chatterbox chunk exceeded its watchdog. The caller must fall back to a clean Kokoro take."""


def chatterbox_chunks(plan: list[tuple[str, float]], size: int) -> list[tuple[str, float, int]]:
    """Group 5–6 sentences per Chatterbox call: (text, gap after the group, sentence count)."""
    groups: list[tuple[str, float, int]] = []
    for start in range(0, len(plan), size):
        group = plan[start : start + size]
        text = " ".join(sentence for sentence, _ in group)
        groups.append((text, group[-1][1], len(group)))
    return groups


def _chatterbox_generate(model, text: str, ref: Path, timeout: float):
    """Run one generate call behind a watchdog so one stalled chunk cannot hang the whole autopilot."""
    box: dict = {}

    def run() -> None:
        try:
            box["wav"] = model.generate(
                text,
                audio_prompt_path=str(ref),
                exaggeration=CHATTERBOX_EXAGGERATION,
                cfg_weight=CHATTERBOX_CFG_WEIGHT,
            )
        except BaseException as exc:  # noqa: BLE001 - surfaced on the caller's thread
            box["error"] = exc

    worker = threading.Thread(target=run, name="chatterbox-chunk", daemon=True)
    worker.start()
    worker.join(timeout)
    if worker.is_alive():
        raise ChunkTimeout(f"Chatterbox chunk exceeded {timeout:.0f}s")
    if "error" in box:
        raise box["error"]
    return box["wav"]


def synthesise_chatterbox(plan: list[tuple[str, float]], ref: Path) -> tuple:
    """Cloud voice: clone assets/kokoro_ref.wav in 5–6 sentence chunks, with feeling.

    exaggeration 0.55 keeps the deadpan dry but lets punchlines land; cfg_weight 0.45 keeps it close to the
    reference timbre without flattening the read. Grouping sentences cuts CPU time roughly 4x. Each chunk has
    a watchdog; a stalled chunk raises ChunkTimeout so the caller can render the whole script with Kokoro.
    """
    import numpy as np
    import torch
    from chatterbox.tts import ChatterboxTTS

    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"  chatterbox clone of {ref.name} on {device} "
          f"(exaggeration={CHATTERBOX_EXAGGERATION}, cfg_weight={CHATTERBOX_CFG_WEIGHT})", flush=True)
    model = ChatterboxTTS.from_pretrained(device=device)
    sr = int(getattr(model, "sr", KOKORO_SR))
    groups = chatterbox_chunks(plan, CHATTERBOX_CHUNK_SENTENCES)
    print(f"  {len(plan)} sentences in {len(groups)} chunks of up to {CHATTERBOX_CHUNK_SENTENCES} "
          f"(watchdog {CHATTERBOX_CHUNK_TIMEOUT:.0f}s/chunk)", flush=True)
    chunks = [np.zeros(int(LEAD_SILENCE * sr), dtype="float32")]
    for i, (text, gap, count) in enumerate(groups, 1):
        t0 = time.time()
        wav = _chatterbox_generate(model, text, ref, CHATTERBOX_CHUNK_TIMEOUT)
        if hasattr(wav, "detach"):
            wav = wav.detach().cpu().numpy()
        joined = np.asarray(wav, dtype="float32").reshape(-1)
        joined = trim_silence(joined, sr)
        chunks.append(joined)
        _join_gap(chunks, gap, sr)
        print(f"  [chunk {i}/{len(groups)} · {count} sentences] {len(joined) / sr:5.2f}s +{gap:.2f}s  "
              f"{text[:58]}", flush=True)
        print(f"        ({time.time() - t0:.1f}s to synthesise)", flush=True)
    return np.concatenate(chunks), sr


def synthesise(plan: list[tuple[str, float]], voice: str, speed: float, engine: str,
               ref: Path) -> tuple:
    """Try the requested engine, fall back to dynamic Kokoro if Chatterbox cannot run."""
    if engine == "chatterbox":
        try:
            return synthesise_chatterbox(plan, ref)
        except ChunkTimeout as exc:
            print(f"  WARNING: {exc}; discarding the partial take and re-rendering with dynamic Kokoro",
                  flush=True)
        except Exception as exc:  # noqa: BLE001 - a cloud hiccup must not kill the daily short
            if not chatterbox_available():
                raise
            print(f"  WARNING: Chatterbox failed ({exc}); falling back to dynamic Kokoro", flush=True)
    return synthesise_kokoro(plan, voice, speed)


def write_raw(path: Path, samples, sr: int = KOKORO_SR) -> None:
    import numpy as np
    import soundfile as sf

    peak = float(np.max(np.abs(samples))) or 1.0
    if peak > 1.0:  # only scale down, never boost
        samples = samples / peak * 0.99
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, samples, sr, subtype="PCM_16")


# The studio warmth pass. Same chain on every short: gentle low cut, a little body at 220 Hz, soft compression,
# then -16 LUFS / -1.5 dBTP, resampled to 48 kHz with soxr.
POLISH = ("highpass=f=85,"
          "equalizer=f=220:width_type=o:width=1:g=2,"
          "acompressor=threshold=-18dB:ratio=3:attack=5:release=80,"
          "loudnorm=I=-16:TP=-1.5:LRA=11,"
          f"aresample={OUT_SR}:resampler=soxr")


def polish(src: Path, dst: Path) -> None:
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg not found on PATH (needed for the voice warmth pass)")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(src),
           "-af", POLISH, "-ar", str(OUT_SR), "-ac", "1", "-c:a", "pcm_s24le", str(dst)]
    subprocess.run(cmd, check=True)


def measure(path: Path) -> tuple[float | None, float | None]:
    """Integrated LUFS + true peak, from ffmpeg's ebur128 summary (best effort)."""
    try:
        r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-af", "ebur128=peak=true",
                            "-f", "null", "-"], capture_output=True, text=True, timeout=600)
        tail = r.stderr[r.stderr.rfind("Summary:"):]
        i = re.search(r"I:\s*(-?[\d.]+)\s*LUFS", tail)
        p = re.search(r"Peak:\s*(-?[\d.]+)\s*dBFS", tail)
        return (float(i.group(1)) if i else None, float(p.group(1)) if p else None)
    except Exception:  # noqa: BLE001 - measurement is a nicety, never fatal
        return None, None


# ---------------------------------------------------------------- word timings
def transcribe(wav: Path, model_name: str, text: str | None = None) -> list[dict]:
    from faster_whisper import WhisperModel

    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    segments, info = model.transcribe(str(wav), language="en", word_timestamps=True, beam_size=5, vad_filter=False)
    words = []
    for seg in segments:
        for w in seg.words or []:
            token = w.word.strip()
            if not token:
                continue
            words.append({"word": token, "start": round(float(w.start), 3), "end": round(float(w.end), 3)})
    print(f"  whisper: {len(words)} words, detected language {info.language} ({info.language_probability:.2f})")
    if text:
        words = align_to_text(words, text)
    words = fix_timings(words)
    # whisper pins the first word to 0.0 even when the file opens on silence; honour the real 0.15 s lead-in
    if words and words[0]["start"] < LEAD_SILENCE:
        words[0]["start"] = round(min(LEAD_SILENCE, max(0.0, words[0]["end"] - 0.04)), 3)
    return words


def _norm(token: str) -> str:
    return re.sub(r"[^a-z0-9']", "", token.lower())


def align_to_text(asr: list[dict], text: str) -> list[dict]:
    """Force-align the script we KNOW was spoken onto whisper's timings.

    Whisper mishears the odd word ("league feel" for "League field"); the timing is still right, so keep the
    timings and restore our own words. Equal runs are paired 1:1; a replaced run is spread over the ASR span
    weighted by token length; words whisper dropped are interpolated between their neighbours.
    """
    import difflib

    written = text.split()
    if not written or not asr:
        return asr
    a = [_norm(w["word"]) for w in asr]
    b = [_norm(t) for t in written]
    out: list[dict | None] = [None] * len(b)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag != "equal":
            continue
        for k in range(j2 - j1):
            out[j1 + k] = {"word": written[j1 + k], "start": asr[i1 + k]["start"], "end": asr[i1 + k]["end"]}
    # spread each replaced ASR run over the written tokens that replaced it
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if tag != "replace" or i2 == i1 or j2 == j1:
            continue
        t0, t1 = asr[i1]["start"], asr[i2 - 1]["end"]
        span = max(t1 - t0, 0.05 * (j2 - j1))
        weights = [max(1, len(b[j])) for j in range(j1, j2)]
        total = sum(weights)
        acc = 0.0
        for k in range(j2 - j1):
            s = t0 + span * acc / total
            acc += weights[k]
            out[j1 + k] = {"word": written[j1 + k], "start": round(s, 3), "end": round(t0 + span * acc / total, 3)}
    # interpolate holes (words whisper inserted or dropped)
    i = 0
    while i < len(out):
        if out[i] is not None:
            i += 1
            continue
        j = i
        while j < len(out) and out[j] is None:
            j += 1
        prev_end = out[i - 1]["end"] if i > 0 else 0.0
        next_start = out[j]["start"] if j < len(out) else prev_end + 0.3 * (j - i)
        step = max(next_start - prev_end, 0.04) / (j - i)
        for k in range(i, j):
            out[k] = {"word": written[k], "start": round(prev_end + step * (k - i), 3),
                      "end": round(prev_end + step * (k - i + 1), 3)}
        i = j
    return [w for w in out if w]


def fix_timings(words: list[dict], min_dur: float = 0.04) -> list[dict]:
    """Whisper occasionally emits zero-length words ("a", "and"). Give each a short real span that never
    starts before the previous word ends. Never shift a start backwards (that creates overlaps) and never
    truncate a real word. Hand-fix afterwards where it still reads wrong."""
    fixed = 0
    prev_end = 0.0
    for w in words:
        if w["start"] < prev_end:
            w["start"] = round(prev_end, 3)
        if w["end"] - w["start"] < min_dur:
            w["end"] = round(w["start"] + min_dur, 3)
            fixed += 1
        prev_end = w["end"]
    if fixed:
        print(f"  fixed {fixed} zero-length word(s)")
    return words


# ---------------------------------------------------------------- main
def main() -> None:
    ap = argparse.ArgumentParser(description="Kokoro-82M channel voice + faster-whisper word timings")
    ap.add_argument("script", nargs="?", help="SCRIPT.md or a plain .txt")
    ap.add_argument("--text", help="synthesise this text instead of a file (quick test)")
    ap.add_argument("--out", default="audio", help="output folder (default: audio)")
    ap.add_argument("--voice", default=DEFAULT_VOICE,
                    help=f"'blend' for the channel narrator, or one Kokoro voice id (default: {DEFAULT_VOICE})")
    ap.add_argument("--speed", type=float, default=DEFAULT_SPEED, help=f"speaking rate (default: {DEFAULT_SPEED})")
    ap.add_argument("--engine", default="auto", choices=["auto", "chatterbox", "kokoro"],
                    help="auto = Chatterbox when installed, else dynamic Kokoro (default: auto)")
    ap.add_argument("--ref", default=str(CHATTERBOX_REF),
                    help=f"Chatterbox clone reference wav (default: {CHATTERBOX_REF})")
    ap.add_argument("--model", default="small.en", help="faster-whisper model (default: small.en)")
    ap.add_argument("--retime", action="store_true",
                    help="skip synthesis: re-transcribe an existing <out>/voice.wav and rewrite words.json")
    ap.add_argument("--dry-run", action="store_true", help="parse, normalise and print only")
    args = ap.parse_args()

    if args.text:
        paragraphs = [re.sub(r"\s+", " ", args.text.strip())]
    elif args.script:
        paragraphs = parse_script(Path(args.script))
    elif args.retime:
        paragraphs = []
    else:
        ap.error("give a script file or --text")

    out = Path(args.out)
    wav = out / "voice.wav"

    if args.retime:
        if not wav.exists():
            sys.exit(f"{wav} not found: run without --retime first")
        engine = "retime"
        import soundfile as sf
        duration = sf.info(str(wav)).duration
        txt = out / "script.txt"
        text = txt.read_text(encoding="utf-8").strip() if txt.exists() else ""
        print(f"re-timing {wav}  {duration:.2f}s with {args.model}")
        words = transcribe(wav, args.model, text=text)
        plan = []
    else:
        plan = plan_sentences(paragraphs)
        total_words = sum(len(s.split()) for s in (p for p, _ in plan))
        want_cb = args.engine == "chatterbox" or (args.engine == "auto" and chatterbox_available())
        engine_label = "chatterbox clone" if want_cb else "dynamic kokoro fallback"
        print(f"{len(paragraphs)} paragraph(s), {len(plan)} sentence(s), {total_words} words, "
              f"voice {args.voice} @ {args.speed}x, engine {engine_label}")
        for i, (s, gap) in enumerate(plan, 1):
            mark = "  <- beat" if gap == BEAT_GAP else ""
            local = speed_for(s, i - 1, len(plan))
            print(f"  {i:2d}. +{gap:.2f}s {local:.2f}x {s}{mark}")
        if args.dry_run:
            speech = total_words / EST_WPS
            gaps = sum(g for _, g in plan) + LEAD_SILENCE
            print(f"\n~{EST_WPS} w/s -> speech {speech:.1f}s + gaps {gaps:.1f}s = {speech + gaps:.1f}s "
                  f"(target 50-58 s)")
            return

        out.mkdir(parents=True, exist_ok=True)
        ref = Path(args.ref)
        engine = "chatterbox" if want_cb else "kokoro"
        if engine == "chatterbox" and not ref.exists():
            if args.engine == "chatterbox":
                sys.exit(f"{ref} not found: run python scripts/make_kokoro_ref.py first")
            print(f"  {ref} missing; using dynamic Kokoro", flush=True)
            engine = "kokoro"
        print(f"\nsynthesising ({len(plan)} sentences, {engine})...", flush=True)
        samples, native_sr = synthesise(plan, args.voice, args.speed, engine, ref)
        with tempfile.TemporaryDirectory(prefix="voice_") as td:
            raw = Path(td) / "voice_raw.wav"
            write_raw(raw, samples, native_sr)
            print("warming the voice (ffmpeg: highpass 85, +2 dB @ 220 Hz, compressor, loudnorm -16 LUFS, 48 kHz)")
            polish(raw, wav)
        import soundfile as sf
        duration = sf.info(str(wav)).duration
        text = "\n".join(s for s, _ in plan)
        (out / "script.txt").write_text(text + "\n", encoding="utf-8")
        lufs, tp = measure(wav)
        if lufs is not None:
            print(f"  polished: {lufs:.1f} LUFS, true peak {tp:.1f} dBFS, {OUT_SR} Hz, {duration:.2f}s")
        print(f"\nwrote {wav}  {duration:.2f}s")
        print("transcribing for word timings...")
        words = transcribe(wav, args.model, text=text)

    speech = words[-1]["end"] if words else 0.0
    rate = len(words) / speech if speech else 0.0
    meta = {
        "engine": engine,
        "voice": args.voice,
        "blend": {n: w for n, w in VOICE_BLEND.items()} if args.voice == "blend" else None,
        "chatterbox": ({"reference": str(Path(args.ref).as_posix()),
                        "exaggeration": CHATTERBOX_EXAGGERATION,
                        "cfg_weight": CHATTERBOX_CFG_WEIGHT} if engine == "chatterbox" else None),
        "speed": args.speed,
        "speeds": ([speed_for(s, i, len(plan)) for i, (s, _) in enumerate(plan)] if engine == "kokoro" else None),
        "model": args.model,
        "sample_rate": OUT_SR,
        "duration": round(duration, 3),
        "speech_end": round(speech, 3),
        "words_per_second": round(rate, 2),
        "lead_silence": LEAD_SILENCE,
        "gaps": {"sentence": SENT_GAP, "beat": BEAT_GAP, "tail": TAIL_SILENCE},
        "polish": POLISH,
        "text": text,
        "words": words,
    }
    (out / "words.json").write_text(json.dumps(meta, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {out / 'words.json'}  {len(words)} words, {rate:.2f} w/s of speech")
    if not RATE_BAND[0] <= rate <= RATE_BAND[1]:
        print(f"WARNING: {rate:.2f} w/s is outside the {RATE_BAND[0]}-{RATE_BAND[1]} band; "
              f"adjust --speed or the script length")
    if words:
        print(f"first word {words[0]['start']:.2f}s, last word ends {speech:.2f}s, file {duration:.2f}s")


if __name__ == "__main__":
    main()
