#!/usr/bin/env python3
"""Dark Studio word-by-word captions from audio/words.json.

usage: python scripts/captions.py audio/words.json out/short1/captions.ass

Writes one ASS karaoke layer: 2-3 words per cue (<= 18 characters), crisp bold
white type, a thick #070B14 outline, a subtle shadow, and a glowing amber or
cyan active-word highlight. Every cue is clamped so it can never overlap the
next spoken word:

    end = min(word_end, next_word_start - 0.03)

The highlight is the only motion: no spring pops, no second caption layer.
"""
import json
import os
import sys
from pathlib import Path

PLAY_RES_X, PLAY_RES_Y = 1080, 1920
# Heavy display face. CI installs Inter Black (public/fonts/Inter-Black.otf) and sets CAPTION_FONT=Inter.
FONT = os.environ.get("CAPTION_FONT", "Impact")
FONT_SIZE = 56
MARGIN_L, MARGIN_R = 75, 75
MARGIN_V = 620           # lower third, clear of the platform button zones
OUTLINE = 6
SHADOW = 2
OUTLINE_COLOUR = "&H00140B07&"   # #070B14 (ASS AABBGGRR)
BACK_COLOUR = "&H64000000&"      # subtle shadow, 40% black
PLAIN = "&H00FFFFFF&"            # crisp white
ACTIVE_AMBER = "&H000B9EF5&"     # #F59E0B
ACTIVE_CYAN = "&H00F8BD38&"      # #38BDF8
MAX_LINE_CHARS = 18      # 2-3 words per cue at 56 px
MAX_WORDS = 3


def groups(words):
    """Split the word list into caption cues: sentence punctuation, long pauses, or length."""
    out, line = [], []
    for i, w in enumerate(words):
        projected = sum(len(x["word"]) for _, x in line) + len(line) + len(w["word"])
        if line and (projected > MAX_LINE_CHARS or len(line) >= MAX_WORDS):
            out.append(line)
            line = []
        line.append((i, w))
        nxt = words[i + 1] if i + 1 < len(words) else None
        ends_sentence = w["word"].rstrip().endswith((".", "!", "?"))
        long_pause = nxt is None or (nxt["start"] - w["end"]) > 0.30
        if ends_sentence or long_pause or len(line) >= MAX_WORDS:
            out.append(line)
            line = []
    if line:
        out.append(line)
    return out


def ts(t):
    ms = max(0, round(t * 1000))  # ASS is H:MM:SS.cc; work in milliseconds
    return f"{ms // 3600000}:{(ms // 60000) % 60:02d}:{(ms // 1000) % 60:02d}.{(ms % 1000) // 10:02d}"


def active_colour(word):
    """Amber is the default; cyan marks numbers and the last word of a sentence."""
    stripped = word.strip()
    if any(ch.isdigit() for ch in stripped) or stripped.endswith((".", "!", "?")):
        return ACTIVE_CYAN
    return ACTIVE_AMBER


def main():
    words_path, out_path = Path(sys.argv[1]), Path(sys.argv[2])
    words = json.loads(words_path.read_text(encoding="utf-8"))["words"]
    out_path.parent.mkdir(parents=True, exist_ok=True)

    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {PLAY_RES_X}
PlayResY: {PLAY_RES_Y}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Caps,{FONT},{FONT_SIZE},{PLAIN},{PLAIN},{OUTLINE_COLOUR},{BACK_COLOUR},-1,0,0,0,100,100,0.4,0,1,{OUTLINE},{SHADOW},2,{MARGIN_L},{MARGIN_R},{MARGIN_V},1
"""
    events = ["", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    n = 0
    cues = groups(words)
    for line in cues:
        for position, (global_index, word) in enumerate(line):
            start = word["start"]
            next_word = words[global_index + 1] if global_index + 1 < len(words) else None
            if next_word is not None:
                end = min(word["end"], next_word["start"] - 0.03)
            else:
                end = word["end"] + 0.15
            end = max(end, start + 0.05)  # a cue must still be visible for a blink
            parts = []
            for j, (_, x) in enumerate(line):
                text = x["word"].upper().strip()
                if j == position:
                    parts.append(f"{{\\c{active_colour(text)}\\blur1}}{text}")
                else:
                    parts.append(f"{{\\c{PLAIN}}}{text}")
            events.append(f"Dialogue: 0,{ts(start)},{ts(end)},Caps,,0,0,0,,{' '.join(parts)}")
            n += 1

    out_path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
    total_words = sum(len(g) for g in cues)
    print(f"{out_path}: {len(words)} words -> {n} caption events, {total_words} words/lines "
          f"({len(cues)} lines), last end {ts(max(w['end'] for w in words))}")


if __name__ == "__main__":
    main()
