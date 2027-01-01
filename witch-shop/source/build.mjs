// usage: node build.mjs  (needs: npm i three tegaki esbuild @fontsource/berkshire-swash @fontsource/nunito)
import { build } from 'esbuild';
await build({ entryPoints: ['scene.js'], bundle: true, format: 'iife', outfile: process.env.OUT || 'bundle.js', loader: { '.woff2': 'dataurl', '.ttf': 'dataurl', '.json': 'json', '.wasm': 'dataurl' }, nodePaths: [process.env.NM || 'node_modules'], logLevel: 'error', define: { 'import.meta.url': 'document.baseURI' } });
// Tegaki loads its Caveat files from next to the page
import { cpSync } from 'fs'; import { dirname, join } from 'path'; const d = dirname(process.env.OUT || 'bundle.js'); for (const f of ['caveat-29340492.ttf', 'caveat.woff2']) cpSync(join(process.env.NM || 'node_modules', 'tegaki/dist/fonts/caveat', f), join(d, f));
