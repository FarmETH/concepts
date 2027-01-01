# New Nörm concept film, source

Needs Node 22+ and ffmpeg.

```bash
npm install
npm run film
```

This writes `film-silent.mp4` here. Copy it up one folder to replace the published one.

- `src/build.mjs`: the whole film (drawings, words, colours, timing, cue list). `b(n)` is beat n at 124 BPM.
- `src/hand.js`: Tegaki handwriting, driven by the film's timeline.
- The cues are listed at the bottom of `src/build.mjs`; `../cues.json` is not rewritten automatically.
