# Dryly Told audio kit

Pure Python, no sample libraries. One voice, one dry editorial score, synthesized SFX.

```powershell
# 1. voice + word timings
python make_voice.py SCRIPT.md

# 2. score + SFX + ducking + master + 0.5 s tail
python templates/audio/mix.py
# -> audio/mix.wav (48 kHz stereo 24-bit, ≈ -15 LUFS, ≤ -1.5 dBTP)
```

`mix.py` reads `audio/voice.wav` and `audio/words.json`, then:

- normalises the voice to −16 LUFS and leaves it otherwise untouched,
- synthesises a sparse felt-piano / marimba bed at 84 BPM in D minor,
- auto-places paper slides on new sentences, pins on quarter marks, a stamp near the button and one restrained
  two-note turn motif,
- ducks the bed −3 dB under every speech span from `words.json`,
- masters to ≈ −15 LUFS / ≤ −1.5 dBTP,
- applies a **0.5 s fade-out to silence** as the final step.

Optional cue sheet (`--cues cues.json`):

```json
{
  "bpm": 84,
  "events": [
    { "at": 0.6, "type": "paper" },
    { "at": 3.1, "type": "pin" },
    { "at": 8.4, "type": "stamp" },
    { "at": 12.0, "type": "turn" }
  ]
}
```

Types: `paper`, `pin`, `stamp`, `type`, `mug`, `turn`.

`dsp.py` is the shared DSP/BS.1770 toolkit (filters, loudness, true peak, WAV I/O).
`read_wav` prefers `soundfile` so ffmpeg's WAVE_FORMAT_EXTENSIBLE 24-bit files load correctly.
