import { TegakiEngine } from 'tegaki/core';
import caveat from 'tegaki/fonts/caveat';
window.makeHand = (el, text) => {
  const engine = new TegakiEngine(el, { font: caveat, text, time: { mode: 'controlled', value: 0, unit: 'progress' } });
  let v = 0;
  // plain property, so the film's GSAP timeline can tween it on every seek
  return { engine, get p() { return v; }, set p(x) { v = x; engine.update({ time: { mode: 'controlled', value: x, unit: 'progress' } }); } };
};
