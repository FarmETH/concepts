# Catomino film source

HyperFrames project (HTML + GSAP). All drawing and timing is in `assets/film.js`; words and styles are in `index.html`.

Built with: hyperframes@0.10.85 tegaki@1.2.1 gsap@3.15.1 esbuild@0.28.2 (Node 22+, ffmpeg).

Render, from this folder:

```bash
npx hyperframes@0.10.85 render . --fps 30 --crf 12 -o master.mp4
```

Make the small web file:

```bash
ffmpeg -y -i master.mp4 -an -c:v libx264 -preset slow -tune animation -b:v 3500k -maxrate 9000k -bufsize 12000k -pix_fmt yuv420p -pass 1 -f null - && ffmpeg -y -i master.mp4 -an -c:v libx264 -preset slow -tune animation -b:v 3500k -maxrate 9000k -bufsize 12000k -pix_fmt yuv420p -pass 2 -movflags +faststart ../film-silent.mp4
```

`../cues.json` is written by hand: if you change timing in `film.js`, update it too. `assets/tegaki.js` is a bundle of `tegaki-entry.js`:

```bash
npx esbuild tegaki-entry.js --bundle --format=iife --define:import.meta.url=TGBASE --banner:js="var TGBASE=new URL('assets/',document.baseURI).href;" --loader:.wasm=dataurl --outfile=assets/tegaki.js
```

Lint reports three errors inside `tegaki.js`; they are in its free-running mode, which this film does not use.
