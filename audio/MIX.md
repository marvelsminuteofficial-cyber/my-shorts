# audio/mix.wav — current state

**Voice-only master** (the score is not built yet).

- 48 kHz, stereo, 24-bit, **-15.0 LUFS** integrated, true peak **-2.7 dBFS**, 62.97 s.
- Built from `voice.wav` (the permanent channel narrator) with
  `pan=stereo|c0=c0|c1=c0,loudnorm=I=-15:TP=-1.2:LRA=11,aresample=48000:resampler=soxr`.
- `voice.wav` itself: mono, 24-bit, 48 kHz, -16.3 LUFS, true peak -1.5 dBFS.

Step 5 of the pipeline replaces this file with voice + music + SFX
(music +3 dB, SFX -6 dB, voice unchanged) at the same length. Until then this
file exists so the mux path (`ffmpeg -map 0:v:0 -map 1:a:0`) and the timing
checks have a valid 48 kHz master to point at.
