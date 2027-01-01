// writes ../cues.json : every landing, hit, word and scene change, straight from the beat grid in scene.js
import fs from 'fs'; const B = 60 / 124, b = k => +(k * B).toFixed(3), L = [];
const a = (t, what, kind) => L.push({ t: +(+t).toFixed(3), what, kind });
a(0, 'dark shop, a spark is already flying in', 'scene'); a(0, 'spark whoosh towards the cauldron (until 0.484)', 'move'); a(b(1), 'spark lands, fire catches under the cauldron', 'hit');
['The', 'cauldron', 'is', 'warm.'].forEach((w, i) => a(b(2 + i), `word "${w}"`, 'word')); a(2.75, 'one big bubble starts to swell (until 3.871)', 'move');
a(b(8), 'bubble pops, honey light floods the room, camera springs back', 'scene'); a(b(8), 'bubble pop', 'hit');
for (const [k, c, s] of [[9, 'pink', 'low'], [10, 'teal', 'high'], [11, 'amber', 'high'], [11.5, 'violet', 'low'], [12, 'green', 'high'], [12.5, 'blue', 'low'], [13, 'orange', 'low'], [13.5, 'magenta', 'high'], [14, 'sky blue', 'low'], [14.5, 'small yellow', 'high']]) a(b(k), `${c} bottle lands, ${s} shelf`, 'landing');
a(b(10), 'words "No combat."', 'word'); a(b(12), 'words "No pressure."', 'word'); a(b(14.5), 'small yellow bottle wobbles and settles (until 7.74)', 'move');
a(b(16), 'cut to the shop door', 'scene'); a(b(16), 'door creaks open, dragon shadow fills it (until about 8.4)', 'move'); a(7.86, 'shop bell rings', 'hit'); a(b(17), 'dragon eyes open', 'hit'); a(b(17), 'scroll drops in and unrolls', 'move');
a(b(17.35), 'quill starts writing "Your first customer is here."', 'word'); a(b(18.6), 'dragon head is in, polite nose puff', 'hit'); a(b(19.5), 'full stop: handwriting finished', 'word'); a(b(20), 'coin touches the counter', 'landing'); a(b(21), 'coin tips over and lies flat', 'landing'); a(b(21), 'dragon smiles, eyes closed', 'move'); a(b(21.72), 'scroll rolls up and leaves', 'move');
a(b(22), 'sign drops in: "Witch Shop Simulator"', 'landing'); a(b(22.6), 'dragon rests its chin on the counter, nose puff', 'landing'); a(b(23), 'small plank drops: "21 January"', 'landing'); a(b(23), 'small end line appears', 'word'); a(b(23.5), 'shy ghost floats out through the wall and waves', 'move'); a(b(24), 'dragon glances at the ghost', 'move'); a(13, 'end', 'end');
L.sort((x, y) => x.t - y.t); fs.writeFileSync('../cues.json', JSON.stringify(L, null, 1).replace(/\{\n\s+/g, '{ ').replace(/,\n\s+"(what|kind)/g, ', "$1').replace(/\n\s*\}/g, ' }') + '\n');
