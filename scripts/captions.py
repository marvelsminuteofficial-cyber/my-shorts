#!/usr/bin/env python3
"""Ricks Clips-style word-by-word captions from audio/words.json (AGENTS.md rule 5).

usage: python scripts/captions.py audio/words.json out/short1/captions.ass

Writes an ASS karaoke track: one bold uppercase line in the lower third, thick black outline, and the word
being spoken highlighted yellow. The highlight is the only motion -- no spring pops (video-rules 3).
"""
import json
import os
import sys
from pathlib import Path

PLAY_RES_X, PLAY_RES_Y = 1080, 1920
# Heavy display face. CI installs Inter Black (public/fonts/Inter-Black.otf) and sets CAPTION_FONT=Inter.
FONT = os.environ.get("CAPTION_FONT", "Impact")
FONT_SIZE = 78
MARGIN_V = 620           # lower third, clear of the platform button zones
OUTLINE = 6
ACTIVE = "&H0038A8E8&"   # ASS AABBGGRR: brand mustard gold #E8A838
PLAIN = "&H00FFFFFF&"    # white
MAX_LINE_CHARS = 24      # 2-4 words per chunk at this size (AGENTS.md rule 6)
MAX_WORDS = 4


def groups(words):
    """split the word list into caption lines: sentence punctuation, long pauses, or length"""
    out, line = [], []
    for i, w in enumerate(words):
        line.append(w)
        nxt = words[i + 1] if i + 1 < len(words) else None
        chars = sum(len(x["word"]) + 1 for x in line)
        ends_sentence = w["word"].rstrip().endswith((".", "!", "?"))
        long_pause = nxt is None or (nxt["start"] - w["end"]) > 0.30
        if ends_sentence or long_pause or chars >= MAX_LINE_CHARS or len(line) >= MAX_WORDS:
            out.append(line)
            line = []
    if line:
        out.append(line)
    return out


def ts(t):
    ms = max(0, round(t * 1000))  # ASS is H:MM:SS.cc; work in milliseconds
    return f"{ms // 3600000}:{(ms // 60000) % 60:02d}:{(ms // 1000) % 60:02d}.{(ms % 1000) // 10:02d}"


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
Style: Caps,{FONT},{FONT_SIZE},{PLAIN},{PLAIN},&H00000000,&H00000000,-1,0,0,0,100,100,0.6,0,1,{OUTLINE},0,2,60,60,{MARGIN_V},1
"""
    events = ["", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    n = 0
    for line in groups(words):
        text = " ".join(w["word"].upper().strip() for w in line)
        for i, w in enumerate(line):
            start = w["start"]
            nxt = line[i + 1] if i + 1 < len(line) else None
            end = (nxt["start"] if nxt else w["end"]) + (0.10 if nxt else 0.0)
            end = max(end, w["end"] + 0.04)
            parts = []
            for j, x in enumerate(line):
                word = x["word"].upper().strip()
                col = ACTIVE if j == i else PLAIN
                parts.append(f"{{\\c{col}}}{word}")
            events.append(f"Dialogue: 0,{ts(start)},{ts(end)},Caps,,0,0,0,,{' '.join(parts)}")
            n += 1

    out_path.write_text(header + "\n".join(events) + "\n", encoding="utf-8")
    print(f"{out_path}: {len(words)} words -> {n} caption events, {sum(len(g) for g in groups(words))} words/lines "
          f"({len(groups(words))} lines), last end {ts(max(w['end'] for w in words))}")


if __name__ == "__main__":
    main()