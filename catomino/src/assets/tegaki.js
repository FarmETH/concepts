var TGBASE=new URL('assets/',document.baseURI).href;
(() => {
  // node_modules/tegaki/dist/features-EsyCjxeo.mjs
  var RTL_SCRIPT_RE = /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}\p{Script=Samaritan}\p{Script=Mandaic}\p{Script=Adlam}]/u;
  var LETTER_RE = /\p{L}/u;
  var COMMON_SCRIPT_RE = /[\p{Script=Common}\p{Script=Inherited}]/u;
  var DIGIT_RE = /\p{Nd}/u;
  function strongDirection(cp) {
    const ch = String.fromCodePoint(cp);
    if (DIGIT_RE.test(ch)) return "ltr";
    if (RTL_SCRIPT_RE.test(ch)) return "rtl";
    if (LETTER_RE.test(ch) && !COMMON_SCRIPT_RE.test(ch)) return "ltr";
    return null;
  }
  function paragraphDirection(text) {
    for (const ch of text) {
      const cp = ch.codePointAt(0);
      if (DIGIT_RE.test(ch)) continue;
      const direction = strongDirection(cp);
      if (direction) return direction;
    }
    return "ltr";
  }
  var BRACKET_PAIRS = /* @__PURE__ */ new Map([
    ["(", ")"],
    ["[", "]"],
    ["{", "}"],
    ["\u2329", "\u232A"],
    ["\u27E6", "\u27E7"],
    ["\u27E8", "\u27E9"],
    ["\u3008", "\u3009"],
    ["\uFF08", "\uFF09"],
    ["\uFF3B", "\uFF3D"],
    ["\uFF5B", "\uFF5D"]
  ]);
  var CLOSING_BRACKETS = new Map([...BRACKET_PAIRS].map(([open, close]) => [close, open]));
  var SEPARATOR_RE = /^[,.:/+\-\u00a0\u060c\u066b\u066c]$/u;
  var TERMINATOR_RE = /^[#$%\u00b0\u2030\u2031\u066a\p{Sc}]$/u;
  var ATTACHED_RE = /^[\p{M}\p{Cf}]$/u;
  function bracketPairs(text) {
    const pairs = [];
    const stack = [];
    for (let i = 0; i < text.length; i++) {
      const close = BRACKET_PAIRS.get(text[i]);
      if (close) {
        if (stack.length === 63) break;
        stack.push({
          at: i,
          close
        });
        continue;
      }
      if (!CLOSING_BRACKETS.has(text[i])) continue;
      for (let j = stack.length - 1; j >= 0; j--) {
        if (stack[j].close !== text[i]) continue;
        pairs.push([stack[j].at, i]);
        stack.length = j;
        break;
      }
    }
    return pairs.sort((a, b) => a[0] - b[0]);
  }
  function resolvedDirections(text, base) {
    const n = text.length;
    const own = new Array(n).fill(null);
    const attached = new Array(n).fill(false);
    for (let i = 0; i < n; ) {
      const cp = text.codePointAt(i);
      const ch = String.fromCodePoint(cp);
      const strong = strongDirection(cp);
      const type2 = strong ? DIGIT_RE.test(ch) ? "digit" : strong : null;
      const isAttached = !strong && i > 0 && ATTACHED_RE.test(ch);
      for (let k = i; k < i + ch.length; k++) {
        own[k] = isAttached ? own[i - 1] : type2;
        attached[k] = isAttached;
      }
      i += ch.length;
    }
    for (let i = 1; i < n - 1; i++) if (own[i] === null && own[i - 1] === "digit" && own[i + 1] === "digit" && SEPARATOR_RE.test(text[i])) own[i] = "digit";
    for (let i = 0; i < n; i++) {
      if (own[i] !== null || !TERMINATOR_RE.test(text[i])) continue;
      let end = i;
      while (end < n && own[end] === null && TERMINATOR_RE.test(text[end])) end++;
      if (own[i - 1] === "digit" || own[end] === "digit") own.fill("digit", i, end);
      i = end - 1;
    }
    const type = new Array(n).fill(null);
    let letter = base;
    for (let i = 0; i < n; i++) {
      const t = own[i];
      if (t === "digit") type[i] = letter;
      else if (t) type[i] = letter = t;
    }
    const before = (at) => {
      for (let k = at - 1; k >= 0; k--) if (type[k]) return type[k];
      return base;
    };
    for (const [open, close] of bracketPairs(text)) {
      let embedding = false;
      let opposite = false;
      for (let k = open + 1; k < close; k++) if (type[k] === base) embedding = true;
      else if (type[k]) opposite = true;
      if (!embedding && !opposite) continue;
      type[open] = type[close] = embedding ? base : before(open);
    }
    for (let i = 0; i < n; ) {
      if (type[i]) {
        i++;
        continue;
      }
      let end = i;
      while (end < n && !type[end]) end++;
      const prev = before(i);
      const next = end < n ? type[end] : base;
      type.fill(prev === next ? prev : base, i, end);
      i = end;
    }
    const out = own.map((t, i) => t === "digit" ? "ltr" : t ?? type[i]);
    for (let i = 1; i < n; i++) if (attached[i]) out[i] = out[i - 1];
    return out;
  }
  var SCRIPTS = [
    "Latn",
    "Grek",
    "Cyrl",
    "Armn",
    "Hebr",
    "Arab",
    "Syrc",
    "Thaa",
    "Nkoo",
    "Deva",
    "Beng",
    "Guru",
    "Gujr",
    "Orya",
    "Taml",
    "Telu",
    "Knda",
    "Mlym",
    "Sinh",
    "Thai",
    "Laoo",
    "Tibt",
    "Mymr",
    "Geor",
    "Hang",
    "Ethi",
    "Khmr",
    "Mong",
    "Hira",
    "Kana",
    "Bopo",
    "Hani"
  ].map((tag) => ({
    tag,
    re: new RegExp(`\\p{Script=${tag}}`, "u")
  }));
  var COMMON_RE = /[\p{Script=Common}\p{Script=Inherited}]/u;
  var HAN_GROUP = /* @__PURE__ */ new Set([
    "Hira",
    "Kana",
    "Bopo",
    "Hani"
  ]);
  var OPENING = BRACKET_PAIRS;
  var CLOSING = CLOSING_BRACKETS;
  function scriptOf(ch) {
    if (COMMON_RE.test(ch)) return "Zyyy";
    for (const { tag, re } of SCRIPTS) if (re.test(ch)) return tag;
    return "Zzzz";
  }
  function resolvedScripts(text, before = null) {
    const out = new Array(text.length).fill(null);
    const openers = [];
    let current = before;
    let started = before !== null;
    const pending = [];
    for (let i = 0; i < text.length; ) {
      const cp = text.codePointAt(i);
      const ch = String.fromCodePoint(cp);
      const own = scriptOf(ch);
      let script = current;
      if (own !== "Zyyy") {
        script = current = own === "Zzzz" ? null : own;
        for (const at of pending) out[at] = script;
        pending.length = 0;
        started = true;
      } else if (CLOSING.has(ch)) {
        const j = openers.findLastIndex((o) => o.close === ch);
        if (j >= 0) {
          script = current = out[openers[j].at] ?? current;
          openers.length = j;
        }
      } else if (OPENING.has(ch)) openers.push({
        close: OPENING.get(ch),
        at: i
      });
      for (let k = i; k < i + ch.length; k++) {
        if (!started) pending.push(k);
        out[k] = script;
      }
      i += ch.length;
    }
    return out;
  }
  function trailingScript(text) {
    return resolvedScripts(text).at(-1) ?? null;
  }
  function scriptsDiffer(a, b) {
    if (a === b) return false;
    return !(a !== null && b !== null && HAN_GROUP.has(a) && HAN_GROUP.has(b));
  }
  var SHAPER_MANAGED_FEATURES = /* @__PURE__ */ new Set([
    "init",
    "medi",
    "fina",
    "isol",
    "rlig",
    "frac",
    "numr",
    "dnom"
  ]);
  function toCssFeatureSettings(enabled) {
    if (enabled.length === 0) return "'calt' 0, 'liga' 0";
    const explicit = enabled.filter((tag) => !SHAPER_MANAGED_FEATURES.has(tag));
    if (explicit.length === 0) return "normal";
    return explicit.map((f) => `'${f}' 1`).join(", ");
  }
  var LETTER_SPACED_OFF_FEATURES = [
    "liga",
    "clig",
    "dlig",
    "hlig",
    "calt"
  ];
  var UNSHAPED_OFF_FEATURES = [
    "liga",
    "calt",
    "clig",
    "rlig",
    "dlig",
    "init",
    "medi",
    "fina",
    "isol"
  ];

  // node_modules/tegaki/dist/render-elements-h_jOHgVR.mjs
  function paintStroke({ ctx, stroke, style, lineCap }) {
    if (stroke.state === "pending") return;
    const { path, progress } = stroke;
    const pts = path.points;
    const n = pts.length;
    if (n === 0 || progress <= 0) return;
    const colorAt = typeof style === "function" ? style : null;
    const paintAt = (t) => colorAt ? colorAt(t) : style;
    if (n === 1) {
      const dot = pts[0];
      ctx.fillStyle = paintAt(0);
      ctx.beginPath();
      if (lineCap === "round") {
        ctx.arc(dot.x, dot.y, dot.width / 2, 0, Math.PI * 2);
        ctx.fill();
      } else ctx.fillRect(dot.x - dot.width / 2, dot.y - dot.width / 2, dot.width, dot.width);
      paintNibs(ctx, stroke, paintAt);
      return;
    }
    const lastIdx = path.lastIndexAt(progress);
    const tail = lastIdx + 1 < n && progress > pts[lastIdx].t ? path.pointAt(progress) : null;
    const count = lastIdx + 1 + (tail ? 1 : 0);
    const xs = new Array(count);
    const ys = new Array(count);
    for (let i = 0; i <= lastIdx; i++) {
      xs[i] = pts[i].x;
      ys[i] = pts[i].y;
    }
    if (tail) {
      xs[count - 1] = tail.x;
      ys[count - 1] = tail.y;
    }
    const widthOf = (i) => i <= lastIdx ? pts[i].width : tail.width;
    const tOf = (i) => i <= lastIdx ? pts[i].t : progress;
    ctx.lineCap = lineCap;
    ctx.lineJoin = "round";
    if (!colorAt && path.uniformWidth) {
      ctx.strokeStyle = style;
      ctx.lineWidth = pts[0].width;
      ctx.beginPath();
      ctx.moveTo(xs[0], ys[0]);
      for (let i = 1; i < count; i++) ctx.lineTo(xs[i], ys[i]);
      ctx.stroke();
    } else {
      const joinDisc = (x, y, lw) => {
        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.arc(x, y, lw / 2, 0, Math.PI * 2);
        ctx.fill();
      };
      for (let i = 1; i < count; i++) {
        const lw = (widthOf(i - 1) + widthOf(i)) / 2;
        ctx.lineWidth = lw;
        ctx.strokeStyle = paintAt((tOf(i - 1) + tOf(i)) / 2);
        const first = i === 1;
        const last = i === count - 1;
        ctx.lineCap = lineCap === "round" || !(first || last) ? "round" : lineCap;
        ctx.beginPath();
        ctx.moveTo(xs[i - 1], ys[i - 1]);
        ctx.lineTo(xs[i], ys[i]);
        ctx.stroke();
        if (lineCap !== "round" && first !== last) {
          if (first) joinDisc(xs[i], ys[i], lw);
          else joinDisc(xs[i - 1], ys[i - 1], lw);
        }
      }
    }
    paintNibs(ctx, stroke, paintAt);
  }
  function paintNibs(ctx, stroke, paintAt) {
    for (const nib of stroke.nibs) {
      if (nib.t > stroke.progress) continue;
      const at = stroke.path.pointAt(nib.t);
      const rx = nib.rx * at.width;
      const ry = nib.ry * at.width;
      if (rx <= 0 || ry <= 0) continue;
      ctx.fillStyle = paintAt(nib.t);
      ctx.beginPath();
      ctx.ellipse(at.x + nib.dx, at.y + nib.dy, rx, ry, nib.angle, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function seededRandom(seed, key) {
    let h = 2166136261 ^ Math.floor(seed * 1e3);
    const s = String(key);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    let a = h >>> 0;
    return () => {
      a = a + 1831565813 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var StrokePath = class StrokePath2 {
    points;
    /** Arc length in px. */
    length;
    _exact;
    _bounds;
    _uniform;
    constructor(points, exact) {
      this.points = points;
      this._exact = exact;
      let len = 0;
      for (let i = 1; i < points.length; i++) len += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
      this.length = len;
    }
    /** Index of the last point the pen has reached at draw progress `t` (0 before the first). */
    lastIndexAt(t) {
      return lastAtOrBefore(this.points, t);
    }
    /** Whether every point is as wide as the first: the ink can be drawn in one stroke. */
    get uniformWidth() {
      if (this._uniform === void 0) {
        const w = this.points[0]?.width;
        this._uniform = this.points.every((p) => p.width === w);
      }
      return this._uniform;
    }
    /**
    * Every point passed through `fn` — to move points or change their width,
    * as a `geometry` plugin does. `fn` also places the points {@link pointAt}
    * samples between two points, so where the pen is stays exact: a wobble of
    * the point between two points, not a line between two wobbled points.
    */
    map(fn) {
      const exact = (t) => {
        const s = this.pointAt(t);
        return fn(withData({
          x: s.x,
          y: s.y,
          width: s.width,
          t
        }, s.data));
      };
      return new StrokePath2(this.points.map(fn), exact);
    }
    /** The point the pen reaches at draw progress `t` (clamped to the path). */
    pointAt(t) {
      const pts = this.points;
      if (pts.length === 0) return {
        x: 0,
        y: 0,
        angle: 0,
        width: 0
      };
      if (pts.length === 1) return withData({
        x: pts[0].x,
        y: pts[0].y,
        angle: 0,
        width: pts[0].width
      }, pts[0].data);
      const k = lastAtOrBefore(pts, t);
      const a = pts[k];
      const b = pts[k + 1];
      const inside = b !== void 0 && t > a.t && b.t > a.t;
      const s0 = inside ? k : Math.max(0, k - 1);
      const angle = Math.atan2(pts[s0 + 1].y - pts[s0].y, pts[s0 + 1].x - pts[s0].x);
      if (this._exact) {
        const e = this._exact(Math.max(pts[0].t, Math.min(t, pts[pts.length - 1].t)));
        return withData({
          x: e.x,
          y: e.y,
          angle,
          width: e.width
        }, e.data);
      }
      if (!inside) return withData({
        x: a.x,
        y: a.y,
        angle,
        width: a.width
      }, a.data);
      const f = (t - a.t) / (b.t - a.t);
      return withData({
        x: a.x + (b.x - a.x) * f,
        y: a.y + (b.y - a.y) * f,
        angle,
        width: a.width + (b.width - a.width) * f
      }, mixData(a.data, b.data, f));
    }
    /** The part between draw progress `from` and `to`, re-timed to its own 0–1. */
    slice(from, to) {
      const pts = this.points;
      if (pts.length < 2) return this;
      const t0 = pts[0].t;
      const t1 = pts[pts.length - 1].t;
      const lo = Math.max(t0, Math.min(Math.min(from, to), t1));
      const hi = Math.max(t0, Math.min(Math.max(from, to), t1));
      const span = hi - lo;
      const retime = (t) => span > 0 ? (t - lo) / span : 0;
      const at = (t) => {
        const p = this.pointAt(t);
        return withData({
          x: p.x,
          y: p.y,
          width: p.width,
          t: retime(t)
        }, p.data);
      };
      const out = [at(lo)];
      for (const p of pts) if (p.t > lo && p.t < hi) out.push({
        ...p,
        t: retime(p.t)
      });
      out.push(at(hi));
      const exact = this._exact;
      return new StrokePath2(out, exact ? (t) => exact(lo + t * span) : void 0);
    }
    /** The box the ink covers: every point, padded by half its width. `null` for an empty path. */
    bounds() {
      if (this._bounds !== void 0) return this._bounds;
      let box = null;
      for (const p of this.points) {
        const r = p.width / 2;
        if (!box) box = {
          minX: p.x - r,
          minY: p.y - r,
          maxX: p.x + r,
          maxY: p.y + r
        };
        else {
          box.minX = Math.min(box.minX, p.x - r);
          box.minY = Math.min(box.minY, p.y - r);
          box.maxX = Math.max(box.maxX, p.x + r);
          box.maxY = Math.max(box.maxY, p.y + r);
        }
      }
      this._bounds = box;
      return box;
    }
  };
  function withData(point, data) {
    return data ? {
      ...point,
      data
    } : point;
  }
  function mixData(a, b, f) {
    if (!a || !b || a === b) return a ?? b;
    const out = {
      ...b,
      ...a
    };
    for (const key in b) {
      const from = a[key];
      if (from !== void 0) out[key] = from + (b[key] - from) * f;
    }
    return out;
  }
  function lastAtOrBefore(pts, t) {
    let lo = 0;
    let hi = pts.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >>> 1;
      if (pts[mid].t <= t) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
  function unionBoxes(boxes) {
    let out = null;
    for (const b of boxes) {
      if (!b) continue;
      if (!out) out = { ...b };
      else {
        out.minX = Math.min(out.minX, b.minX);
        out.minY = Math.min(out.minY, b.minY);
        out.maxX = Math.max(out.maxX, b.maxX);
        out.maxY = Math.max(out.maxY, b.maxY);
      }
    }
    return out;
  }
  function expandBox(box, by) {
    return box && {
      minX: box.minX - by,
      minY: box.minY - by,
      maxX: box.maxX + by,
      maxY: box.maxY + by
    };
  }
  var factories = /* @__PURE__ */ new Map();
  var listeners = /* @__PURE__ */ new Set();
  function registerPlugin(...list) {
    const names = [];
    for (const factory2 of list) {
      if (typeof factory2 !== "function" || !factory2.name) throw new Error("registerPlugin: expected a plugin factory made with createPlugin().");
      factories.set(factory2.name, factory2);
      names.push(factory2.name);
    }
    for (const listener of listeners) listener(names);
  }
  function getPlugin(name) {
    return factories.get(name);
  }
  function onPluginRegistered(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
  function namedSpec(spec) {
    if (typeof spec === "string") return {
      name: spec,
      options: void 0
    };
    if (Array.isArray(spec) && typeof spec[0] === "string") return {
      name: spec[0],
      options: spec[1]
    };
    return null;
  }
  var warnedMissing = /* @__PURE__ */ new Set();
  function warnMissing(name) {
    if (warnedMissing.has(name)) return;
    const check = () => {
      if (factories.has(name) || warnedMissing.has(name)) return;
      warnedMissing.add(name);
      console.warn(`[tegaki] No plugin registered as "${name}". Register its factory before naming it: \`TegakiEngine.registerPlugin(${name}Plugin)\` (for a built-in plugin, import it from 'tegaki/core').`);
    };
    if (typeof document === "undefined" || typeof window === "undefined" || document.readyState === "complete") check();
    else window.addEventListener("load", check, { once: true });
  }
  var PluginResolver = class {
    made = /* @__PURE__ */ new Map();
    /** Which factory made each plugin, so a factory registered again under the same name makes new ones. */
    madeBy = /* @__PURE__ */ new WeakMap();
    resolve(specs, { warn = true } = {}) {
      const plugins = [];
      const missing = [];
      const made = /* @__PURE__ */ new Map();
      const seen = /* @__PURE__ */ new Map();
      for (const spec of specs ?? []) {
        const named = namedSpec(spec);
        if (!named) {
          if (spec && typeof spec === "object" && !Array.isArray(spec)) plugins.push(spec);
          else if (warn) console.warn("[tegaki] plugins: skipping an entry that is neither a plugin, a name nor [name, options]:", spec);
          continue;
        }
        const factory2 = factories.get(named.name);
        if (!factory2) {
          missing.push(named.name);
          if (warn) warnMissing(named.name);
          continue;
        }
        const base = `${named.name}\0${JSON.stringify(factory2.changed(named.options))}`;
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        const key = `${base}\0${n}`;
        let plugin = this.made.get(key);
        if (!plugin || this.madeBy.get(plugin) !== factory2) {
          plugin = factory2(factory2.resolve(named.options));
          this.madeBy.set(plugin, factory2);
        }
        made.set(key, plugin);
        plugins.push(plugin);
      }
      this.made = made;
      return {
        plugins,
        missing
      };
    }
  };
  function namesAny(specs, names) {
    return specs.some((spec) => {
      const named = namedSpec(spec);
      return named !== null && names.includes(named.name);
    });
  }
  function defaultStrokeEasing(t) {
    return 1 - (1 - t) * (1 - t);
  }
  function sampleCatmullRom(p0, p1, p2, p3, count) {
    const d01 = Math.max(dist(p0, p1), 1e-6);
    const d12 = Math.max(dist(p1, p2), 1e-6);
    const d23 = Math.max(dist(p2, p3), 1e-6);
    const t0 = 0;
    const t1 = t0 + Math.sqrt(d01);
    const t2 = t1 + Math.sqrt(d12);
    const t3 = t2 + Math.sqrt(d23);
    const out = new Array(count);
    for (let k = 1; k <= count; k++) {
      const t = t1 + k / count * (t2 - t1);
      out[k - 1] = evalBarryGoldman(p0, p1, p2, p3, t0, t1, t2, t3, t);
    }
    return out;
  }
  function reflect(anchor, p) {
    return [
      2 * anchor[0] - p[0],
      2 * anchor[1] - p[1],
      anchor[2]
    ];
  }
  function dist(a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    return Math.sqrt(dx * dx + dy * dy);
  }
  function evalBarryGoldman(p0, p1, p2, p3, t0, t1, t2, t3, t) {
    const a1x = lerp(p0[0], p1[0], t0, t1, t);
    const a1y = lerp(p0[1], p1[1], t0, t1, t);
    const a1w = lerp(p0[2], p1[2], t0, t1, t);
    const a2x = lerp(p1[0], p2[0], t1, t2, t);
    const a2y = lerp(p1[1], p2[1], t1, t2, t);
    const a2w = lerp(p1[2], p2[2], t1, t2, t);
    const a3x = lerp(p2[0], p3[0], t2, t3, t);
    const a3y = lerp(p2[1], p3[1], t2, t3, t);
    const a3w = lerp(p2[2], p3[2], t2, t3, t);
    const b1x = lerp(a1x, a2x, t0, t2, t);
    const b1y = lerp(a1y, a2y, t0, t2, t);
    const b1w = lerp(a1w, a2w, t0, t2, t);
    const b2x = lerp(a2x, a3x, t1, t3, t);
    const b2y = lerp(a2y, a3y, t1, t3, t);
    const b2w = lerp(a2w, a3w, t1, t3, t);
    return {
      x: lerp(b1x, b2x, t1, t2, t),
      y: lerp(b1y, b2y, t1, t2, t),
      width: lerp(b1w, b2w, t1, t2, t)
    };
  }
  function lerp(a, b, ta, tb, t) {
    const span = tb - ta;
    if (span === 0) return a;
    return a + (b - a) * ((t - ta) / span);
  }
  function subdivideStroke(stroke, maxSegLen, smoothing = false) {
    const pts = stroke.p;
    const n = pts.length;
    if (n === 0) return {
      vertices: [],
      totalLen: 0,
      avgWidth: 0,
      pointCumLen: []
    };
    const first = pts[0];
    const vertices = [{
      x: first[0],
      y: first[1],
      width: first[2],
      cumLen: 0,
      idx: 0
    }];
    let cumLen = 0;
    const pointCumLen = [0];
    for (let j = 1; j < n; j++) {
      const prev = pts[j - 1];
      const cur = pts[j];
      const dx = cur[0] - prev[0];
      const dy = cur[1] - prev[1];
      const chordLen = Math.sqrt(dx * dx + dy * dy);
      const count = chordLen > 0 && Number.isFinite(maxSegLen) && maxSegLen > 0 ? Math.max(1, Math.ceil(chordLen / maxSegLen)) : 1;
      if (smoothing && count > 1) {
        const samples = sampleCatmullRom(j >= 2 ? pts[j - 2] : reflect(prev, cur), prev, cur, j + 1 < n ? pts[j + 1] : reflect(cur, prev), count);
        let px = prev[0];
        let py = prev[1];
        let segAccum = 0;
        for (let k = 0; k < count; k++) {
          const s = samples[k];
          const ex = s.x - px;
          const ey = s.y - py;
          segAccum += Math.sqrt(ex * ex + ey * ey);
          vertices.push({
            x: s.x,
            y: s.y,
            width: s.width,
            cumLen: cumLen + segAccum,
            idx: j - 1 + (k + 1) / count
          });
          px = s.x;
          py = s.y;
        }
        cumLen += segAccum;
      } else {
        const dw = cur[2] - prev[2];
        for (let k = 1; k <= count; k++) {
          const t = k / count;
          vertices.push({
            x: prev[0] + dx * t,
            y: prev[1] + dy * t,
            width: prev[2] + dw * t,
            cumLen: cumLen + chordLen * t,
            idx: j - 1 + t
          });
        }
        cumLen += chordLen;
      }
      pointCumLen.push(cumLen);
    }
    let widthSum = 0;
    for (const p of pts) widthSum += p[2];
    return {
      vertices,
      totalLen: cumLen,
      avgWidth: widthSum / n,
      pointCumLen
    };
  }
  var segmenter = typeof Intl !== "undefined" && typeof Intl.Segmenter === "function" ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : null;
  function graphemes(text) {
    if (segmenter) return Array.from(segmenter.segment(text), (s) => s.segment);
    return Array.from(text);
  }
  function cssFontFamily(bundle2, fallbackFont) {
    const families = [`'${bundle2.family}'`];
    if (bundle2.fullFamily) families.push(`'${bundle2.fullFamily}'`);
    if (fallbackFont?.trim()) families.push(fallbackFont.trim());
    return families.join(", ");
  }
  function drawsFallbackGlyphs(entries) {
    return entries.some((e) => !e.hasGlyph && /\S/u.test(e.char));
  }
  function lookupGlyphData(font, char) {
    const direct = font.glyphData[char];
    if (direct || char.length <= 1) return direct;
    const cp = char.codePointAt(0);
    if (cp === void 0) return void 0;
    return font.glyphData[String.fromCodePoint(cp)];
  }
  function strokeWindow(glyph, si, slot) {
    const stroke = glyph.s[si];
    const scale = slot.strokeTimeScale ?? 1;
    return {
      delay: slot.strokeDelays?.[si] ?? stroke.d * scale,
      duration: slot.strokeDurations?.[si] ?? stroke.a * scale
    };
  }
  function retimeTimeline(timeline, strokes, times, duration) {
    const byEntry = /* @__PURE__ */ new Map();
    const moved = /* @__PURE__ */ new Set();
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      const t = times[i] ?? s;
      let own = byEntry.get(s.entryIndex);
      if (!own) byEntry.set(s.entryIndex, own = []);
      own.push({
        si: s.strokeIndex,
        start: t.start,
        duration: t.duration
      });
      if (t.start !== s.start || t.duration !== s.duration) moved.add(s.entryIndex);
    }
    if (moved.size === 0 && (duration === void 0 || duration === timeline.totalDuration)) return timeline;
    const entries = [];
    let prevOldEnd = null;
    let prevNewEnd = 0;
    let oldLast = 0;
    let newLast = 0;
    for (let ei = 0; ei < timeline.entries.length; ei++) {
      const entry = timeline.entries[ei];
      const own = byEntry.get(ei);
      let next = entry;
      if (own && moved.has(ei)) {
        let offset = Infinity;
        let end = -Infinity;
        for (const t of own) {
          offset = Math.min(offset, t.start);
          end = Math.max(end, t.start + t.duration);
        }
        const strokeDelays = [];
        const strokeDurations = [];
        for (const t of own) {
          strokeDelays[t.si] = t.start - offset;
          strokeDurations[t.si] = t.duration;
        }
        const { strokeTimeScale: _, ...rest } = entry;
        next = {
          ...rest,
          offset,
          duration: end - offset,
          strokeDelays,
          strokeDurations
        };
      } else if (!own && prevOldEnd !== null) {
        const offset = Math.max(0, prevNewEnd + entry.offset - prevOldEnd);
        if (offset !== entry.offset) next = {
          ...entry,
          offset
        };
      }
      entries.push(next);
      prevOldEnd = entry.offset + entry.duration;
      prevNewEnd = next.offset + next.duration;
      oldLast = Math.max(oldLast, prevOldEnd);
      newLast = Math.max(newLast, prevNewEnd);
    }
    const total = duration ?? timeline.totalDuration + (newLast - oldLast);
    return {
      entries,
      totalDuration: Math.max(newLast, total)
    };
  }
  function glyphLocalTime(time, offset, slotDuration, glyphEasing) {
    const local = Math.max(0, Math.min(time - offset, slotDuration));
    return glyphEasing && slotDuration > 0 ? glyphEasing(local / slotDuration) * slotDuration : local;
  }
  var PENDING = {
    state: "pending",
    linear: 0,
    progress: 0
  };
  function strokeProgressAt(localTime, delay, duration, strokeEasing = defaultStrokeEasing) {
    if (localTime < delay) return PENDING;
    let linear = duration > 0 ? Math.min((localTime - delay) / duration, 1) : 1;
    if (linear > 0.999999999) linear = 1;
    const eased = strokeEasing(linear);
    return {
      state: linear >= 1 ? "done" : "drawing",
      linear,
      progress: eased < 0 ? 0 : eased > 1 ? 1 : eased
    };
  }
  function sampleStroke(instance, time, timing) {
    const { entry } = instance;
    if (time < entry.offset) return PENDING;
    return strokeProgressAt(glyphLocalTime(time, entry.offset, entry.duration, timing?.glyphEasing), instance.start - entry.offset, instance.duration, timing?.strokeEasing);
  }
  function strokeInstances(timeline, font) {
    const out = [];
    const entries = timeline.entries;
    for (let ei = 0; ei < entries.length; ei++) {
      const entry = entries[ei];
      if (!entry.hasGlyph || entry.char === "\n") continue;
      const glyph = (entry.glyphId !== void 0 ? font.glyphDataById?.[entry.glyphId] : void 0) ?? lookupGlyphData(font, entry.char);
      if (!glyph) continue;
      for (let si = 0; si < glyph.s.length; si++) {
        const { delay, duration } = strokeWindow(glyph, si, entry);
        out.push({
          id: `${ei}:${si}`,
          entryIndex: ei,
          entry,
          glyph,
          strokeIndex: si,
          stroke: glyph.s[si],
          start: entry.offset + delay,
          duration
        });
      }
    }
    return out;
  }
  function pointAlong(sub, len) {
    const { vertices } = sub;
    let lo = 0;
    let hi = vertices.length - 1;
    while (lo < hi) {
      const mid = lo + hi + 1 >>> 1;
      if (vertices[mid].cumLen <= len) lo = mid;
      else hi = mid - 1;
    }
    if (lo + 1 >= vertices.length || len <= vertices[lo].cumLen) return {
      lastIdx: lo,
      tail: null
    };
    const a = vertices[lo];
    const b = vertices[lo + 1];
    const segLen = b.cumLen - a.cumLen;
    const t = segLen > 0 ? (len - a.cumLen) / segLen : 0;
    return {
      lastIdx: lo,
      tail: {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        width: a.width + (b.width - a.width) * t,
        idx: a.idx + (b.idx - a.idx) * t,
        cumLen: len
      }
    };
  }
  function rawStrokePath(stroke, sub, place) {
    const pts = stroke.p;
    if (pts.length === 0) return null;
    const { scale } = place;
    const ws = scale;
    const px = (x) => place.x + x * scale;
    const py = (y) => place.y + (y + place.ascender) * scale;
    const p0 = pts[0];
    if (isDot(stroke) || sub.vertices.length < 2 || sub.totalLen <= 0) return new StrokePath([{
      x: px(p0[0]),
      y: py(p0[1]),
      width: p0[2] * ws,
      t: 0
    }]);
    const inv = 1 / sub.totalLen;
    return new StrokePath(sub.vertices.map((v) => ({
      x: px(v.x),
      y: py(v.y),
      width: v.width * ws,
      t: v.cumLen * inv
    })));
  }
  function isDot(stroke) {
    const pts = stroke.p;
    const p0 = pts[0];
    return pts.length === 1 || pts.every((p) => p[0] === p0[0] && p[1] === p0[1]);
  }
  function strokeNibs(stroke, sub, scale) {
    const nibs = stroke.n;
    if (!nibs) return NO_NIBS;
    const out = [];
    const dot = isDot(stroke) || sub.totalLen <= 0;
    for (const nib of nibs) {
      const k = nib[0];
      const at = stroke.p[k];
      if (!at) continue;
      const j = dot ? k : nibAnchor(stroke.p, sub.pointCumLen, k, Math.max(nib[3], nib[4]) / 2);
      const anchor = stroke.p[j];
      const width = Math.max(anchor[2], 0.5);
      out.push({
        t: dot ? 0 : (sub.pointCumLen[j] ?? 0) / sub.totalLen,
        dx: (nib[1] + at[0] - anchor[0]) * scale,
        dy: (nib[2] + at[1] - anchor[1]) * scale,
        rx: nib[3] / 2 / width,
        ry: nib[4] / 2 / width,
        angle: nib[5]
      });
    }
    return out;
  }
  function nibAnchor(points, cumLen, k, r) {
    if (points[k][2] >= r) return k;
    const at = cumLen[k] ?? 0;
    let best = -1;
    let bestDist = Infinity;
    let widest = k;
    for (let i = 0; i < points.length; i++) {
      const w = points[i][2];
      if (w > points[widest][2]) widest = i;
      if (w < r) continue;
      const dist2 = Math.abs((cumLen[i] ?? 0) - at);
      if (dist2 < bestDist || dist2 === bestDist && i > k) {
        best = i;
        bestDist = dist2;
      }
    }
    return best >= 0 ? best : widest;
  }
  var NO_NIBS = [];
  function strokeInkBounds(stroke) {
    const box = stroke.path.bounds();
    if (stroke.nibs.length === 0) return box;
    return unionBoxes([box, ...stroke.nibs.map((nib) => {
      const at = stroke.path.pointAt(nib.t);
      const r = Math.max(nib.rx, nib.ry) * at.width;
      return {
        minX: at.x + nib.dx - r,
        minY: at.y + nib.dy - r,
        maxX: at.x + nib.dx + r,
        maxY: at.y + nib.dy + r
      };
    })]);
  }
  function placeStrokes(instances, ctx) {
    const out = [];
    const subdivide = ctx.getSubdivided ?? ((s) => subdivideStroke(s, Infinity));
    let entryIndex = -1;
    let place = null;
    for (const instance of instances) {
      if (instance.entryIndex !== entryIndex) {
        entryIndex = instance.entryIndex;
        place = ctx.placeEntry(entryIndex);
      }
      if (!place) continue;
      const sub = subdivide(instance.stroke);
      const rawPath = rawStrokePath(instance.stroke, sub, place);
      if (!rawPath) continue;
      const path = ctx.reshape ? ctx.reshape(rawPath, {
        stroke: instance,
        rawPath,
        place,
        seed: place.seed,
        bundleIndexAt: (t) => {
          if (sub.totalLen <= 0) return 0;
          const { lastIdx, tail } = pointAlong(sub, sub.totalLen * t);
          return (tail ?? sub.vertices[lastIdx]).idx;
        }
      }) : rawPath;
      out.push({
        ...instance,
        path,
        rawPath,
        nibs: strokeNibs(instance.stroke, sub, place.scale),
        seed: place.seed,
        place: {
          x: place.x,
          y: place.y,
          scale: place.scale,
          ascender: place.ascender
        }
      });
    }
    return out;
  }
  function sampleFrame(placed, time, timing) {
    const strokes = [];
    const active = [];
    for (const stroke of placed) {
      const sample = sampleStroke(stroke, time, timing);
      const head = sample.state === "pending" ? null : stroke.path.pointAt(sample.progress);
      const frame = {
        ...stroke,
        ...sample,
        head
      };
      strokes.push(frame);
      if (head && sample.state === "drawing") active.push(frame);
    }
    return {
      time,
      strokes,
      active
    };
  }
  var LOOP_HOLD = 1.5;
  var LOOP_FADE = 0.3;
  var LOOP_GAP = 0.7;
  var REGION = "\0REGION\0";
  var SVG_REGION = REGION;
  function fmt$2(n) {
    return (Math.round(n * 100) / 100).toString();
  }
  function fmtFine(n) {
    return (Math.round(n * 1e4) / 1e4).toString();
  }
  function escapeXml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function strokeClock(item, si, cfg) {
    const { delay, duration: dur } = strokeWindow(item.glyph, si, item);
    const slot = item.duration ?? item.glyph.t;
    const easeGlyph = cfg.glyphEasing;
    const O = item.offset;
    const at = (t) => {
      const s = strokeProgressAt(glyphLocalTime(t, O, slot, easeGlyph), delay, dur, cfg.strokeEasing);
      return s.state === "pending" ? -1 : s.progress;
    };
    if (easeGlyph && slot > 0) return {
      at,
      t0: O,
      t1: O + slot
    };
    return {
      at,
      t0: O + delay,
      t1: O + Math.max(delay, Math.min(delay + dur, slot))
    };
  }
  function progressKeys(clock) {
    const f = (t) => Math.max(0, clock.at(t));
    const start = firstTime(clock, (p) => p >= 0) ?? clock.t0;
    const final = f(clock.t1);
    const end = firstTime({
      ...clock,
      t0: start
    }, (p) => p >= final) ?? clock.t1;
    if (end <= start) return [{
      t: start,
      p: 0
    }, {
      t: start,
      p: final
    }];
    const keys = [{
      t: start,
      p: f(start)
    }];
    const fit = (a, b, depth) => {
      const pa = f(a);
      const pb = f(b);
      const dp = pb - pa;
      const du = b - a;
      if (Math.abs(dp) < 1e-6) {
        keys.push({
          t: b,
          p: pb
        });
        return;
      }
      const h = du * 1e-3;
      const ma = (-3 * pa + 4 * f(a + h) - f(a + 2 * h)) / (2 * h);
      const mb = (3 * pb - 4 * f(b - h) + f(b - 2 * h)) / (2 * h);
      const y1 = ma * (du / (3 * dp));
      const y2 = 1 - mb * (du / (3 * dp));
      let ok = y1 >= 0 && y1 <= 1 && y2 >= 0 && y2 <= 1;
      for (let i = 1; ok && i < 8; i++) {
        const u = i / 8;
        const y = 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
        if (Math.abs(pa + dp * y - f(a + du * u)) > 4e-3) ok = false;
      }
      if (ok || depth >= 8) {
        keys.push({
          t: b,
          p: pb,
          ease: ok ? [
            1 / 3,
            y1,
            2 / 3,
            y2
          ] : void 0
        });
        return;
      }
      const mid = (a + b) / 2;
      fit(a, mid, depth + 1);
      fit(mid, b, depth + 1);
    };
    fit(start, end, 0);
    return keys;
  }
  function firstTime(clock, pred) {
    const { t0, t1 } = clock;
    if (pred(clock.at(t0))) return t0;
    if (t1 <= t0) return pred(clock.at(t0 + 1e-9)) ? t0 : null;
    const n = 128;
    let prev = t0;
    for (let i = 1; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n;
      if (pred(clock.at(t))) {
        let lo = prev;
        let hi = t;
        for (let k = 0; k < 24; k++) {
          const mid = (lo + hi) / 2;
          if (pred(clock.at(mid))) hi = mid;
          else lo = mid;
        }
        return hi;
      }
      prev = t;
    }
    return null;
  }
  var NO_ANIM = {
    attrs: "",
    inner: ""
  };
  var Animator = class {
    mode;
    speed;
    cycle;
    holdEndPct;
    fadeEndPct;
    keyframes = [];
    count = 0;
    constructor(cfg) {
      this.mode = cfg.loop ? "loop" : cfg.animated ? "once" : "static";
      this.speed = cfg.speed && cfg.speed > 0 ? cfg.speed : 1;
      const total = Math.max(cfg.totalDuration / this.speed, 1e-3);
      const hold = Math.max(cfg.loopHold ?? LOOP_HOLD, 0);
      this.cycle = total + hold + LOOP_FADE + LOOP_GAP;
      this.holdEndPct = (total + hold) / this.cycle * 100;
      this.fadeEndPct = (total + hold + LOOP_FADE) / this.cycle * 100;
    }
    /** Output seconds for a timeline time. */
    out(t) {
      return t / this.speed;
    }
    pct(t) {
      return Math.min(this.out(t) / this.cycle * 100, this.holdEndPct);
    }
    /** Register a keyframe animation; a stop's timing function runs from it to the next stop. */
    keyframe(prop, stops) {
      const name = `tk-a${this.count++}`;
      const merged = /* @__PURE__ */ new Map();
      for (const [pct, v, ease] of stops) {
        const at = `${Math.round(Math.min(Math.max(pct, 0), 100) * 1e3) / 1e3}`;
        merged.set(at, `${prop}:${v}${ease ? `; animation-timing-function:${ease}` : ""}`);
      }
      const body = [...merged].map(([pct, decl]) => `${pct}% { ${decl} }`).join(" ");
      this.keyframes.push(`@keyframes ${name} { ${body} } .${name} { animation: ${name} ${fmtFine(this.cycle)}s linear infinite }`);
      return name;
    }
    /**
    * Reveal a dashed path of length `plen` (dash `L` ≥ plen + its cap) along
    * the progress keys. Hidden sits a hair past `L` so no zero-length dash
    * leaves a cap dot at the start. `lenAt` maps progress to the length drawn
    * (default: in proportion, `p * plen`).
    */
    dash(keys, L, plen, lenAt) {
      const hidden = L + 0.5;
      const offset = (p) => p <= 0 ? hidden : L - (lenAt ? lenAt(p) : p * plen);
      const dashAttrs = ` stroke-dasharray="${fmt$2(L)} ${fmt$2(L)}" stroke-dashoffset="${fmt$2(hidden)}"`;
      const first = keys[0];
      const last = keys[keys.length - 1];
      const bezier = (e) => (e ?? [
        0,
        0,
        1,
        1
      ]).map(fmtFine).join(" ");
      if (this.mode === "once") {
        const begin = this.out(first.t);
        const dur = this.out(last.t) - begin;
        if (dur <= 0) return {
          attrs: dashAttrs,
          inner: `<set attributeName="stroke-dashoffset" to="${fmt$2(offset(last.p))}" begin="${fmtFine(begin)}s" fill="freeze" />`
        };
        const keyTimes = keys.map((k) => fmtFine((this.out(k.t) - begin) / dur));
        keyTimes[0] = "0";
        keyTimes[keyTimes.length - 1] = "1";
        const values = keys.map((k) => fmt$2(offset(k.p)));
        const splines = keys.slice(1).map((k) => bezier(k.ease));
        return {
          attrs: dashAttrs,
          inner: `<animate attributeName="stroke-dashoffset" values="${values.join(";")}" keyTimes="${keyTimes.join(";")}" calcMode="spline" keySplines="${splines.join(";")}" dur="${fmtFine(dur)}s" begin="${fmtFine(begin)}s" fill="freeze" />`
        };
      }
      const stops = [[0, fmt$2(hidden)]];
      keys.forEach((k, i) => {
        const next = keys[i + 1]?.ease;
        stops.push([
          this.pct(k.t),
          fmt$2(offset(k.p)),
          next ? `cubic-bezier(${next.map(fmtFine).join(",")})` : void 0
        ]);
      });
      const final = fmt$2(offset(last.p));
      stops.push([this.holdEndPct, final], [this.fadeEndPct, final], [this.fadeEndPct + 1e-3, fmt$2(hidden)], [100, fmt$2(hidden)]);
      return {
        attrs: ` class="${this.keyframe("stroke-dashoffset", stops)}"${dashAttrs}`,
        inner: ""
      };
    }
    /** Show an element from timeline time `t` on. */
    appear(t) {
      if (this.mode === "static" || this.out(t) <= 5e-4) return NO_ANIM;
      if (this.mode === "once") return {
        attrs: ' opacity="0"',
        inner: `<set attributeName="opacity" to="1" begin="${fmtFine(this.out(t))}s" fill="freeze" />`
      };
      const on = this.pct(t);
      const stops = [
        [0, "0"],
        [on, "0"],
        [on + 1e-3, "1"],
        [this.fadeEndPct, "1"],
        [this.fadeEndPct + 1e-3, "0"],
        [100, "0"]
      ];
      return {
        attrs: ` class="${this.keyframe("opacity", stops)}" opacity="0"`,
        inner: ""
      };
    }
    /** Loop mode's group fade class, or '' otherwise. */
    groupFade() {
      if (this.mode !== "loop") return "";
      const stops = [
        [0, "1"],
        [this.holdEndPct, "1"],
        [this.fadeEndPct, "0"],
        [100, "0"]
      ];
      return this.keyframe("opacity", stops);
    }
  };
  function el(tag, attrs, anim) {
    return anim.inner ? `<${tag} ${attrs}${anim.attrs}>${anim.inner}</${tag}>` : `<${tag} ${attrs}${anim.attrs} />`;
  }
  function inkStamps(ink, strokeScale) {
    const out = [];
    for (const nib of ink.nibs) {
      const at = ink.path.pointAt(nib.t);
      const rx = nib.rx * at.width * strokeScale;
      const ry = nib.ry * at.width * strokeScale;
      if (rx <= 0 || ry <= 0) continue;
      out.push({
        cx: at.x + nib.dx,
        cy: at.y + nib.dy,
        rx,
        ry,
        deg: nib.angle * 180 / Math.PI,
        at: nib.t
      });
    }
    return out;
  }
  function lengthAt(pts, cum, p) {
    let lo = 0;
    let hi = pts.length - 1;
    if (p <= pts[0].t) return 0;
    if (p >= pts[hi].t) return cum[hi];
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (pts[m].t <= p) lo = m;
      else hi = m;
    }
    const t0 = pts[lo].t;
    const t1 = pts[hi].t;
    return cum[lo] + (t1 > t0 ? (p - t0) / (t1 - t0) : 0) * (cum[hi] - cum[lo]);
  }
  function ellipse(s, fill, extra, anim) {
    return el("ellipse", `cx="${fmt$2(s.cx)}" cy="${fmt$2(s.cy)}" rx="${fmt$2(s.rx)}" ry="${fmt$2(s.ry)}" transform="rotate(${fmt$2(s.deg)} ${fmt$2(s.cx)} ${fmt$2(s.cy)})" fill="${fill}"${extra}`, anim);
  }
  function textEl(run, font, fill, extra, anim) {
    const rtl = run.direction === "rtl";
    const style = `white-space:pre;direction:${run.direction};unicode-bidi:embed${font.featureSettings ? `;font-feature-settings:${font.featureSettings}` : ""}`;
    return `<text ${`x="${fmt$2(run.x)}" y="${fmt$2(run.y)}" font-family="${escapeXml(font.family)}" font-size="${fmt$2(font.fontSize)}"${font.letterSpacing ? ` letter-spacing="${fmt$2(font.letterSpacing)}"` : ""}${rtl ? ' text-anchor="end"' : ""} style="${escapeXml(style)}" fill="${fill}"${extra}`}${anim.attrs}>${escapeXml(run.text)}${anim.inner}</text>`;
  }
  function placementsToSvg(items, cfg) {
    const anim = new Animator(cfg);
    const endTime = cfg.totalDuration;
    const deco = cfg.decorate?.({
      mode: anim.mode,
      seconds: (t) => anim.out(t),
      appear: (t) => anim.appear(t)
    });
    const body = [];
    const defs = [];
    let maskId = 0;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const grow = (x, y, r) => {
      if (x - r < minX) minX = x - r;
      if (y - r < minY) minY = y - r;
      if (x + r > maxX) maxX = x + r;
      if (y + r > maxY) maxY = y + r;
    };
    for (const item of items) for (let si = 0; si < item.glyph.s.length; si++) {
      const ink = item.inks[si];
      const pts = ink?.path.points;
      if (!ink || !pts || pts.length === 0) continue;
      const clock = strokeClock(item, si, cfg);
      if (clock.at(Math.max(clock.t1, endTime)) < 0) continue;
      const style = item.entryIndex === void 0 ? void 0 : deco?.strokes.get(`${item.entryIndex}:${si}`);
      const styled = style?.color;
      const graded = typeof styled === "function";
      const strokePaint = typeof styled === "string" ? styled : cfg.color;
      const colorAt = (at) => graded ? styled(at) : strokePaint;
      const out = [];
      const stamps = inkStamps(ink, cfg.strokeScale);
      const p0 = pts[0];
      if (pts.length === 1 || pts.every((p) => p.x === p0.x && p.y === p0.y)) {
        const shown = firstTime(clock, (p) => p > 0);
        if (shown === null) continue;
        const reveal = anim.appear(shown);
        const cx = p0.x;
        const cy = p0.y;
        const w = p0.width * cfg.strokeScale;
        const fill = colorAt(0);
        grow(cx, cy, w / 2);
        out.push(cfg.lineCap === "round" ? el("circle", `cx="${fmt$2(cx)}" cy="${fmt$2(cy)}" r="${fmt$2(w / 2)}" fill="${fill}"`, reveal) : el("rect", `x="${fmt$2(cx - w / 2)}" y="${fmt$2(cy - w / 2)}" width="${fmt$2(w)}" height="${fmt$2(w)}" fill="${fill}"`, reveal));
        for (const s of stamps) {
          grow(s.cx, s.cy, Math.max(s.rx, s.ry));
          out.push(ellipse(s, fill, "", reveal));
        }
      } else {
        const xs = pts.map((p) => p.x);
        const ys = pts.map((p) => p.y);
        const cum = [0];
        for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]));
        const plen = cum[cum.length - 1];
        if (plen <= 0) continue;
        let sum = 0;
        for (const p of pts) sum += p.width;
        const base = (ink.path.uniformWidth ? p0.width : sum / pts.length) * cfg.strokeScale;
        const segmented = !ink.path.uniformWidth || graded;
        const d = `M ${fmt$2(xs[0])} ${fmt$2(ys[0])} ${xs.slice(1).map((x, i) => `L ${fmt$2(x)} ${fmt$2(ys[i + 1])}`).join(" ")}`;
        const segs = [];
        let maxW = base;
        if (segmented) {
          const last = xs.length - 1;
          for (let i = 1; i < xs.length; i++) {
            const w = (pts[i - 1].width + pts[i].width) / 2 * cfg.strokeScale;
            const mid = (pts[i - 1].t + pts[i].t) / 2;
            if (w > maxW) maxW = w;
            const color = graded ? colorAt(mid) : null;
            const end = cfg.lineCap !== "round" && (i === 1 || i === last);
            segs.push(`<line x1="${fmt$2(xs[i - 1])}" y1="${fmt$2(ys[i - 1])}" x2="${fmt$2(xs[i])}" y2="${fmt$2(ys[i])}" stroke-width="${fmt$2(w)}"${color ? ` stroke="${color}"` : ""}${end ? ` stroke-linecap="${cfg.lineCap}"` : ""} />`);
            if (end && last > 1) {
              const j = i === 1 ? i : i - 1;
              segs.push(`<circle cx="${fmt$2(xs[j])}" cy="${fmt$2(ys[j])}" r="${fmt$2(w / 2)}" fill="${color ?? strokePaint}" stroke="none" />`);
            }
          }
        }
        for (let i = 0; i < xs.length; i++) grow(xs[i], ys[i], maxW / 2);
        const coverW = maxW + 4;
        let reveal = NO_ANIM;
        if (anim.mode !== "static") {
          const keys = progressKeys(clock);
          reveal = anim.dash(keys, plen + Math.max(coverW, base) + 1, plen, (p) => lengthAt(pts, cum, p));
        }
        const pathAttrs = (color, width, cap) => `d="${d}" fill="none" stroke="${color}" stroke-width="${fmt$2(width)}" stroke-linecap="${cap}" stroke-linejoin="round"`;
        if (!segmented) out.push(el("path", pathAttrs(strokePaint, base, cfg.lineCap), reveal));
        else {
          const group = `fill="none" stroke="${strokePaint}" stroke-linecap="round" stroke-linejoin="round"`;
          if (anim.mode === "static") out.push(`<g ${group}>
${segs.join("\n")}
</g>`);
          else {
            const id = `tk-m${maskId++}`;
            defs.push(`<mask id="${id}" maskUnits="userSpaceOnUse" ${REGION}>${el("path", pathAttrs("#fff", coverW, "round"), reveal)}</mask>`);
            out.push(`<g mask="url(#${id})" ${group}>
${segs.join("\n")}
</g>`);
          }
        }
        for (const s of stamps) {
          const t = firstTime(clock, (p) => p > 0 && p >= s.at);
          if (t === null) continue;
          grow(s.cx, s.cy, Math.max(s.rx, s.ry));
          out.push(ellipse(s, colorAt(s.at), "", anim.appear(t)));
        }
      }
      if (style?.attrs && out.length > 0) body.push(`<g ${style.attrs}>
${out.join("\n")}
</g>`);
      else body.push(...out);
    }
    if (cfg.fallback) {
      const { font, texts } = cfg.fallback;
      let clipId = 0;
      for (const t of texts) {
        let clip = "";
        if (t.clip) {
          const id = `tk-fc${clipId++}`;
          const left = t.clip[0] ?? -1e5;
          const right = t.clip[1] ?? 1e5;
          defs.push(`<clipPath id="${id}"><rect x="${fmt$2(left)}" y="-100000" width="${fmt$2(right - left)}" height="200000" /></clipPath>`);
          clip = ` clip-path="url(#${id})"`;
        }
        const reveal = anim.appear(t.at);
        const [l, top, r, bottom] = t.box;
        grow(l, top, 0);
        grow(r, bottom, 0);
        const main = textEl(t, font, t.fill, "", reveal);
        body.push(clip ? `<g${clip}>${main}</g>` : main);
      }
    }
    for (const b of deco?.boxes ?? []) {
      grow(b.minX, b.minY, 0);
      grow(b.maxX, b.maxY, 0);
    }
    const hasInk = Number.isFinite(minX);
    let vbX = 0;
    let vbY = 0;
    let vbW = cfg.width;
    let vbH = cfg.height;
    if ((cfg.crop ?? true) && hasInk) {
      const margin = 8;
      vbX = minX - margin;
      vbY = minY - margin;
      vbW = maxX - minX + 16;
      vbH = maxY - minY + 16;
    }
    const region = `x="${fmt$2(vbX)}" y="${fmt$2(vbY)}" width="${fmt$2(vbW)}" height="${fmt$2(vbH)}"`;
    let content = body.join("\n");
    if (cfg.clipText) {
      const { glyphs = [], font, words = [] } = cfg.clipText;
      const shapes = glyphs.filter((g) => g.d).map((g) => g.placed ? `<path d="${g.d}" />` : `<path d="${g.d}" transform="translate(${fmt$2(g.x)} ${fmt$2(g.y)}) scale(${fmtFine(g.scale)} ${fmtFine(-g.scale)})" />`);
      if (font) shapes.push(...words.map((w) => textEl(w, font, "#fff", "", NO_ANIM)));
      defs.push(`<mask id="tk-clip" maskUnits="userSpaceOnUse" ${REGION}><g fill="#fff">${shapes.join("")}</g></mask>`);
      content = `<g mask="url(#tk-clip)">
${content}
</g>`;
    }
    if (deco) {
      defs.push(...deco.defs);
      for (const attrs of deco.ink) content = `<g ${attrs}>
${content}
</g>`;
      content = [content, ...deco.overlay].join("\n");
    }
    const fade = anim.groupFade();
    if (fade) content = `<g class="${fade}">
${content}
</g>`;
    if (deco && deco.underlay.length > 0) content = [...deco.underlay, content].join("\n");
    const css = [];
    for (const face of cfg.fontFaces ?? []) css.push(`@font-face { font-family: '${face.family.replace(/'/g, "\\'")}'; src: url("${face.src}") }`);
    css.push(...anim.keyframes);
    const head = (css.length > 0 ? `<style>${escapeXml(css.join("\n")).replace(/&quot;/g, '"')}</style>
` : "") + (defs.length > 0 ? `<defs>
${defs.join("\n")}
</defs>
` : "");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${fmt$2(vbX)} ${fmt$2(vbY)} ${fmt$2(vbW)} ${fmt$2(vbH)}" width="${fmt$2(vbW)}" height="${fmt$2(vbH)}">
${head}${content}
</svg>`.replaceAll(REGION, region);
  }
  var drawnOnly = /* @__PURE__ */ new WeakSet();
  function paintsDrawnOnly(factory2) {
    const make = (options) => {
      const plugin = factory2(options);
      drawnOnly.add(plugin);
      return plugin;
    };
    return Object.defineProperties(make, Object.getOwnPropertyDescriptors(factory2));
  }
  function paintsAhead(plugin) {
    return !!plugin.paint && !drawnOnly.has(plugin);
  }
  function syncAttachments(attached, plugins, context, onError) {
    const keep = new Set(plugins);
    for (const [plugin, attachment] of attached) {
      if (keep.has(plugin)) continue;
      attached.delete(plugin);
      attachment.live = false;
      try {
        attachment.detach?.();
      } catch (error) {
        onError(plugin, "attach", error);
      }
    }
    for (const plugin of plugins) {
      if (!plugin.attach || attached.has(plugin)) continue;
      const attachment = {
        detach: void 0,
        live: true
      };
      attached.set(plugin, attachment);
      try {
        const detach = plugin.attach(context(attachment));
        if (typeof detach === "function") attachment.detach = detach;
      } catch (error) {
        onError(plugin, "attach", error);
      }
    }
  }
  function normalizeSteps(steps) {
    if (!steps) return null;
    const count = Math.max(1, Math.floor(Number.isFinite(steps.count) ? steps.count : 1));
    if (count < 2 || !(steps.fps > 0) || !Number.isFinite(steps.fps)) return null;
    return {
      count,
      fps: steps.fps,
      idle: steps.idle === true,
      paintOnly: steps.paintOnly === true
    };
  }
  function stepAt(steps, clock) {
    return Math.floor(Math.max(0, clock) * steps.fps + 1e-9) % steps.count;
  }
  function steppedPlugins(plugins) {
    const out = [];
    for (const plugin of plugins) {
      const steps = normalizeSteps(plugin.steps);
      if (steps) out.push({
        plugin,
        steps
      });
    }
    return out;
  }
  function pluginStepsAt(plugins, clock) {
    const steps = /* @__PURE__ */ new Map();
    for (const { plugin, steps: s } of steppedPlugins(plugins)) steps.set(plugin, stepAt(s, clock));
    return {
      steps,
      key: stepsKey(steps)
    };
  }
  function stepsKey(steps) {
    return [...steps.values()].join(",");
  }
  function shapesInk(plugin) {
    return !!(plugin.geometry || plugin.outline) && plugin.steps?.paintOnly !== true;
  }
  function shapeSteps(steps) {
    const out = /* @__PURE__ */ new Map();
    for (const [plugin, step] of steps) if (shapesInk(plugin)) out.set(plugin, step);
    return {
      steps: out,
      key: stepsKey(out)
    };
  }
  function allPluginSteps(plugins, limit = 64) {
    let combos = [/* @__PURE__ */ new Map()];
    for (const { plugin, steps } of steppedPlugins(plugins.filter(shapesInk))) {
      const next = [];
      for (const combo of combos) for (let i = 0; i < steps.count && next.length < limit; i++) next.push(new Map(combo).set(plugin, i));
      combos = next;
    }
    return combos;
  }
  function reshapeWith(plugins, extra, onError, steps) {
    const hooks = plugins.filter((p) => p.geometry);
    if (hooks.length === 0) return void 0;
    return (path, g) => {
      const ctx = {
        ...g,
        ...extra,
        step: 0
      };
      let out = path;
      for (const plugin of hooks) try {
        ctx.step = steps?.get(plugin) ?? 0;
        out = plugin.geometry(out, ctx) ?? out;
      } catch (error) {
        onError(plugin, "geometry", error);
      }
      return out;
    };
  }
  function timingWith(plugins, extra, onError) {
    const hooks = plugins.filter((p) => p.timing);
    if (hooks.length === 0) return void 0;
    return (strokes, duration) => {
      let last = lastEnd(strokes);
      for (const plugin of hooks) try {
        const out = plugin.timing({
          ...extra,
          strokes,
          duration
        });
        if (!out) continue;
        const times = out.strokes;
        if (!Array.isArray(times) || times.length !== strokes.length) throw new Error(`timing returned ${Array.isArray(times) ? times.length : "no"} stroke times for ${strokes.length} strokes`);
        const next = strokes.map((s, i) => {
          const t = times[i];
          if (!t || !Number.isFinite(t.start) || !Number.isFinite(t.duration)) throw new Error(`timing gave stroke ${i} no finite start and duration`);
          const start = Math.max(0, t.start);
          const length = Math.max(0, t.duration);
          return start === s.start && length === s.duration ? s : {
            ...s,
            start,
            duration: length
          };
        });
        const end = lastEnd(next);
        duration = Math.max(end, out.duration !== void 0 && Number.isFinite(out.duration) ? out.duration : duration + end - last);
        strokes = next;
        last = end;
      } catch (error) {
        onError(plugin, "timing", error);
      }
      return {
        strokes,
        duration
      };
    };
  }
  function lastEnd(strokes) {
    let end = 0;
    for (const s of strokes) end = Math.max(end, s.start + s.duration);
    return end;
  }
  function outlineWith(plugins, onError, steps) {
    const hooks = plugins.filter((p) => p.outline);
    if (hooks.length === 0) return void 0;
    return (contour, base) => {
      const ctx = {
        ...base,
        step: 0
      };
      let out = contour;
      for (const plugin of hooks) try {
        ctx.step = steps?.get(plugin) ?? 0;
        out = plugin.outline(out, ctx) ?? out;
      } catch (error) {
        onError(plugin, "outline", error);
      }
      return out;
    };
  }
  function svgDecoration(plugins, strokes, clock, base, onError) {
    const deco = {
      defs: [],
      underlay: [],
      overlay: [],
      ink: [],
      strokes: /* @__PURE__ */ new Map(),
      boxes: []
    };
    let ids = 0;
    const svg = {
      ...base,
      strokes,
      region: SVG_REGION,
      mode: clock.mode,
      id: (name) => `${name}-${ids++}`,
      defs: (markup) => deco.defs.push(markup),
      underlay: (markup) => deco.underlay.push(markup),
      overlay: (markup) => deco.overlay.push(markup),
      ink: (attrs) => deco.ink.push(attrs),
      style: (stroke, style) => {
        const prev = deco.strokes.get(stroke.id);
        const attrs = [prev?.attrs, style.attrs].filter(Boolean).join(" ");
        deco.strokes.set(stroke.id, {
          color: style.color ?? prev?.color,
          attrs: attrs || void 0
        });
      },
      appear: (t) => clock.appear(t),
      seconds: (t) => clock.seconds(t)
    };
    for (const plugin of plugins) {
      if (!plugin.svg) continue;
      try {
        plugin.svg(svg);
      } catch (error) {
        onError(plugin, "svg", error);
      }
      if (!plugin.bounds) continue;
      try {
        const box = plugin.bounds({
          strokes,
          fontSize: base.fontSize
        });
        if (box) deco.boxes.push(box);
      } catch (error) {
        onError(plugin, "bounds", error);
      }
    }
    return deco;
  }
  function paintWith(plugins, onError, base = paintStroke, steps) {
    let next = base;
    for (let i = plugins.length - 1; i >= 0; i--) {
      const plugin = plugins[i];
      if (!plugin.paint) continue;
      const inner = next;
      const step = steps?.get(plugin) ?? 0;
      next = (input) => {
        const stroke = input.step === step && input.unclipped ? input : {
          ...input,
          step,
          unclipped: input.unclipped ?? input.ctx
        };
        const layer = stroke.unclipped !== stroke.ctx ? stroke.unclipped : null;
        let called = false;
        const call = (s) => {
          called = true;
          inner(s);
        };
        stroke.ctx.save();
        layer?.save();
        try {
          plugin.paint(stroke, call);
        } catch (error) {
          onError(plugin, "paint", error);
          if (!called) inner(stroke);
        }
        layer?.restore();
        stroke.ctx.restore();
      };
    }
    return next;
  }
  var CSS_TIME = "--tegaki-time";
  var CSS_PROGRESS = "--tegaki-progress";
  var CSS_DURATION = "--tegaki-duration";
  var PADDING_H_EM = 0.2;
  var MIN_LINE_HEIGHT_EM = 1.8;
  var MIN_PADDING_V_EM = 0.2;
  var cssPropertiesRegistered = false;
  function registerCssProperties() {
    if (cssPropertiesRegistered) return;
    cssPropertiesRegistered = true;
    if (typeof CSS !== "undefined" && "registerProperty" in CSS) for (const prop of [
      CSS_TIME,
      CSS_PROGRESS,
      CSS_DURATION
    ]) try {
      CSS.registerProperty({
        name: prop,
        syntax: "<number>",
        inherits: true,
        initialValue: "0"
      });
    } catch {
    }
  }
  var WHITESPACE_RE = /\s/u;
  function lineWords(layout, characters, lineIdx) {
    const indices = layout.lines[lineIdx] ?? [];
    const lineText = indices.map((idx) => characters[idx] ?? "").join("");
    const directions = resolvedDirections(lineText, layout.direction ?? "ltr");
    const scripts = resolvedScripts(lineText);
    const words = [];
    let text = "";
    let left = Infinity;
    let direction = "ltr";
    let script = null;
    const flush = () => {
      if (text && Number.isFinite(left)) words.push({
        text,
        leftEm: left,
        direction
      });
      text = "";
      left = Infinity;
    };
    let at = 0;
    for (const charIdx of indices) {
      const char = characters[charIdx] ?? "";
      const start = at;
      at += char.length;
      if (!char || WHITESPACE_RE.test(char)) {
        flush();
        continue;
      }
      const charDirection = directions[start] ?? "ltr";
      const charScript = scripts[start] ?? null;
      if (text && (charDirection !== direction || scriptsDiffer(charScript, script))) flush();
      if (!text) {
        direction = charDirection;
        script = charScript;
      }
      text += char;
      if ((layout.charWidths[charIdx] ?? 0) > 0) left = Math.min(left, layout.charOffsets[charIdx] ?? 0);
    }
    flush();
    return words;
  }
  function softBreaks(layout, text) {
    const chars = graphemes(text);
    const startU = [];
    let u = 0;
    for (const char of chars) {
      startU.push(u);
      u += char.length;
    }
    const breaks = [];
    let prev;
    for (const line of layout.lines) {
      const first = line[0];
      if (first === void 0) continue;
      if (prev !== void 0 && chars[prev] !== "\n") breaks.push(startU[first]);
      prev = line[line.length - 1];
    }
    return breaks;
  }
  function computeLayoutBbox(layout, fontSize, lineHeight) {
    let maxRight = 0;
    for (const lineIndices of layout.lines) for (const charIdx of lineIndices) {
      const right = ((layout.charOffsets[charIdx] ?? 0) + (layout.charWidths[charIdx] ?? 0)) * fontSize;
      if (right > maxRight) maxRight = right;
    }
    return {
      x: 0,
      y: 0,
      width: maxRight,
      height: layout.lines.length * lineHeight
    };
  }
  function computeTextLayout(elOrText, fontSize, fontFamily, lineHeight, maxWidth) {
    if (typeof elOrText === "string") return measureWithTempElement(elOrText, fontFamily, fontSize, lineHeight, maxWidth);
    return measureElement(elOrText, fontSize);
  }
  function measureElement(el2, fontSize) {
    const textNode = el2.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return {
      lines: [],
      charOffsets: [],
      charWidths: []
    };
    const chars = graphemes(textNode.textContent ?? "");
    if (!chars.length) return {
      lines: [],
      charOffsets: [],
      charWidths: []
    };
    const direction = getComputedStyle(el2).direction === "rtl" ? "rtl" : "ltr";
    const elRect = el2.getBoundingClientRect();
    const elLeft = elRect.left;
    const scale = el2.offsetWidth > 0 ? elRect.width / el2.offsetWidth : 1;
    const range = document.createRange();
    const charOffsets = [];
    const charWidths = [];
    const lines = [];
    let currentLine = [];
    let prevTop = -Infinity;
    let utf16Offset = 0;
    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      if (char === "\n") {
        charOffsets.push(0);
        charWidths.push(0);
        currentLine.push(i);
        lines.push(currentLine);
        currentLine = [];
        prevTop = -Infinity;
        utf16Offset += char.length;
        continue;
      }
      range.setStart(textNode, utf16Offset);
      range.setEnd(textNode, utf16Offset + char.length);
      const rects = range.getClientRects();
      utf16Offset += char.length;
      if (rects.length === 0) {
        charOffsets.push(0);
        charWidths.push(0);
        currentLine.push(i);
        continue;
      }
      const rect = rects[rects.length - 1];
      if (currentLine.length > 0 && rect.top - prevTop > fontSize * 0.25 * scale) {
        lines.push(currentLine);
        currentLine = [];
      }
      if (currentLine.length === 0) prevTop = rect.top;
      charOffsets.push((rect.left - elLeft) / scale / fontSize);
      charWidths.push(rect.width / scale / fontSize);
      currentLine.push(i);
    }
    if (currentLine.length > 0) lines.push(currentLine);
    return {
      lines,
      charOffsets,
      charWidths,
      direction
    };
  }
  function applyShaperPositions(layout, el2, text, fontSize, font, shaper, timeline, letterSpacingEm = 0) {
    const textNode = el2.firstChild;
    if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return layout;
    const elRect = el2.getBoundingClientRect();
    const elLeft = elRect.left;
    const scale = el2.offsetWidth > 0 ? elRect.width / el2.offsetWidth : 1;
    const range = document.createRange();
    return placeShapedGlyphs(layout, text, font, shaper, timeline, letterSpacingEm, (_lineText, _shaped, lineStartU, lineEndU) => {
      range.setStart(textNode, lineStartU);
      range.setEnd(textNode, lineEndU);
      const lineRects = range.getClientRects();
      if (lineRects.length === 0) return null;
      let lineLeftPx = Infinity;
      for (const r of lineRects) if (r.left < lineLeftPx) lineLeftPx = r.left;
      const lineLeftEm = (lineLeftPx - elLeft) / scale / fontSize;
      const spanLeftEm = (start, end) => {
        range.setStart(textNode, lineStartU + start);
        range.setEnd(textNode, lineStartU + end);
        let left = Infinity;
        for (const r of range.getClientRects()) if (r.width > 0 && r.left < left) left = r.left;
        return Number.isFinite(left) ? (left - elLeft) / scale / fontSize - lineLeftEm : void 0;
      };
      return {
        lineLeftEm,
        spanLeftEm
      };
    });
  }
  function placeShapedGlyphs(layout, text, font, shaper, timeline, letterSpacingEm, anchors) {
    const chars = graphemes(text);
    if (!chars.length) return layout;
    const graphemeStartU = [];
    {
      let u = 0;
      for (let i = 0; i < chars.length; i++) {
        graphemeStartU.push(u);
        u += chars[i].length;
      }
    }
    const utf16ToGrapheme = new Int32Array(text.length + 1).fill(-1);
    for (let i = 0; i < chars.length; i++) utf16ToGrapheme[graphemeStartU[i]] = i;
    utf16ToGrapheme[text.length] = chars.length;
    const charOffsets = layout.charOffsets.slice();
    const charWidths = layout.charWidths.slice();
    const lineLefts = new Array(layout.lines.length).fill(0);
    const entryQueue = /* @__PURE__ */ new Map();
    if (timeline) for (let ei = 0; ei < timeline.entries.length; ei++) {
      const e = timeline.entries[ei];
      if (e.glyphId === void 0) continue;
      const key = `${e.graphemeIndex}:${e.glyphId}`;
      const list = entryQueue.get(key);
      if (list) list.push(ei);
      else entryQueue.set(key, [ei]);
    }
    const lineSpans = layout.lines.map((lineIndices) => {
      const realIndices = lineIndices.filter((idx) => chars[idx] !== "\n");
      if (realIndices.length === 0) return null;
      const lastReal = realIndices[realIndices.length - 1];
      return [graphemeStartU[realIndices[0]], graphemeStartU[lastReal] + chars[lastReal].length];
    });
    const lineShaped = layout.lines.map(() => []);
    let paraFirst = 0;
    for (let li = 0; li < layout.lines.length; li++) {
      if (li < layout.lines.length - 1 && !layout.lines[li].some((idx) => chars[idx] === "\n")) continue;
      const members = [];
      for (let l = paraFirst; l <= li; l++) if (lineSpans[l]) members.push(l);
      paraFirst = li + 1;
      if (members.length === 0) continue;
      const paraStartU = lineSpans[members[0]][0];
      const paraEndU = lineSpans[members[members.length - 1]][1];
      const shaped = shaper.shape(text.slice(paraStartU, paraEndU), {
        letterSpaced: letterSpacingEm !== 0,
        direction: layout.direction ?? "ltr",
        scriptBefore: trailingScript(text.slice(0, paraStartU)),
        lineBreaks: members.slice(1).map((l) => lineSpans[l][0] - paraStartU)
      });
      for (const l of members) {
        const [start, end] = lineSpans[l];
        const from = start - paraStartU;
        const to = end - paraStartU;
        for (const g of shaped) if (g.cl >= from && g.cl < to) lineShaped[l].push({
          ...g,
          cl: g.cl - from
        });
      }
    }
    for (let li = 0; li < layout.lines.length; li++) {
      const span = lineSpans[li];
      if (!span) continue;
      const [lineStartU, lineEndU] = span;
      const lineText = text.slice(lineStartU, lineEndU);
      const realIndices = layout.lines[li].filter((idx) => chars[idx] !== "\n");
      const shaped = lineShaped[li];
      if (shaped.length === 0) continue;
      const anchor = anchors(lineText, shaped, lineStartU, lineEndU);
      if (!anchor) continue;
      const { lineLeftEm, spanLeftEm } = anchor;
      lineLefts[li] = lineLeftEm;
      const { glyphs, clusterLeft, clusterAdvance } = positionLineGlyphs(shaped, lineText, spanLeftEm, font.unitsPerEm, letterSpacingEm);
      if (timeline) for (const { glyph: g, xEm, yEm } of glyphs) {
        const gIdx = utf16ToGrapheme[lineStartU + g.cl];
        if (gIdx === void 0 || gIdx < 0) continue;
        const ei = entryQueue.get(`${gIdx}:${g.g}`)?.shift();
        if (ei === void 0) continue;
        const entry = timeline.entries[ei];
        entry.xOffsetEm = xEm;
        entry.yOffsetEm = yEm;
      }
      const assigned = /* @__PURE__ */ new Set();
      for (const [cl, leftEm] of clusterLeft) {
        const gIdx = utf16ToGrapheme[lineStartU + cl];
        if (gIdx === void 0 || gIdx < 0) continue;
        charOffsets[gIdx] = lineLeftEm + leftEm;
        charWidths[gIdx] = clusterAdvance.get(cl) ?? charWidths[gIdx] ?? 0;
        assigned.add(gIdx);
      }
      const sortedCls = [...clusterLeft.keys()].sort((a, b) => a - b);
      for (const idx of realIndices) {
        if (assigned.has(idx)) continue;
        const u = graphemeStartU[idx] - lineStartU;
        let hostCl = -1;
        for (const cl of sortedCls) if (cl <= u) hostCl = cl;
        else break;
        if (hostCl < 0) continue;
        charOffsets[idx] = lineLeftEm + (clusterLeft.get(hostCl) ?? 0);
        charWidths[idx] = 0;
      }
    }
    return {
      ...layout,
      charOffsets,
      charWidths,
      lineLefts
    };
  }
  function positionLineGlyphs(shaped, lineText, spanLeftEm, unitsPerEm, letterSpacingEm = 0) {
    const spanOf = new Int32Array(lineText.length).fill(-1);
    const spans = [];
    for (let i = 0; i < lineText.length; ) {
      const ws = WHITESPACE_RE.test(lineText[i]);
      let j = i + 1;
      while (j < lineText.length && WHITESPACE_RE.test(lineText[j]) === ws) j++;
      for (let k = i; k < j; k++) spanOf[k] = spans.length;
      spans.push([i, j]);
      i = j;
    }
    const clusterStarts = [...new Set(shaped.map((g) => g.cl))].sort((a, b) => a - b);
    const clusterEnd = (cl) => {
      const spanEnd = spans[spanOf[cl] ?? -1]?.[1] ?? lineText.length;
      const next = clusterStarts.find((c) => c > cl);
      return next === void 0 ? spanEnd : Math.min(next, spanEnd);
    };
    const runOf = [];
    const runExtent = [];
    for (let i = 0; i < shaped.length; i++) {
      const g = shaped[i];
      const prev = shaped[i - 1];
      const notdef = isNotdef(g);
      if (!prev || spanOf[g.cl] !== spanOf[prev.cl] || g.run !== prev.run || notdef !== isNotdef(prev) || notdef && g.cl !== prev.cl) runExtent.push([g.cl, clusterEnd(g.cl)]);
      const extent = runExtent[runExtent.length - 1];
      extent[0] = Math.min(extent[0], g.cl);
      extent[1] = Math.max(extent[1], clusterEnd(g.cl));
      runOf.push(runExtent.length - 1);
    }
    const emPerUnit = 1 / unitsPerEm;
    const glyphs = [];
    const clusterLeft = /* @__PURE__ */ new Map();
    const clusterAdvance = /* @__PURE__ */ new Map();
    let penEm = 0;
    let penYEm = 0;
    let span = -1;
    let run = -1;
    let prevCl;
    for (let i = 0; i < shaped.length; i++) {
      const g = shaped[i];
      const gSpan = spanOf[g.cl] ?? -1;
      if (gSpan !== span) {
        span = gSpan;
        prevCl = void 0;
      }
      if (runOf[i] !== run) {
        run = runOf[i];
        const [start, end] = runExtent[run];
        const anchor = gSpan >= 0 ? spanLeftEm(start, end) : void 0;
        if (anchor !== void 0) {
          penEm = anchor;
          penYEm = 0;
          prevCl = void 0;
        }
      }
      if (prevCl !== void 0 && g.cl !== prevCl) penEm += letterSpacingEm;
      prevCl = g.cl;
      const xEm = penEm + g.dx * emPerUnit;
      const yEm = penYEm - g.dy * emPerUnit;
      glyphs.push({
        glyph: g,
        xEm,
        yEm
      });
      if (!clusterLeft.has(g.cl)) clusterLeft.set(g.cl, penEm);
      if (!isNotdef(g)) clusterAdvance.set(g.cl, (clusterAdvance.get(g.cl) ?? 0) + g.ax * emPerUnit);
      penEm += g.ax * emPerUnit;
      penYEm -= g.ay * emPerUnit;
    }
    return {
      glyphs,
      clusterLeft,
      clusterAdvance
    };
  }
  function isNotdef(g) {
    return g.g === "0" || g.g.endsWith(":0");
  }
  function measureWithTempElement(text, fontFamily, fontSize, lineHeight, maxWidth) {
    const el2 = document.createElement("div");
    el2.style.position = "absolute";
    el2.style.left = "-9999px";
    el2.style.top = "-9999px";
    el2.style.visibility = "hidden";
    el2.style.fontFamily = fontFamily;
    el2.style.fontSize = `${fontSize}px`;
    el2.style.lineHeight = `${lineHeight}px`;
    el2.style.whiteSpace = "pre-wrap";
    el2.style.overflowWrap = "break-word";
    el2.style.width = `${maxWidth}px`;
    el2.textContent = text;
    document.body.appendChild(el2);
    const result = measureElement(el2, fontSize);
    document.body.removeChild(el2);
    return result;
  }
  var DEFAULTS = {
    glyphGap: 0.1,
    wordGap: 0.15,
    lineGap: 0.3,
    unknownDuration: 0.2,
    deferDots: true
  };
  function computeTimeline(text, font, config, shaper, shapeOptions, softBreaks2) {
    if (shaper && font.glyphDataById) return computeShapedTimeline(text, font, config, shaper, shapeOptions, softBreaks2);
    return computeGraphemeTimeline(text, font, config);
  }
  function resolveAdvance(advance, prevBundled) {
    if (typeof advance === "number") return Math.max(0, advance);
    const m = /^(-?\d+(?:\.\d+)?)\s*%$/.exec(advance);
    if (m) {
      const pct = Number(m[1]) / 100;
      return Math.max(0, pct * prevBundled);
    }
    const n = Number(advance);
    return Number.isFinite(n) ? Math.max(0, n) : 0;
  }
  var StaggerScheduler = class {
    wordGap;
    lineGap;
    advance;
    staticDuration;
    entries = [];
    offset = 0;
    /**
    * Effective duration of the most recent glyph (= `staticDuration` when set,
    * else its bundled `glyph.t`). Basis for percent advances — so
    * `advance: '100%'` always means "start once the previous glyph finishes",
    * independent of whether the duration was overridden.
    */
    prevEffective = 0;
    hasPrev = false;
    /** Accumulated word/line gap pending until the next glyph (or finalize). */
    pendingGap = 0;
    constructor(wordGap, lineGap, advance, staticDuration) {
      this.wordGap = wordGap;
      this.lineGap = lineGap;
      this.advance = advance;
      this.staticDuration = staticDuration;
    }
    addGlyph(fields, bundledDuration) {
      if (this.hasPrev) {
        this.offset += resolveAdvance(this.advance, this.prevEffective) + this.pendingGap;
        this.pendingGap = 0;
      }
      const duration = this.staticDuration ?? bundledDuration;
      const strokeTimeScale = bundledDuration > 0 ? duration / bundledDuration : 1;
      this.entries.push({
        ...fields,
        offset: this.offset,
        duration,
        ...strokeTimeScale !== 1 ? { strokeTimeScale } : {}
      });
      this.prevEffective = duration;
      this.hasPrev = true;
    }
    /** Emit a zero-duration marker (e.g. whitespace) at the current offset without advancing the cursor. */
    addMarker(fields) {
      this.entries.push({
        ...fields,
        offset: this.offset,
        duration: 0
      });
    }
    separator(sep) {
      this.pendingGap += sep === "line" ? this.lineGap : this.wordGap;
    }
    finalize() {
      let total = 0;
      for (const e of this.entries) {
        const end = e.offset + e.duration;
        if (end > total) total = end;
      }
      return {
        entries: this.entries,
        totalDuration: total
      };
    }
  };
  var isConnectingTier = (priority) => priority > -1 && priority < 0;
  function partitionGlyph(glyph, fallbackTotal, deferDots) {
    const strokes = glyph.s;
    let bodyDuration = 0;
    const byPriority = /* @__PURE__ */ new Map();
    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i];
      const end = s.d + s.a;
      const priority = s.r ?? 0;
      if (deferDots && priority < 0) {
        let tier = byPriority.get(priority);
        if (!tier) byPriority.set(priority, tier = {
          priority,
          duration: 0,
          minD: Infinity,
          maxEnd: 0,
          indices: [],
          delays: []
        });
        tier.indices.push(i);
        tier.delays.push(s.d);
        if (s.d < tier.minD) tier.minD = s.d;
        if (end > tier.maxEnd) tier.maxEnd = end;
      } else if (end > bodyDuration) bodyDuration = end;
    }
    if (byPriority.size === 0 || bodyDuration === 0) return {
      bodyDuration: glyph.t ?? fallbackTotal,
      tiers: []
    };
    const tiers = [...byPriority.values()].sort((a, b) => b.priority - a.priority).map(({ maxEnd, ...tier }) => ({
      ...tier,
      duration: maxEnd - tier.minD
    }));
    return {
      bodyDuration,
      tiers
    };
  }
  var Scheduler = class {
    glyphGap;
    wordGap;
    lineGap;
    entries = [];
    group = [];
    offset = 0;
    /** Gap appended by the last `separate` call; stripped on `finalize` when no further content followed. */
    lastGap = 0;
    constructor(glyphGap, wordGap, lineGap) {
      this.glyphGap = glyphGap;
      this.wordGap = wordGap;
      this.lineGap = lineGap;
    }
    add(p) {
      this.lastGap = 0;
      this.group.push(p);
    }
    /**
    * Close the current word group and advance by a separator gap. Optionally
    * emits a zero-width marker entry (e.g. a whitespace grapheme / cluster)
    * between the group end and the gap.
    */
    separate(sep, marker) {
      this.flushGroup();
      if (marker) {
        this.entries.push({
          ...marker.fields,
          offset: this.offset,
          duration: marker.duration
        });
        this.offset += marker.duration;
      }
      const gap = sep === "line" ? this.lineGap : this.wordGap;
      this.offset += gap;
      this.lastGap = gap;
    }
    finalize() {
      this.flushGroup();
      return {
        entries: this.entries,
        totalDuration: Math.max(0, this.offset - this.lastGap)
      };
    }
    flushGroup() {
      if (this.group.length === 0) return;
      const group = this.group;
      const bodyStarts = new Array(group.length);
      let cursor = this.offset;
      for (let i = 0; i < group.length; i++) {
        bodyStarts[i] = cursor;
        cursor += group[i].bodyDuration;
        if (i < group.length - 1) cursor += this.glyphGap;
      }
      const bodyEnd = cursor;
      const priorities = [...new Set(group.flatMap((p) => p.tiers.map((t) => t.priority)))].sort((a, b) => b - a);
      const tierStarts = group.map(() => /* @__PURE__ */ new Map());
      let groupEnd = bodyEnd;
      for (const priority of priorities) {
        const gap = isConnectingTier(priority) ? 0 : this.glyphGap;
        cursor = groupEnd + this.glyphGap;
        for (let i = 0; i < group.length; i++) {
          const tier = group[i].tiers.find((t) => t.priority === priority);
          if (!tier) continue;
          tierStarts[i].set(priority, cursor);
          cursor += tier.duration + gap;
        }
        groupEnd = cursor - gap;
      }
      for (let i = 0; i < group.length; i++) {
        const p = group[i];
        const bodyStart = bodyStarts[i];
        let strokeDelays;
        let endTime = bodyStart + p.bodyDuration;
        for (const tier of p.tiers) {
          const tierStart = tierStarts[i].get(tier.priority);
          strokeDelays ??= [];
          for (let k = 0; k < tier.indices.length; k++) strokeDelays[tier.indices[k]] = tierStart - bodyStart + (tier.delays[k] - tier.minD);
          endTime = Math.max(endTime, tierStart + tier.duration);
        }
        this.entries.push({
          ...p.fields,
          offset: bodyStart,
          duration: endTime - bodyStart,
          ...strokeDelays ? { strokeDelays } : {}
        });
      }
      this.group.length = 0;
      this.offset = groupEnd;
      this.lastGap = 0;
    }
  };
  function computeGraphemeTimeline(text, font, config) {
    const glyphGap = config?.glyphGap ?? DEFAULTS.glyphGap;
    const wordGap = config?.wordGap ?? DEFAULTS.wordGap;
    const lineGap = config?.lineGap ?? DEFAULTS.lineGap;
    const unknownDuration = config?.unknownDuration ?? DEFAULTS.unknownDuration;
    const deferDots = config?.deferDots ?? DEFAULTS.deferDots;
    const chars = graphemes(text);
    if (config?.stagger) {
      const staticDur = config.stagger.duration === "auto" || config.stagger.duration === void 0 ? void 0 : config.stagger.duration;
      const sched2 = new StaggerScheduler(wordGap, lineGap, config.stagger.advance, staticDur);
      for (let i = 0; i < chars.length; i++) {
        const char = chars[i];
        const isLineBreak = char === "\n";
        const isWhitespace = !isLineBreak && /^\s+$/.test(char);
        if (isLineBreak) {
          sched2.separator("line");
          continue;
        }
        if (isWhitespace) {
          sched2.addMarker({
            char,
            graphemeIndex: i,
            hasGlyph: false
          });
          sched2.separator("word");
          continue;
        }
        const glyph = lookupGlyphData(font, char);
        if (glyph) sched2.addGlyph({
          char,
          graphemeIndex: i,
          hasGlyph: true
        }, glyph.t ?? unknownDuration);
        else sched2.addGlyph({
          char,
          graphemeIndex: i,
          hasGlyph: false
        }, unknownDuration);
      }
      return sched2.finalize();
    }
    const sched = new Scheduler(glyphGap, wordGap, lineGap);
    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      const isLineBreak = char === "\n";
      const isWhitespace = !isLineBreak && /^\s+$/.test(char);
      if (isLineBreak) {
        sched.separate("line");
        continue;
      }
      if (isWhitespace) {
        sched.separate("word", {
          fields: {
            char,
            graphemeIndex: i,
            hasGlyph: false
          },
          duration: 0
        });
        continue;
      }
      const glyph = lookupGlyphData(font, char);
      if (glyph) {
        const part = partitionGlyph(glyph, unknownDuration, deferDots);
        sched.add({
          fields: {
            char,
            graphemeIndex: i,
            hasGlyph: true
          },
          ...part
        });
      } else sched.add({
        fields: {
          char,
          graphemeIndex: i,
          hasGlyph: false
        },
        bodyDuration: unknownDuration,
        tiers: []
      });
    }
    return sched.finalize();
  }
  function computeShapedTimeline(text, font, config, shaper, shapeOptions, softBreaks2 = []) {
    const glyphGap = config?.glyphGap ?? DEFAULTS.glyphGap;
    const wordGap = config?.wordGap ?? DEFAULTS.wordGap;
    const lineGap = config?.lineGap ?? DEFAULTS.lineGap;
    const unknownDuration = config?.unknownDuration ?? DEFAULTS.unknownDuration;
    const deferDots = config?.deferDots ?? DEFAULTS.deferDots;
    const chars = graphemes(text);
    const utf16ToGrapheme = new Int32Array(text.length + 1).fill(-1);
    {
      let u = 0;
      for (let i = 0; i < chars.length; i++) {
        utf16ToGrapheme[u] = i;
        u += chars[i].length;
      }
      utf16ToGrapheme[text.length] = chars.length;
    }
    const staggerSched = config?.stagger ? new StaggerScheduler(wordGap, lineGap, config.stagger.advance, config.stagger.duration === "auto" || config.stagger.duration === void 0 ? void 0 : config.stagger.duration) : null;
    const sched = staggerSched ? null : new Scheduler(glyphGap, wordGap, lineGap);
    let lineStart = 0;
    for (let i = 0; i <= text.length; i++) {
      const atEnd = i === text.length;
      if (!atEnd && text[i] !== "\n") continue;
      const lineText = text.slice(lineStart, i);
      if (lineText.length > 0) {
        const lineBreaks = softBreaks2.filter((b) => b > lineStart && b < i).map((b) => b - lineStart);
        const shaped = shaper.shape(lineText, {
          ...shapeOptions,
          scriptBefore: trailingScript(text.slice(0, lineStart)),
          lineBreaks
        });
        const order = shaped.map((_, idx) => idx);
        order.sort((a, b) => shaped[a].cl - shaped[b].cl || a - b);
        for (let k = 0; k < order.length; k++) {
          const glyph = shaped[order[k]];
          const clusterStart = lineStart + glyph.cl;
          const nextOrder = k + 1 < order.length ? order[k + 1] : -1;
          const clusterEnd = nextOrder >= 0 ? lineStart + shaped[nextOrder].cl : i;
          const graphemeIdx = utf16ToGrapheme[clusterStart] ?? -1;
          if (graphemeIdx < 0) continue;
          const clusterText = text.slice(clusterStart, clusterEnd);
          const firstChar = chars[graphemeIdx];
          const isWhitespace = /^\s+$/.test(clusterText);
          const data = font.glyphDataById?.[glyph.g] ?? lookupGlyphData(font, firstChar);
          const hasGlyph = !!data;
          if (isWhitespace) {
            if (staggerSched) {
              staggerSched.addMarker({
                char: firstChar,
                graphemeIndex: graphemeIdx,
                glyphId: glyph.g,
                hasGlyph
              });
              staggerSched.separator("word");
            } else sched.separate("word", {
              fields: {
                char: firstChar,
                graphemeIndex: graphemeIdx,
                glyphId: glyph.g,
                hasGlyph
              },
              duration: 0
            });
            continue;
          }
          if (staggerSched) {
            const bundled = hasGlyph && data ? data.t ?? unknownDuration : unknownDuration;
            staggerSched.addGlyph({
              char: firstChar,
              graphemeIndex: graphemeIdx,
              glyphId: glyph.g,
              hasGlyph: !!(hasGlyph && data)
            }, bundled);
          } else if (hasGlyph && data) {
            const part = partitionGlyph(data, unknownDuration, deferDots);
            sched.add({
              fields: {
                char: firstChar,
                graphemeIndex: graphemeIdx,
                glyphId: glyph.g,
                hasGlyph: true
              },
              ...part
            });
          } else sched.add({
            fields: {
              char: firstChar,
              graphemeIndex: graphemeIdx,
              glyphId: glyph.g,
              hasGlyph: false
            },
            bodyDuration: unknownDuration,
            tiers: []
          });
        }
      }
      if (!atEnd) {
        if (staggerSched) staggerSched.separator("line");
        else sched.separate("line");
        lineStart = i + 1;
      }
    }
    return staggerSched ? staggerSched.finalize() : sched.finalize();
  }
  function createPlugin(definition) {
    const params = definition.params ?? {};
    const defaults = pluginDefaults(params);
    const resolve = (input) => resolvePluginOptions(params, input);
    const factory2 = (options) => ({
      ...definition.setup(resolve(options)),
      name: definition.name
    });
    Object.defineProperty(factory2, "name", { value: definition.name });
    return Object.assign(factory2, {
      label: definition.label ?? definition.name,
      description: definition.description,
      params,
      defaults,
      presets: definition.presets ?? {},
      resolve,
      changed: (input) => input && typeof input === "object" ? changedPluginOptions(params, input) : {}
    });
  }
  function pluginDefaults(params) {
    const out = {};
    for (const [key, param] of Object.entries(params)) out[key] = defaultOf(param);
    return out;
  }
  function defaultOf(param) {
    if (param.type === "colors") return [...param.default];
    if (param.type === "length") return resolveParam(param, param.default) ?? param.default;
    return param.default;
  }
  var LENGTH = /^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(px|em)?\s*$/i;
  function parseLength(value) {
    if (typeof value === "number") return Number.isFinite(value) ? {
      value,
      unit: void 0
    } : void 0;
    if (typeof value !== "string") return void 0;
    const m = LENGTH.exec(value);
    if (!m) return void 0;
    const n = Number(m[1]);
    return Number.isFinite(n) ? {
      value: n,
      unit: m[2]?.toLowerCase()
    } : void 0;
  }
  function lengthToPx(length, fontSize, unit = "em") {
    const parsed = parseLength(length);
    if (!parsed) return 0;
    return (parsed.unit ?? unit) === "em" ? parsed.value * fontSize : parsed.value;
  }
  function sameValue(a, b) {
    if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => v === b[i]);
    return a === b;
  }
  function selectValues(param) {
    return param.options.map((o) => typeof o === "string" ? o : o.value);
  }
  function resolveParam(param, value) {
    switch (param.type) {
      case "number":
        if (typeof value !== "number" || !Number.isFinite(value)) return void 0;
        return Math.min(param.max ?? Infinity, Math.max(param.min ?? -Infinity, value));
      case "length": {
        const parsed = parseLength(value);
        if (!parsed) return void 0;
        const unit = param.unit ?? "em";
        if ((parsed.unit ?? unit) === unit || parsed.value === 0) return Math.min(param.max ?? Infinity, Math.max(param.min ?? -Infinity, parsed.value));
        return `${(param.min ?? -Infinity) >= 0 ? Math.max(0, parsed.value) : parsed.value}${parsed.unit}`;
      }
      case "boolean":
        return typeof value === "boolean" ? value : void 0;
      case "select":
        return typeof value === "string" && selectValues(param).includes(value) ? value : void 0;
      case "color":
        return typeof value === "string" && value.length > 0 ? value : void 0;
      case "text":
        return typeof value === "string" ? value : void 0;
      case "colors":
        return Array.isArray(value) && value.every((c) => typeof c === "string" && c.length > 0) ? [...value] : void 0;
    }
  }
  function resolvePluginOptions(params, input) {
    const given = input && typeof input === "object" ? input : {};
    const out = {};
    for (const [key, param] of Object.entries(params)) out[key] = (Object.hasOwn(given, key) ? resolveParam(param, given[key]) : void 0) ?? defaultOf(param);
    return out;
  }
  function changedPluginOptions(params, options) {
    const out = {};
    const resolved = resolvePluginOptions(params, options);
    for (const [key, param] of Object.entries(params)) if (Object.hasOwn(options, key) && !sameValue(resolved[key], defaultOf(param))) out[key] = resolved[key];
    return out;
  }
  var WORD_GAP = 0.35;
  var SPACE_GAP = 0.08;
  var baselineOf = (s) => s.place.y + s.place.ascender * s.place.scale;
  function groupStrokes(strokes, by, fontSize) {
    const glyphs = /* @__PURE__ */ new Map();
    strokes.forEach((s, i) => {
      let g = glyphs.get(s.entryIndex);
      if (!g) {
        const left = s.place.x;
        const right = s.place.x + s.glyph.w * s.place.scale;
        g = {
          entryIndex: s.entryIndex,
          members: [],
          baseline: baselineOf(s),
          left,
          right,
          char: s.entry.graphemeIndex
        };
        glyphs.set(s.entryIndex, g);
      }
      g.members.push(i);
    });
    const ordered = [...glyphs.values()].sort((a, b) => a.entryIndex - b.entryIndex);
    const lineKeys = [...new Set(ordered.map((g) => Math.round(g.baseline * 4)))].sort((a, b) => a - b);
    const lineOf = (g) => lineKeys.indexOf(Math.round(g.baseline * 4));
    const runs = [];
    let run = [];
    for (const g of ordered) {
      const prev = run[run.length - 1];
      let split = false;
      if (prev) {
        if (by !== "text" && lineOf(prev) !== lineOf(g)) split = true;
        else if (by === "words") {
          const gap = Math.max(g.left, prev.left) - Math.min(g.right, prev.right);
          const skipped = g.char > prev.char + 1;
          split = gap > WORD_GAP * fontSize || skipped && gap > SPACE_GAP * fontSize;
        }
      }
      if (split) {
        runs.push(run);
        run = [];
      }
      run.push(g);
    }
    if (run.length > 0) runs.push(run);
    return runs.map((glyphsOfRun) => {
      const members = glyphsOfRun.flatMap((g) => g.members).sort((a, b) => a - b);
      const first = glyphsOfRun[0];
      const last = glyphsOfRun[glyphsOfRun.length - 1];
      const ink = unionBoxes(members.map((i) => strokes[i].path.bounds())) ?? {
        minX: first.left,
        minY: first.baseline,
        maxX: last.right,
        maxY: first.baseline
      };
      const lineStart = Math.min(...glyphsOfRun.map(lineOf));
      const onFirstLine = glyphsOfRun.filter((g) => lineOf(g) === lineStart);
      return {
        members,
        glyphs: glyphsOfRun.map((g) => g.entryIndex),
        line: lineStart,
        baseline: onFirstLine[0].baseline,
        ink,
        left: Math.min(...glyphsOfRun.map((g) => g.left)),
        right: Math.max(...glyphsOfRun.map((g) => g.right)),
        rtl: glyphsOfRun.length > 1 && first.left > last.left
      };
    });
  }
  var ALONG = /* @__PURE__ */ new Set([
    "underline",
    "double",
    "highlight",
    "strike"
  ]);
  var GAP = 0.08;
  var HIGHLIGHT_ALPHA = 0.42;
  function annotatedGroups(strokes, o, fontSize) {
    const groups = groupStrokes(strokes, o.target === "text" && ALONG.has(o.mark) ? "lines" : o.target, fontSize);
    if (o.pick <= 0) return groups;
    const one = groups[Math.round(o.pick) - 1];
    return one ? [one] : [];
  }
  var endOf = (s) => s.start + s.duration;
  function annotationStarts(strokes, groups, o) {
    if (o.when === "each") return groups.map((g) => Math.max(...g.members.map((i) => endOf(strokes[i]))) + o.delay);
    const end = strokes.reduce((m, s) => Math.max(m, endOf(s)), 0);
    return groups.map((_, k) => end + o.delay + k * (o.duration + GAP));
  }
  function annotateTiming(strokes, groups, duration, o) {
    const lastEnd2 = strokes.reduce((m, s) => Math.max(m, endOf(s)), 0);
    const tail = Math.max(0, duration - lastEnd2);
    let times = strokes.map((s) => ({
      start: s.start,
      duration: s.duration
    }));
    if (o.when === "each") {
      const ends = groups.map((g) => ({
        g,
        end: Math.max(...g.members.map((i) => endOf(strokes[i])))
      })).sort((a, b) => a.end - b.end);
      const hold = o.delay + o.duration;
      times = strokes.map((s, i) => {
        let shift = 0;
        for (const { g, end: end2 } of ends) if (!g.members.includes(i) && s.start >= end2 - 1e-9) shift += hold;
        return {
          start: s.start + shift,
          duration: s.duration
        };
      });
    }
    const marksEnd = annotationStarts(times, groups, o).reduce((m, t) => Math.max(m, t + o.duration), 0);
    const end = Math.max(marksEnd, times.reduce((m, s) => Math.max(m, endOf(s)), 0));
    return {
      strokes: times,
      duration: end + tail
    };
  }
  var signed = (random) => random() * 2 - 1;
  function toPath(pts) {
    const along = [0];
    for (let i = 1; i < pts.length; i++) along.push(along[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const total = along[along.length - 1] || 1;
    return new StrokePath(pts.map((p, i) => ({
      ...p,
      t: along[i] / total
    })));
  }
  var pressure = (t) => 0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.9)) ** 0.6;
  function handLine(x0, y0, x1, y1, width, rough, random, even = false) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const nx = len > 0 ? -(y1 - y0) / len : 0;
    const ny = len > 0 ? (x1 - x0) / len : 1;
    const bow = rough * len * 0.025 * signed(random);
    const waver = rough * width * 0.5;
    const f1 = 2 + random() * 3;
    const p1 = random() * Math.PI * 2;
    const n = Math.max(8, Math.min(48, Math.round(len / (width * 1.5))));
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const off = bow * Math.sin(Math.PI * t) + waver * Math.sin(f1 * Math.PI * t + p1);
      pts.push({
        x: x0 + (x1 - x0) * t + nx * off,
        y: y0 + (y1 - y0) * t + ny * off,
        width: even ? width : width * pressure(t)
      });
    }
    return toPath(pts);
  }
  function handEllipse(box, width, rough, random) {
    const cx = (box.minX + box.maxX) / 2;
    const cy = (box.minY + box.maxY) / 2;
    const rx = (box.maxX - box.minX) / 2 * 1.12;
    const ry = (box.maxY - box.minY) / 2 * 1.22;
    const start = -2.3 + 0.3 * signed(random);
    const sweep = Math.PI * 2 * (1.04 + rough * (0.06 + 0.1 * random()));
    const lopsided = rough * 0.06;
    const phase = random() * Math.PI * 2;
    const spiral = rough * 0.08;
    const n = 64;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const a = start + sweep * t;
      const k = (1 + lopsided * Math.sin(2 * a + phase)) * (1 - spiral / 2 + spiral * t);
      pts.push({
        x: cx + Math.cos(a) * rx * k,
        y: cy + Math.sin(a) * ry * k,
        width: width * pressure(t)
      });
    }
    return toPath(pts);
  }
  function handBox(box, width, rough, random, fontSize) {
    const off = () => rough * 0.04 * fontSize * signed(random);
    const corners = [
      {
        x: box.minX + off(),
        y: box.minY + off()
      },
      {
        x: box.maxX + off(),
        y: box.minY + off()
      },
      {
        x: box.maxX + off(),
        y: box.maxY + off()
      },
      {
        x: box.minX + off(),
        y: box.maxY + off()
      }
    ];
    const over = {
      x: corners[0].x + (0.02 + rough * 0.06) * fontSize,
      y: corners[0].y - rough * 0.05 * fontSize
    };
    const sides = [
      corners[0],
      corners[1],
      corners[2],
      corners[3],
      over
    ];
    const pts = [];
    for (let s = 0; s < 4; s++) {
      const a = sides[s];
      const b = sides[s + 1];
      const side = handLine(a.x, a.y, b.x, b.y, width, rough * 0.6, random, true).points;
      for (let i = s === 0 ? 0 : 1; i < side.length; i++) pts.push({
        x: side[i].x,
        y: side[i].y,
        width: side[i].width
      });
    }
    return toPath(pts).map((p) => ({
      ...p,
      width: width * pressure(p.t)
    }));
  }
  var UNDERLINE = 0.14;
  var DOUBLE_GAP = 0.09;
  var STRIKE = -0.27;
  var HIGHLIGHT = -0.3;
  function markStrokes(group, o, fontSize, random) {
    const width = Math.max(0.5, lengthToPx(o.width, fontSize));
    const pad = lengthToPx(o.padding, fontSize);
    const rough = o.roughness;
    const { ink, baseline } = group;
    const over = () => (0.03 + 0.08 * random()) * rough * fontSize;
    const tilt = () => rough * 0.04 * fontSize * signed(random);
    const along = (y, w, extra = 0, even = false) => {
      let x0 = ink.minX - pad * 0.4 - over() - extra;
      let x1 = ink.maxX + pad * 0.4 + over();
      if (group.rtl) [x0, x1] = [x1, x0];
      const dy = tilt();
      return handLine(x0, y - dy / 2, x1, y + dy / 2, w, rough, random, even);
    };
    const padded = {
      minX: ink.minX - pad,
      minY: ink.minY - pad,
      maxX: ink.maxX + pad,
      maxY: ink.maxY + pad
    };
    switch (o.mark) {
      case "underline":
        return [{
          path: along(baseline + UNDERLINE * fontSize, width),
          from: 0,
          to: 1
        }];
      case "double": {
        const y = baseline + UNDERLINE * fontSize;
        return [{
          path: along(y, width),
          from: 0,
          to: 0.48
        }, {
          path: along(y + DOUBLE_GAP * fontSize, width, -0.1 * fontSize),
          from: 0.52,
          to: 1
        }];
      }
      case "strike":
        return [{
          path: along(baseline + STRIKE * fontSize, width),
          from: 0,
          to: 1
        }];
      case "highlight": {
        const band = 0.5 * fontSize + 2 * lengthToPx(o.width, fontSize);
        return [{
          path: along(baseline + HIGHLIGHT * fontSize, band, 0, true),
          from: 0,
          to: 1
        }];
      }
      case "circle":
        return [{
          path: handEllipse(padded, width, rough, random),
          from: 0,
          to: 1
        }];
      case "box":
        return [{
          path: handBox(padded, width, rough, random, fontSize),
          from: 0,
          to: 1
        }];
      case "cross": {
        const j = () => rough * 0.05 * fontSize * signed(random);
        return [{
          path: handLine(padded.minX + j(), padded.minY + j(), padded.maxX + j(), padded.maxY + j(), width, rough, random),
          from: 0,
          to: 0.46
        }, {
          path: handLine(padded.maxX + j(), padded.minY + j(), padded.minX + j(), padded.maxY + j(), width, rough, random),
          from: 0.54,
          to: 1
        }];
      }
    }
  }
  function annotations(strokes, o, fontSize) {
    const groups = annotatedGroups(strokes, o, fontSize);
    const starts = annotationStarts(strokes, groups, o);
    return groups.map((g, k) => ({
      start: starts[k],
      duration: o.duration,
      strokes: markStrokes(g, o, fontSize, seededRandom(strokes[g.members[0]].seed, `annotate:${o.mark}:${k}`)),
      under: o.mark === "highlight"
    }));
  }
  function markProgress(mark, stroke, time) {
    if (time < mark.start) return 0;
    const local = mark.duration > 0 ? (time - mark.start) / mark.duration : 1;
    const span = stroke.to - stroke.from;
    const p = span > 0 ? (local - stroke.from) / span : local >= stroke.from ? 1 : 0;
    return 1 - (1 - Math.max(0, Math.min(1, p))) ** 2;
  }
  function paintMarks(ctx, marks, time, color, under) {
    for (const mark of marks) {
      if (mark.under !== under) continue;
      for (const s of mark.strokes) {
        const progress = markProgress(mark, s, time);
        if (progress <= 0) continue;
        paintStroke({
          ctx,
          stroke: {
            path: s.path,
            progress,
            state: progress >= 1 ? "done" : "drawing",
            nibs: []
          },
          style: color,
          lineCap: under ? "butt" : "round"
        });
      }
    }
  }
  var fmt$1 = (n) => (Math.round(n * 100) / 100).toString();
  var annotatePlugin = createPlugin({
    name: "annotate",
    label: "Annotate",
    description: "Underlines, circles, boxes, strikes or highlights the text, a word or a line \u2014 drawn by hand after the writing, or as it goes. timing + underlay + overlay + svg.",
    params: {
      mark: {
        type: "select",
        label: "Mark",
        default: "underline",
        options: [
          {
            value: "underline",
            label: "Underline"
          },
          {
            value: "double",
            label: "Double underline"
          },
          {
            value: "highlight",
            label: "Highlight"
          },
          {
            value: "strike",
            label: "Strike through"
          },
          {
            value: "circle",
            label: "Circle"
          },
          {
            value: "box",
            label: "Box"
          },
          {
            value: "cross",
            label: "Cross out"
          }
        ]
      },
      target: {
        type: "select",
        label: "Marks",
        default: "text",
        options: [
          {
            value: "text",
            label: "The text"
          },
          {
            value: "lines",
            label: "Each line"
          },
          {
            value: "words",
            label: "Each word"
          }
        ]
      },
      pick: {
        type: "number",
        label: "Which",
        description: "0 marks every one; 1 just the first, 2 the second\u2026",
        default: 0,
        min: 0,
        max: 40,
        step: 1
      },
      when: {
        type: "select",
        label: "When",
        default: "after",
        options: [{
          value: "after",
          label: "After the writing"
        }, {
          value: "each",
          label: "As each is written"
        }]
      },
      color: {
        type: "color",
        label: "Color",
        default: "#e5484d"
      },
      width: {
        type: "length",
        label: "Width",
        description: "The pen's width: in em, or px as '3px'.",
        default: 0.045,
        min: 0.01,
        max: 0.15,
        step: 5e-3
      },
      padding: {
        type: "length",
        label: "Padding",
        description: "How far off the ink: in em, or px as '10px'.",
        default: 0.12,
        min: 0,
        max: 0.6,
        step: 0.01
      },
      roughness: {
        type: "number",
        label: "Roughness",
        description: "How loosely the hand draws.",
        default: 0.5,
        min: 0,
        max: 1,
        step: 0.05
      },
      duration: {
        type: "number",
        label: "Duration",
        description: "Seconds each mark takes.",
        default: 0.5,
        min: 0.05,
        max: 3,
        step: 0.05
      },
      delay: {
        type: "number",
        label: "Delay",
        description: "Seconds before each mark.",
        default: 0.25,
        min: 0,
        max: 3,
        step: 0.05
      }
    },
    presets: {
      Highlighter: {
        mark: "highlight",
        target: "lines",
        color: "#ffd400"
      },
      "Circle a word": {
        mark: "circle",
        target: "words",
        pick: 1
      },
      "Words, as written": {
        mark: "underline",
        target: "words",
        when: "each",
        duration: 0.3,
        delay: 0.1
      },
      "Cross out": {
        mark: "cross",
        color: "#e5484d",
        roughness: 0.7
      }
    },
    setup: (options) => {
      let memo = null;
      const marksFor = (strokes, fontSize) => {
        const last = strokes[strokes.length - 1];
        const key = `${strokes.length}|${last?.start}|${last?.duration}|${strokes[0]?.start}`;
        if (memo && memo.path === strokes[0]?.path && memo.key === key && memo.fontSize === fontSize) return memo.marks;
        const marks = strokes.length > 0 ? annotations(strokes, options, fontSize) : [];
        memo = {
          path: strokes[0]?.path,
          key,
          fontSize,
          marks
        };
        return marks;
      };
      return {
        timing({ strokes, duration, fontSize }) {
          const groups = annotatedGroups(strokes, options, fontSize);
          if (groups.length === 0) return void 0;
          return annotateTiming(strokes, groups, duration, options);
        },
        bounds: ({ strokes, fontSize }) => {
          return unionBoxes(marksFor(strokes, fontSize).flatMap((m) => m.strokes.map((s) => s.path.bounds())));
        },
        underlay({ ctx, frame, fontSize }) {
          if (options.mark !== "highlight") return;
          ctx.globalAlpha = HIGHLIGHT_ALPHA;
          ctx.globalCompositeOperation = "multiply";
          paintMarks(ctx, marksFor(frame.strokes, fontSize), frame.time, options.color, true);
        },
        overlay({ ctx, frame, fontSize }) {
          if (options.mark === "highlight") return;
          paintMarks(ctx, marksFor(frame.strokes, fontSize), frame.time, options.color, false);
        },
        svg({ strokes, fontSize, mode, underlay, overlay, appear, seconds }) {
          const marks = marksFor(strokes, fontSize);
          const under = options.mark === "highlight";
          const out = [];
          for (const mark of marks) for (const s of mark.strokes) {
            const pts = s.path.points;
            if (pts.length < 2) continue;
            const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${fmt$1(p.x)} ${fmt$1(p.y)}`).join(" ");
            const w = pts.reduce((sum, p) => sum + p.width, 0) / pts.length;
            const start = mark.start + mark.duration * s.from;
            const length = mark.duration * (s.to - s.from);
            const line = `d="${d}" fill="none" stroke="${options.color}" stroke-width="${fmt$1(w)}" stroke-linecap="${under ? "butt" : "round"}" stroke-linejoin="round"`;
            if (mode === "once") out.push(`<path ${line} pathLength="1" stroke-dasharray="1 2" stroke-dashoffset="1" opacity="0"><set attributeName="opacity" to="1" begin="${fmt$1(seconds(start))}s" /><animate attributeName="stroke-dashoffset" values="1;0" begin="${fmt$1(seconds(start))}s" dur="${fmt$1(Math.max(0.01, seconds(start + length) - seconds(start)))}s" fill="freeze" /></path>`);
            else {
              const shown = appear(start);
              out.push(`<g${shown.attrs}><path ${line} />${shown.inner}</g>`);
            }
          }
          if (out.length === 0) return;
          if (under) underlay(`<g opacity="${HIGHLIGHT_ALPHA}" style="mix-blend-mode: multiply">${out.join("")}</g>`);
          else overlay(`<g>${out.join("")}</g>`);
        }
      };
    }
  });
  function parseColor(color) {
    const h = color.replace("#", "");
    if (h.length === 3) return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
      1
    ];
    if (h.length === 4) return [
      parseInt(h[0] + h[0], 16),
      parseInt(h[1] + h[1], 16),
      parseInt(h[2] + h[2], 16),
      parseInt(h[3] + h[3], 16) / 255
    ];
    if (h.length === 8) return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      parseInt(h.slice(6, 8), 16) / 255
    ];
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
      1
    ];
  }
  function lerpColor(a, b, t) {
    const r = Math.round(a[0] + (b[0] - a[0]) * t);
    const g = Math.round(a[1] + (b[1] - a[1]) * t);
    const bl = Math.round(a[2] + (b[2] - a[2]) * t);
    const al = a[3] + (b[3] - a[3]) * t;
    if (al >= 1) return `rgb(${r},${g},${bl})`;
    return `rgba(${r},${g},${bl},${al.toFixed(3)})`;
  }
  function strokeGradientAt(o, seed) {
    const { colors } = o;
    if (colors.length === 0) return (t) => `hsl(${(t * 360 + seed * 137.5) % 360}, ${o.saturation}%, ${o.lightness}%)`;
    if (colors.length === 1) return () => colors[0];
    const stops = colors.map(parseColor);
    return (progress) => {
      const scaled = ((progress + seed * 0.1) % 1 + 1) % 1 * (stops.length - 1);
      const i = Math.min(Math.floor(scaled), stops.length - 2);
      return lerpColor(stops[i], stops[i + 1], scaled - i);
    };
  }
  var strokeGradientPlugin = paintsDrawnOnly(createPlugin({
    name: "strokeGradient",
    label: "Stroke gradient",
    description: "Each stroke colored along its length: a rainbow, or a run through your colors. paint + svg.",
    params: {
      colors: {
        type: "colors",
        label: "Colors",
        description: "Hex colors to run through; none for a rainbow.",
        default: []
      },
      saturation: {
        type: "number",
        label: "Saturation",
        description: "The rainbow's saturation, %.",
        default: 80,
        min: 0,
        max: 100,
        step: 1
      },
      lightness: {
        type: "number",
        label: "Lightness",
        description: "The rainbow's lightness, %.",
        default: 55,
        min: 0,
        max: 100,
        step: 1
      }
    },
    setup: (options) => {
      const bySeed = /* @__PURE__ */ new Map();
      const colorAt = (seed) => {
        let at = bySeed.get(seed);
        if (!at) {
          if (bySeed.size > 4096) bySeed.clear();
          bySeed.set(seed, at = strokeGradientAt(options, seed));
        }
        return at;
      };
      return {
        paint: (p, next) => next({
          ...p,
          style: colorAt(p.stroke.seed)
        }),
        svg(svg) {
          for (const stroke of svg.strokes) svg.style(stroke, { color: colorAt(stroke.seed) });
        }
      };
    }
  }));
  function globalGradientGeometry(box, colors, angle) {
    const rad = angle * Math.PI / 180;
    const dx = Math.cos(rad);
    const dy = Math.sin(rad);
    const width = box.maxX - box.minX;
    const height = box.maxY - box.minY;
    const cx = box.minX + width / 2;
    const cy = box.minY + height / 2;
    const proj = Math.abs(dx * width / 2) + Math.abs(dy * height / 2);
    const stops = colors.length === 1 ? [[0, colors[0]], [1, colors[0]]] : colors.map((c, i) => [i / (colors.length - 1), c]);
    return {
      x1: cx - dx * proj,
      y1: cy - dy * proj,
      x2: cx + dx * proj,
      y2: cy + dy * proj,
      stops
    };
  }
  var globalGradientPlugin = paintsDrawnOnly(createPlugin({
    name: "globalGradient",
    label: "Text gradient",
    description: "One linear gradient across the whole text. paint + svg.",
    params: {
      colors: {
        type: "colors",
        label: "Colors",
        description: "The color stops, in order.",
        default: ["#ff0000", "#0000ff"]
      },
      angle: {
        type: "number",
        label: "Angle",
        description: "Direction in degrees: 0 left to right, 90 top to bottom.",
        default: 0,
        min: -360,
        max: 360,
        step: 1
      }
    },
    setup: ({ colors, angle }) => {
      let cached = null;
      return {
        paint(p, next) {
          if (colors.length === 0) return next(p);
          if (cached?.ctx !== p.ctx || cached.box !== p.textBox) {
            const g = globalGradientGeometry(p.textBox, colors, angle);
            const gradient = p.ctx.createLinearGradient(g.x1, g.y1, g.x2, g.y2);
            for (const [offset, color] of g.stops) gradient.addColorStop(offset, color);
            cached = {
              ctx: p.ctx,
              box: p.textBox,
              gradient
            };
          }
          next({
            ...p,
            style: cached.gradient
          });
        },
        svg(svg) {
          if (colors.length === 0) return;
          const g = globalGradientGeometry(svg.textBox, colors, angle);
          const id = svg.id("tk-gg");
          svg.defs(`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${fmt(g.x1)}" y1="${fmt(g.y1)}" x2="${fmt(g.x2)}" y2="${fmt(g.y2)}">` + g.stops.map(([o, c]) => `<stop offset="${Math.round(o * 1e4) / 1e4}" stop-color="${c}" />`).join("") + "</linearGradient>");
          for (const stroke of svg.strokes) svg.style(stroke, { color: `url(#${id})` });
        }
      };
    }
  }));
  function fmt(n) {
    return (Math.round(n * 100) / 100).toString();
  }
  function taperAt(o, t) {
    let m = 1;
    if (o.startLength > 0 && t < o.startLength) m = Math.min(m, t / o.startLength);
    if (o.endLength > 0 && t > 1 - o.endLength) m = Math.min(m, (1 - t) / o.endLength);
    return m;
  }
  var taperPlugin = createPlugin({
    name: "taper",
    label: "Taper",
    description: "Strokes thinning toward their ends. geometry.",
    params: {
      startLength: {
        type: "number",
        label: "Start",
        description: "Share of the stroke that thins toward its start.",
        default: 0.15,
        min: 0,
        max: 1,
        step: 0.01
      },
      endLength: {
        type: "number",
        label: "End",
        description: "Share of the stroke that thins toward its end.",
        default: 0.15,
        min: 0,
        max: 1,
        step: 0.01
      }
    },
    setup: (options) => ({ geometry(path) {
      if (path.points.length === 1) {
        const m = taperAt(options, 0.5);
        return path.map((p) => ({
          ...p,
          width: p.width * m
        }));
      }
      return path.map((p) => ({
        ...p,
        width: p.width * taperAt(options, p.t)
      }));
    } })
  });
  var COMPATIBLE_BUNDLE_VERSIONS = /* @__PURE__ */ new Set([0, 1]);
  var bundles = /* @__PURE__ */ new Map();
  var warnedBundles = /* @__PURE__ */ new Set();
  function checkBundleVersion(bundle2) {
    if (warnedBundles.has(bundle2)) return;
    if (bundle2.version == null || !COMPATIBLE_BUNDLE_VERSIONS.has(bundle2.version)) {
      warnedBundles.add(bundle2);
      console.warn(`[tegaki] Bundle "${bundle2.family}" has version ${bundle2.version ?? "undefined"}, but this engine supports versions [${[...COMPATIBLE_BUNDLE_VERSIONS].join(", ")}]. The bundle may not render correctly. Regenerate it with a compatible version of tegaki-generator.`);
    }
  }
  function registerBundle(bundle2) {
    checkBundleVersion(bundle2);
    bundles.set(bundle2.family, bundle2);
    if (bundle2.fullFamily && bundle2.fullFamily !== bundle2.family) bundles.set(bundle2.fullFamily, bundle2);
  }
  function getBundle(family) {
    return bundles.get(family);
  }
  function resolveBundle(font) {
    if (typeof font === "string") {
      const bundle2 = getBundle(font);
      if (!bundle2) throw new Error(`TegakiEngine: no bundle registered for "${font}". Call TegakiEngine.registerBundle() first.`);
      return bundle2;
    }
    if (font) checkBundleVersion(font);
    return font;
  }
  var fontFaces = /* @__PURE__ */ new Map();
  async function ensureFontFace(bundle2) {
    await ensureFont(bundle2.family, bundle2.fontUrl, bundle2.features, bundle2.extraFontUrls, bundle2.extraFontRanges, bundle2.weight);
  }
  function ensureFont(family, url, features, extraFontUrls, extraFontRanges, weight = 400) {
    if (typeof document === "undefined") return Promise.resolve();
    const faces = [{
      url,
      unicodeRange: void 0
    }, ...(extraFontUrls ?? []).map((u, i) => ({
      url: u,
      unicodeRange: extraFontRanges?.[i]
    }))].filter((f) => f.unicodeRange !== "");
    const featureSettings = toCssFeatureSettings(features ?? []);
    const fontWeight = String(weight);
    const same = (cached, unicodeRange) => cached?.settings === featureSettings && cached.unicodeRange === unicodeRange && cached.weight === fontWeight;
    if (faces.every((f) => same(fontFaces.get(f.url), f.unicodeRange) && fontFaces.get(f.url)?.face)) return null;
    const pending = faces.map(({ url: u, unicodeRange }) => {
      const cached = fontFaces.get(u);
      if (same(cached, unicodeRange)) return cached.pending;
      const entry = {
        settings: featureSettings,
        unicodeRange,
        weight: fontWeight,
        pending: Promise.resolve(),
        face: null,
        replaces: cached ? cached.face ?? cached.replaces : null
      };
      entry.pending = new FontFace(family, `url(${u})`, {
        featureSettings,
        weight: fontWeight,
        ...unicodeRange ? { unicodeRange } : {}
      }).load().then((loaded) => {
        if (fontFaces.get(u) !== entry) return;
        document.fonts.add(loaded);
        if (entry.replaces) document.fonts.delete(entry.replaces);
        entry.face = loaded;
      });
      fontFaces.set(u, entry);
      return entry.pending;
    });
    return Promise.all(pending).then(() => {
    });
  }
  var FONT_MIME = {
    ttf: "font/ttf",
    otf: "font/otf",
    woff: "font/woff",
    woff2: "font/woff2"
  };
  async function fontDataUri(url) {
    if (url.startsWith("data:")) return url;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch font ${url}: ${res.status}`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    const ext = /\.(\w+)(?:[?#]|$)/.exec(url)?.[1]?.toLowerCase() ?? "";
    const header = res.headers.get("content-type");
    const mime = FONT_MIME[ext] ?? (header?.startsWith("font/") ? header : "font/ttf");
    let binary = "";
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return `data:${mime};base64,${btoa(binary)}`;
  }
  var cache = /* @__PURE__ */ new WeakMap();
  function glyphInkBounds(glyph) {
    let bounds = cache.get(glyph);
    if (bounds !== void 0) return bounds;
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let reach = 0;
    const add = (x, y, halfWidth) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (halfWidth > reach) reach = halfWidth;
    };
    for (const stroke of glyph.s) {
      for (const p of stroke.p) add(p[0], p[1], Math.max(p[2] ?? 0, 0.5) / 2);
      for (const n of stroke.n ?? []) {
        const p = stroke.p[n[0]];
        if (p) add(p[0] + n[1], p[1] + n[2], Math.max(n[3], n[4]) / 2);
      }
    }
    bounds = Number.isFinite(minX) ? {
      minX,
      minY,
      maxX,
      maxY,
      reach
    } : null;
    cache.set(glyph, bounds);
    return bounds;
  }
  var NO_OVERFLOW = {
    left: 0,
    top: 0,
    right: 0,
    bottom: 0
  };
  function inkOverflow(ink, width, height) {
    if (!(ink.minX <= ink.maxX)) return NO_OVERFLOW;
    return {
      left: Math.ceil(Math.max(0, -ink.minX)),
      top: Math.ceil(Math.max(0, -ink.minY)),
      right: Math.ceil(Math.max(0, ink.maxX - width)),
      bottom: Math.ceil(Math.max(0, ink.maxY - height))
    };
  }
  var PAD_V_CSS = "max(0.2em, 0.9em - 0.5lh)";
  var SENTINEL_TRANSITION = "font-size 0.001s, line-height 0.001s, color 0.001s, letter-spacing 0.001s, font-weight 0.001s";
  function canvasBoxStyle(overflow = NO_OVERFLOW) {
    const { left, top, right, bottom } = overflow;
    const plus = (px) => px ? ` + ${px}px` : "";
    const minus = (px) => px ? ` - ${px}px` : "";
    return {
      top: `calc(-1 * ${PAD_V_CSS}${minus(top)})`,
      right: right ? `calc(-0.2em${minus(right)})` : "-0.2em",
      bottom: `calc(-1 * ${PAD_V_CSS}${minus(bottom)})`,
      left: left ? `calc(-0.2em${minus(left)})` : "-0.2em",
      width: `calc(100% + 0.4em${plus(left + right)})`,
      height: `calc(100% + 2 * ${PAD_V_CSS}${plus(top + bottom)})`
    };
  }
  function buildRootProps(options) {
    const text = options.text ?? "";
    const font = resolveBundle(options.font);
    const fontFamily = font ? cssFontFamily(font, options.fallbackFont) : void 0;
    const duration = text && font ? computeTimeline(text, font, options.timing).totalDuration : 0;
    const timeObj = typeof options.time === "object" ? options.time : null;
    const rawTime = typeof options.time === "number" ? options.time : timeObj?.mode === "controlled" ? timeObj.unit === "progress" ? timeObj.value * duration : timeObj.value : timeObj?.mode === "uncontrolled" ? timeObj.initialTime ?? 0 : 0;
    const easing = timeObj?.mode === "uncontrolled" ? timeObj.easing : void 0;
    const time = easing && duration > 0 ? easing(rawTime / duration) * duration : rawTime;
    const progress = duration > 0 ? time / duration : 0;
    return {
      "data-tegaki": "root",
      dir: options?.direction ?? "auto",
      style: {
        position: "relative",
        maxWidth: "100%",
        width: "auto",
        height: "auto",
        fontFamily,
        fontSynthesisWeight: "none",
        direction: options.direction ?? void 0,
        [CSS_DURATION]: duration,
        [CSS_TIME]: time,
        [CSS_PROGRESS]: progress
      }
    };
  }
  function buildChildren(options, h) {
    const text = options.text ?? "";
    const isCss = options.time === "css" || typeof options.time === "object" && options.time?.mode === "css";
    const showOverlay = options.showOverlay;
    return h("span", { style: {
      display: "block",
      position: "relative"
    } }, h("span", {
      "data-tegaki": "sentinel",
      "aria-hidden": "true",
      style: {
        position: "absolute",
        width: 0,
        overflow: "hidden",
        pointerEvents: "none",
        fontSize: "inherit",
        lineHeight: "inherit",
        letterSpacing: "inherit",
        visibility: "hidden",
        transition: isCss ? `${SENTINEL_TRANSITION}, ${CSS_PROGRESS} 0.001s` : SENTINEL_TRANSITION
      }
    }), h("canvas", {
      "data-tegaki": "canvas",
      "aria-hidden": "true",
      style: {
        position: "absolute",
        ...canvasBoxStyle(),
        pointerEvents: "none",
        overflow: "visible"
      }
    }, h("span", {
      "data-tegaki": "canvas-fallback",
      style: {
        display: "inline-block",
        padding: `${PAD_V_CSS} 0.2em`
      }
    }, text)), h("span", {
      "data-tegaki": "overlay",
      style: {
        display: "block",
        userSelect: "auto",
        whiteSpace: "pre-wrap",
        overflowWrap: "break-word",
        paddingInlineEnd: 1,
        textRendering: "geometricPrecision",
        color: showOverlay ? "rgba(255, 0, 0, 0.4)" : "transparent"
      }
    }, text));
  }
  function domCreateElement(tag, props, ...children) {
    const el2 = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) if (key === "style" && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) if (v !== void 0 && v !== null) {
        if (k.startsWith("--")) el2.style.setProperty(k, String(v));
        else el2.style[k] = typeof v === "number" && k !== "opacity" && k !== "zIndex" ? `${v}px` : v;
      }
    } else if (key === "aria-hidden") el2.setAttribute("aria-hidden", String(value));
    else if (key.startsWith("data-")) el2.setAttribute(key, String(value));
    for (const child of children) if (typeof child === "string") el2.appendChild(document.createTextNode(child));
    else el2.appendChild(child);
    return el2;
  }

  // node_modules/tegaki/dist/core-Bh1a9AZq.mjs
  function pressurePlugin(strength) {
    const s = Math.max(0, Math.min(Number.isFinite(strength) ? strength : 1, 1));
    return {
      name: "pressure",
      geometry(path, g) {
        const min = 0.5 * g.place.scale;
        if (path.points.length === 1) return path.map((p) => ({
          ...p,
          width: Math.max(p.width, min)
        }));
        const pts = g.stroke.stroke.p;
        let sum = 0;
        for (const q of pts) sum += q[2];
        const mean = Math.max(sum / pts.length, 0.5) * g.place.scale;
        if (s === 0) return path.map((p) => ({
          ...p,
          width: mean
        }));
        return path.map((p) => ({
          ...p,
          width: Math.max(mean + (p.width - mean) * s, min)
        }));
      }
    };
  }
  function resolvePressure(pressure2) {
    return pressure2 === void 0 || !Number.isFinite(pressure2) ? 1 : Math.max(0, Math.min(pressure2, 1));
  }
  var PATH_TOKEN = /[MmLlHhVvQqCcZz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g;
  function flattenPath(d, step) {
    const tokens = d.match(PATH_TOKEN) ?? [];
    const contours = [];
    let pts = [];
    let cx = 0;
    let cy = 0;
    let sx = 0;
    let sy = 0;
    const pieces = (len, fallback) => Number.isFinite(step) && step > 0 ? Math.max(1, Math.ceil(len / step)) : fallback;
    const close = () => {
      const n = pts.length;
      if (n >= 4 && pts[n - 2] === pts[0] && pts[n - 1] === pts[1]) pts.length = n - 2;
      if (pts.length >= 6) contours.push(pts);
      pts = [];
    };
    const lineTo = (x, y) => {
      const n = pieces(Math.hypot(x - cx, y - cy), 1);
      for (let i2 = 1; i2 <= n; i2++) pts.push(cx + (x - cx) * i2 / n, cy + (y - cy) * i2 / n);
      cx = x;
      cy = y;
    };
    let cmd = "";
    let i = 0;
    const num = () => Number(tokens[i++]);
    while (i < tokens.length) {
      if (/[a-z]/i.test(tokens[i])) cmd = tokens[i++];
      const rel = cmd === cmd.toLowerCase();
      const ox = rel ? cx : 0;
      const oy = rel ? cy : 0;
      switch (cmd.toUpperCase()) {
        case "M":
          close();
          cx = sx = ox + num();
          cy = sy = oy + num();
          pts.push(cx, cy);
          cmd = rel ? "l" : "L";
          break;
        case "L":
          lineTo(ox + num(), oy + num());
          break;
        case "H":
          lineTo(ox + num(), cy);
          break;
        case "V":
          lineTo(cx, oy + num());
          break;
        case "Q": {
          const x1 = ox + num();
          const y1 = oy + num();
          const x = ox + num();
          const y = oy + num();
          const n = pieces(Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x - x1, y - y1), 8);
          for (let k = 1; k <= n; k++) {
            const t = k / n;
            const u = 1 - t;
            pts.push(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
          }
          cx = x;
          cy = y;
          break;
        }
        case "C": {
          const x1 = ox + num();
          const y1 = oy + num();
          const x2 = ox + num();
          const y2 = oy + num();
          const x = ox + num();
          const y = oy + num();
          const n = pieces(Math.hypot(x1 - cx, y1 - cy) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x - x2, y - y2), 8);
          for (let k = 1; k <= n; k++) {
            const t = k / n;
            const u = 1 - t;
            const a = u * u * u;
            const b = 3 * u * u * t;
            const c = 3 * u * t * t;
            const e = t * t * t;
            pts.push(a * cx + b * x1 + c * x2 + e * x, a * cy + b * y1 + c * y2 + e * y);
          }
          cx = x;
          cy = y;
          break;
        }
        case "Z":
          close();
          cx = sx;
          cy = sy;
          break;
        default:
          i++;
      }
    }
    close();
    return contours;
  }
  function bundleWeight(bundle2) {
    return bundle2.weight ?? 400;
  }
  function bundleWeights(bundle2) {
    return [bundleWeight(bundle2), ...(bundle2.faces ?? []).map((f) => f.weight)];
  }
  function matchFontWeight(available, desired) {
    if (available.length === 0) return desired;
    const sorted = [...new Set(available)].sort((a, b) => a - b);
    const lighter = (limit) => sorted.filter((w) => w <= limit).at(-1);
    const heavier = (limit) => sorted.find((w) => w >= limit);
    if (desired >= 400 && desired <= 500) return sorted.find((w) => w >= desired && w <= 500) ?? lighter(desired) ?? heavier(desired);
    if (desired < 400) return lighter(desired) ?? heavier(desired);
    return heavier(desired) ?? lighter(desired);
  }
  function parseFontWeight(value) {
    if (value === "bold" || value === "bolder") return 700;
    if (value === "lighter") return 100;
    const n = Number.parseFloat(value ?? "");
    return Number.isFinite(n) ? n : 400;
  }
  var faceBundles = /* @__PURE__ */ new WeakMap();
  function bundleForWeight(bundle2, weight) {
    if (!bundle2.faces?.length) return bundle2;
    const matched = matchFontWeight(bundleWeights(bundle2), weight);
    if (matched === bundleWeight(bundle2)) return bundle2;
    const face = bundle2.faces.find((f) => f.weight === matched);
    let byWeight = faceBundles.get(bundle2);
    if (!byWeight) faceBundles.set(bundle2, byWeight = /* @__PURE__ */ new Map());
    let view = byWeight.get(matched);
    if (!view) {
      const { faces: _faces, ...shared } = bundle2;
      view = {
        ...shared,
        weight: face.weight,
        fontUrl: face.fontUrl,
        extraFontUrls: face.extraFontUrls,
        extraFontRanges: face.extraFontRanges,
        fullFontUrl: face.fullFontUrl,
        glyphData: face.glyphData,
        glyphDataById: face.glyphDataById
      };
      byWeight.set(matched, view);
    }
    return view;
  }
  function inEms(length, fontSize) {
    return fontSize > 0 ? lengthToPx(length, fontSize) / fontSize : 0;
  }
  function inPx(field, place) {
    return (p) => {
      const moved = field({
        x: (p.x - place.x) / place.scale,
        y: (p.y - place.y) / place.scale - place.ascender
      });
      return {
        ...p,
        x: place.x + moved.x * place.scale,
        y: place.y + (moved.y + place.ascender) * place.scale
      };
    };
  }
  var WAVES = 3;
  function boilField(seed, step, o, em) {
    const random = seededRandom(seed, `boil:${step}`);
    const frequency = 1.5 + o.detail * 8;
    const waves = () => Array.from({ length: WAVES }, (_, i) => {
      const angle = random() * Math.PI * 2;
      const f = frequency * (0.6 + random() * 0.8) * (1 + i * 0.5);
      return {
        fx: Math.cos(angle) * f,
        fy: Math.sin(angle) * f,
        phase: random() * Math.PI * 2,
        weight: 1 / (1 + i)
      };
    });
    const wx = waves();
    const wy = waves();
    const norm = 1 / wx.reduce((sum2, w) => sum2 + w.weight, 0);
    const reach = o.amount * em * norm;
    const sum = (ws, u, v) => ws.reduce((acc, w) => acc + w.weight * Math.sin(w.fx * u + w.fy * v + w.phase), 0);
    return ({ x, y }) => {
      const u = x / em;
      const v = y / em;
      return {
        x: x + reach * sum(wx, u, v),
        y: y + reach * sum(wy, u, v)
      };
    };
  }
  function boilWidth(seed, strokeKey, step, width) {
    const random = seededRandom(seed, `boil-width:${strokeKey}:${step}`);
    const base = random() * 2 - 1;
    const phase = random() * Math.PI * 2;
    return (t) => Math.max(0.05, 1 + width * (0.6 * base + 0.4 * Math.sin(Math.PI * 2 * t + phase)));
  }
  var boilPlugin = createPlugin({
    name: "boil",
    label: "Boil",
    description: "The lines redrawn a few ways in turn, like hand-drawn animation or stop motion. steps + geometry + outline.",
    params: {
      drawings: {
        type: "number",
        label: "Drawings",
        description: "How many drawings the cycle has.",
        default: 3,
        min: 2,
        max: 8,
        step: 1
      },
      fps: {
        type: "number",
        label: "Speed",
        description: "Drawings a second.",
        default: 12,
        min: 2,
        max: 24,
        step: 1
      },
      amount: {
        type: "length",
        label: "Amount",
        description: "How far the line wanders: in em, or px as '1px'.",
        default: 0.012,
        min: 0,
        max: 0.05,
        step: 1e-3
      },
      detail: {
        type: "number",
        label: "Detail",
        description: "Slow bends (0) to fine jitter (1).",
        default: 0.3,
        min: 0,
        max: 1,
        step: 0.05
      },
      width: {
        type: "number",
        label: "Width",
        description: "Ink width wander, as a share of the stroke's.",
        default: 0.08,
        min: 0,
        max: 0.4,
        step: 0.01
      },
      idle: {
        type: "boolean",
        label: "Keep boiling",
        description: "Go on after the text is written or paused \u2014 in uncontrolled and CSS time; controlled time boils as its time moves.",
        default: false
      }
    },
    presets: {
      Cartoon: {
        drawings: 3,
        fps: 8,
        amount: 0.02,
        detail: 0.15,
        idle: true
      },
      Nervous: {
        drawings: 4,
        fps: 16,
        amount: 8e-3,
        detail: 0.8
      },
      Sketchy: {
        amount: 0.025,
        detail: 0.5,
        width: 0.2,
        idle: true
      }
    },
    setup: (options) => {
      const drawings = Math.round(options.drawings);
      const fields = /* @__PURE__ */ new Map();
      const fieldFor = (seed, step, em, fontSize) => {
        const key = `${seed}|${step}|${em}|${fontSize}`;
        let field = fields.get(key);
        if (!field) {
          if (fields.size > 4096) fields.clear();
          fields.set(key, field = boilField(seed, step, {
            amount: inEms(options.amount, fontSize),
            detail: options.detail
          }, em));
        }
        return field;
      };
      return {
        steps: {
          count: drawings,
          fps: options.fps,
          idle: options.idle
        },
        geometry(path, g) {
          const move = inPx(fieldFor(g.seed, g.step, g.fontSize / g.place.scale, g.fontSize), g.place);
          const width = boilWidth(g.seed, String(g.stroke.strokeIndex), g.step, options.width);
          return path.map((p) => ({
            ...move(p),
            width: p.width * width(p.t)
          }));
        },
        outline(contour, o) {
          return contour.map(inPx(fieldFor(o.seed, o.step, o.fontSize / o.place.scale, o.fontSize), o.place));
        }
      };
    }
  });
  var glowPlugin = paintsDrawnOnly(createPlugin({
    name: "glow",
    label: "Glow",
    description: "A soft light around the ink. paint, or ink with clip-to-text; svg.",
    params: {
      radius: {
        type: "length",
        label: "Radius",
        description: "How far the light spreads: in em (a share of the font size), or px as '8px'.",
        default: 0.1,
        min: 0,
        max: 1,
        step: 0.01
      },
      color: {
        type: "color",
        label: "Color",
        description: "The light's color. Unset, the text's.",
        default: ""
      },
      offsetX: {
        type: "length",
        label: "Offset X",
        description: "Moves the light right, in em or px.",
        default: 0,
        min: -1,
        max: 1,
        step: 0.01
      },
      offsetY: {
        type: "length",
        label: "Offset Y",
        description: "Moves the light down, in em or px.",
        default: 0,
        min: -1,
        max: 1,
        step: 0.01
      }
    },
    setup: ({ radius, color, offsetX, offsetY }) => {
      const pass = (textColor, fontSize) => ({
        color: color || textColor,
        blur: lengthToPx(radius, fontSize),
        dx: lengthToPx(offsetX, fontSize),
        dy: lengthToPx(offsetY, fontSize)
      });
      const reach = (fontSize) => {
        const g = pass("", fontSize);
        return g.blur + Math.max(Math.abs(g.dx), Math.abs(g.dy));
      };
      const strokeGlow = strokeGlowPainter();
      const inkGlow = inkGlowPainter();
      return {
        bounds: ({ strokes, fontSize }) => expandBox(unionBoxes(strokes.map(strokeInkBounds)), reach(fontSize)),
        paint(s, next) {
          if (!s.clipped && s.stroke.state !== "pending") {
            const g = pass(s.color, s.fontSize);
            if (g.blur > 0) strokeGlow(s, g);
          }
          next(s);
        },
        ink(ink) {
          if (!ink.clipped) return;
          const g = pass(ink.color, ink.fontSize);
          if (g.blur > 0) inkGlow(ink, g);
        },
        svg(svg) {
          const g = pass(svg.color, svg.fontSize);
          if (g.blur <= 0) return;
          const id = svg.id("tk-glow");
          svg.defs(`<filter id="${id}" filterUnits="userSpaceOnUse" ${svg.region}><feFlood flood-color="${g.color}" /><feComposite in2="SourceAlpha" operator="in" result="tint" /><feDropShadow in="tint" dx="${fmt2(g.dx)}" dy="${fmt2(g.dy)}" stdDeviation="${fmt2(g.blur / 2)}" flood-color="${g.color}" result="glow" /><feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge></filter>`);
          svg.ink(`filter="url(#${id})"`);
        }
      };
    }
  }));
  function fmt2(n) {
    return (Math.round(n * 100) / 100).toString();
  }
  function strokeGlowPainter() {
    const copies = /* @__PURE__ */ new WeakMap();
    const copyOf = (s) => {
      const { stroke } = s;
      let copy = copies.get(stroke.path);
      if (copy) return copy;
      if (stroke.path.points.length === 1) copy = {
        path: stroke.path,
        nibs: stroke.nibs
      };
      else {
        let sum = 0;
        for (const q of stroke.stroke.p) sum += q[2];
        const width = Math.max(sum / stroke.stroke.p.length, 0.5) * stroke.place.scale;
        const nibs = stroke.nibs.map((nib) => {
          const f = stroke.path.pointAt(nib.t).width / width;
          return {
            ...nib,
            rx: nib.rx * f,
            ry: nib.ry * f
          };
        });
        copy = {
          path: stroke.path.map((p) => ({
            ...p,
            width
          })),
          nibs
        };
      }
      copies.set(stroke.path, copy);
      return copy;
    };
    return (s, g) => {
      const stroke = {
        ...s.stroke,
        ...copyOf(s)
      };
      s.ctx.save();
      s.ctx.shadowBlur = g.blur;
      s.ctx.shadowColor = g.color;
      s.ctx.shadowOffsetX = g.dx;
      s.ctx.shadowOffsetY = g.dy;
      paintStroke({
        ctx: s.ctx,
        stroke,
        style: g.color,
        lineCap: s.lineCap
      });
      s.ctx.restore();
    };
  }
  var OFFSTAGE = 1e5;
  function inkGlowPainter() {
    let source = null;
    let tint = null;
    let blur = null;
    const fit = (c, w, h) => {
      if (c.width < w || c.height < h) {
        c.width = Math.max(c.width, w);
        c.height = Math.max(c.height, h);
      }
    };
    return ({ ctx, bounds }, g) => {
      const ink = ctx.canvas;
      if (!bounds) return;
      const reach = 1.5 * g.blur + Math.max(Math.abs(g.dx), Math.abs(g.dy));
      const m = ctx.getTransform();
      const x0 = Math.max(0, Math.floor(m.a * bounds.minX + m.e - reach));
      const y0 = Math.max(0, Math.floor(m.d * bounds.minY + m.f - reach));
      const x1 = Math.min(ink.width, Math.ceil(m.a * bounds.maxX + m.e + reach));
      const y1 = Math.min(ink.height, Math.ceil(m.d * bounds.maxY + m.f + reach));
      const w = x1 - x0;
      const h = y1 - y0;
      if (w <= 0 || h <= 0) return;
      if (!source) source = document.createElement("canvas");
      if (!tint) tint = document.createElement("canvas");
      if (!blur) blur = document.createElement("canvas");
      fit(source, w, h);
      const sctx = source.getContext("2d");
      sctx.globalCompositeOperation = "copy";
      sctx.drawImage(ink, x0, y0, w, h, 0, 0, w, h);
      const k = Math.max(1, Math.min(4, Math.floor(g.blur / 3)));
      const sw = Math.ceil(w / k);
      const sh = Math.ceil(h / k);
      fit(tint, sw, sh);
      fit(blur, sw, sh);
      const tctx = tint.getContext("2d");
      const bctx = blur.getContext("2d");
      tctx.globalCompositeOperation = "copy";
      tctx.imageSmoothingEnabled = true;
      tctx.drawImage(source, 0, 0, w, h, 0, 0, sw, sh);
      tctx.globalCompositeOperation = "source-in";
      tctx.fillStyle = g.color;
      tctx.fillRect(0, 0, sw, sh);
      bctx.clearRect(0, 0, sw, sh);
      bctx.shadowBlur = g.blur / k;
      bctx.shadowColor = g.color;
      bctx.shadowOffsetX = g.dx / k + OFFSTAGE;
      bctx.shadowOffsetY = g.dy / k;
      bctx.drawImage(tint, 0, 0, sw, sh, -1e5, 0, sw, sh);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-over";
      ctx.drawImage(blur, 0, 0, sw, sh, x0, y0, sw * k, sh * k);
    };
  }
  var PIVOT = {
    x: 0.25,
    y: -0.3
  };
  function variationField(seed, o, em) {
    const random = seededRandom(seed, "variation");
    const signed2 = () => random() * 2 - 1;
    const a = o.amount;
    const scale = 1 + a * o.size * signed2();
    const shear = Math.tan(a * o.slant * signed2() * Math.PI / 180);
    const turn = a * o.rotation * signed2() * Math.PI / 180;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const shiftX = a * o.drift * signed2() * em;
    const shiftY = a * o.drift * signed2() * em;
    const bend = a * o.warp * em;
    const wave = () => ({
      fx: (1 + random()) * signed2(),
      fy: (1 + random()) * signed2(),
      phase: random() * Math.PI * 2
    });
    const wx = wave();
    const wy = wave();
    const px = PIVOT.x * em;
    const py = PIVOT.y * em;
    return ({ x, y }) => {
      const u = x / em;
      const v = y / em;
      const bx = bend * Math.sin(wx.fx * u + wx.fy * v + wx.phase);
      const by = bend * Math.sin(wy.fx * u + wy.fy * v + wy.phase);
      const dx = (x - px) * scale - (y - py) * scale * shear;
      const dy = (y - py) * scale;
      return {
        x: px + dx * cos - dy * sin + shiftX + bx,
        y: py + dx * sin + dy * cos + shiftY + by
      };
    };
  }
  function variationWidth(seed, strokeKey, o) {
    const random = seededRandom(seed, `variation-width:${strokeKey}`);
    const overall = random() * 2 - 1;
    const swell = random() * 2 - 1;
    const w = o.amount * o.width;
    return (t) => Math.max(0.05, 1 + w * (0.7 * overall + 0.5 * swell * Math.sin(Math.PI * t)));
  }
  var variationPlugin = createPlugin({
    name: "variation",
    label: "Variation",
    description: "Every glyph a little different \u2014 size, lean, turn, place, a bend and the ink width \u2014 from its seed. geometry + outline.",
    params: {
      amount: {
        type: "number",
        label: "Amount",
        description: "Scales everything below.",
        default: 1,
        min: 0,
        max: 2,
        step: 0.05
      },
      size: {
        type: "number",
        label: "Size",
        description: "Growth or shrink, as a share of the glyph's size.",
        default: 0.05,
        min: 0,
        max: 0.2,
        step: 0.01
      },
      slant: {
        type: "number",
        label: "Slant",
        description: "Lean, in degrees either way.",
        default: 4,
        min: 0,
        max: 15,
        step: 0.5
      },
      rotation: {
        type: "number",
        label: "Rotation",
        description: "Turn, in degrees either way.",
        default: 2,
        min: 0,
        max: 10,
        step: 0.5
      },
      drift: {
        type: "length",
        label: "Drift",
        description: "Shift off its place: in em, or px as '2px'.",
        default: 0.02,
        min: 0,
        max: 0.1,
        step: 5e-3
      },
      warp: {
        type: "length",
        label: "Warp",
        description: "A slow bend through the glyph: in em, or px as '1.5px'.",
        default: 0.015,
        min: 0,
        max: 0.08,
        step: 5e-3
      },
      width: {
        type: "number",
        label: "Width",
        description: "Ink width, as a share of the stroke's.",
        default: 0.12,
        min: 0,
        max: 0.5,
        step: 0.01
      }
    },
    presets: {
      Subtle: { amount: 0.5 },
      Loose: { amount: 1.6 },
      Signature: {
        slant: 8,
        warp: 0.03,
        size: 0.08,
        rotation: 3
      }
    },
    setup: (options) => {
      const atSize = (fontSize) => ({
        ...options,
        drift: inEms(options.drift, fontSize),
        warp: inEms(options.warp, fontSize)
      });
      const fields = /* @__PURE__ */ new Map();
      const fieldFor = (seed, em, fontSize) => {
        const key = `${seed}|${em}|${fontSize}`;
        let field = fields.get(key);
        if (!field) {
          if (fields.size > 4096) fields.clear();
          fields.set(key, field = variationField(seed, atSize(fontSize), em));
        }
        return field;
      };
      return {
        geometry(path, g) {
          const move = inPx(fieldFor(g.seed, g.fontSize / g.place.scale, g.fontSize), g.place);
          const width = variationWidth(g.seed, String(g.stroke.strokeIndex), atSize(g.fontSize));
          return path.map((p) => ({
            ...move(p),
            width: p.width * width(p.t)
          }));
        },
        outline(contour, o) {
          const move = inPx(fieldFor(o.seed, o.fontSize / o.place.scale, o.fontSize), o.place);
          return contour.map(move);
        }
      };
    }
  });
  function drawFallbackGlyph(ctx, text, x, baseline, fontSize, fontFamily, color, direction = "ltr", fontWeight = 400) {
    ctx.save();
    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    ctx.direction = direction;
    ctx.fillStyle = color;
    ctx.fillText(text, x, baseline);
    ctx.restore();
  }
  var WHITESPACE_RE2 = /\s/u;
  function fallbackRuns(entries, characters, lineOf) {
    const runOf = new Int32Array(entries.length).fill(-1);
    const runs = [];
    let run = null;
    let runLine = -1;
    let lastGrapheme = -1;
    for (let ei = 0; ei < entries.length; ei++) {
      const entry = entries[ei];
      const line = lineOf(entry.graphemeIndex);
      if (entry.hasGlyph || entry.char === "\n" || WHITESPACE_RE2.test(entry.char) || line < 0) {
        run = null;
        continue;
      }
      if (run && line === runLine && entry.graphemeIndex === lastGrapheme) {
        run.entries.push(ei);
        runOf[ei] = runs.length - 1;
        continue;
      }
      const direction = strongDirection(entry.char.codePointAt(0));
      const switches = direction && run?.direction && direction !== run.direction;
      if (!run || line !== runLine || entry.graphemeIndex <= lastGrapheme || switches) {
        run = {
          entries: [],
          text: "",
          direction: null
        };
        runs.push(run);
        runLine = line;
      } else run.text += characters.slice(lastGrapheme + 1, entry.graphemeIndex).join("");
      run.entries.push(ei);
      run.text += characters[entry.graphemeIndex] ?? entry.char;
      run.direction ??= direction;
      runOf[ei] = runs.length - 1;
      lastGrapheme = entry.graphemeIndex;
    }
    return {
      runOf,
      runs
    };
  }
  var factory = null;
  var shaperCache = /* @__PURE__ */ new Map();
  var settledShapers = /* @__PURE__ */ new Map();
  function shaperKey(bundle2) {
    return JSON.stringify([
      bundle2.fontUrl,
      bundle2.extraFontUrls ?? [],
      bundle2.features ?? []
    ]);
  }
  function registerShaper(f) {
    factory = f;
    shaperCache.clear();
    settledShapers.clear();
  }
  function getShaperForBundle(bundle2) {
    if (!factory) return null;
    const key = shaperKey(bundle2);
    let entry = shaperCache.get(key);
    if (!entry) {
      const result = factory(bundle2);
      if (!result) return null;
      shaperCache.set(key, result);
      result.then((shaper) => settledShapers.set(key, shaper), () => settledShapers.set(key, null));
      entry = result;
    }
    return entry;
  }
  function settledShaperForBundle(bundle2) {
    return settledShapers.get(shaperKey(bundle2));
  }
  function parsePercentage(s) {
    const trimmed = s.trim();
    if (!trimmed.endsWith("%")) return null;
    const num = Number(trimmed.slice(0, -1));
    return Number.isFinite(num) ? num / 100 : null;
  }
  function entryOrigin(entry, layout, lineIdx, fontSize, lineHeight, halfLeading) {
    const y = lineIdx * lineHeight;
    const lineLeftEm = layout.lineLefts?.[lineIdx];
    return {
      x: entry.xOffsetEm !== void 0 && lineLeftEm !== void 0 ? (lineLeftEm + entry.xOffsetEm) * fontSize : (layout.charOffsets[entry.graphemeIndex] ?? 0) * fontSize,
      y,
      glyphY: y + halfLeading + (entry.yOffsetEm ?? 0) * fontSize
    };
  }
  function fmtPx(n) {
    return (Math.round(n * 100) / 100).toString();
  }
  function parseLetterSpacing(value) {
    if (!value || value === "normal") return 0;
    const n = Number.parseFloat(value);
    return Number.isFinite(n) ? n : 0;
  }
  function resolveTimeControl(prop) {
    if (prop == null) return { mode: "uncontrolled" };
    if (typeof prop === "number") return {
      mode: "controlled",
      value: prop
    };
    if (typeof prop === "string") {
      if (prop === "css") return { mode: "css" };
      const pct = parsePercentage(prop);
      if (pct != null) return {
        mode: "controlled",
        value: pct,
        unit: "progress"
      };
      return { mode: "uncontrolled" };
    }
    return prop;
  }
  var CLIP_REACH = 1e6;
  function resolveSeed(option) {
    if (option === "random") return Math.floor(Math.random() * 1e6);
    return typeof option === "number" && Number.isFinite(option) ? option : 0;
  }
  function nextSeed(option, current) {
    const given = option ?? 0;
    return given === current.option ? current : {
      option: given,
      seed: resolveSeed(given)
    };
  }
  function isMotionReduced(setting, prefersReducedMotion) {
    return setting === "always" || setting === "user" && prefersReducedMotion;
  }
  var warnedFontFailures = /* @__PURE__ */ new Set();
  function warnFontLoadFailure(bundle2, error, face = {
    family: bundle2.family,
    url: bundle2.fontUrl
  }) {
    if (warnedFontFailures.has(face.url)) return;
    warnedFontFailures.add(face.url);
    const viteHint = face.url.includes("/.vite/deps/") ? " This URL points into Vite's pre-bundle cache: add `optimizeDeps: { exclude: ['tegaki'] }` to your vite.config and restart the dev server." : "";
    console.warn(`[tegaki] Failed to load font "${face.family}" from ${face.url}. Rendering with the fallback font's layout, so spacing may be off.${viteHint} See https://tegaki.ink/guides/bundlers/`, error);
  }
  var TegakiEngine = class {
    /** Register a font bundle so it can be referenced by family name. */
    static registerBundle = registerBundle;
    /** Look up a registered bundle by family name. */
    static getBundle = getBundle;
    /**
    * Register plugin factories (made with `createPlugin`) so `plugins` can
    * name them — `'glow'`, or `['glow', { radius: 0.15 }]` — where a function
    * can't go: an HTML attribute, an Astro prop, a CLI flag. Renderers already
    * naming one pick it up when it's registered.
    */
    static registerPlugin = registerPlugin;
    /** Look up a registered plugin factory by name. */
    static getPlugin = getPlugin;
    /**
    * Register a shaper factory. Shaping is opt-in — without a registered
    * factory, the renderer iterates raw graphemes and uses the bundle's
    * char-keyed `glyphData` map. Pass the `harfbuzzShaper` export from
    * `tegaki/shaper-harfbuzz` for fonts that need complex shaping.
    *
    * Re-registering replaces the previous factory and invalidates the cache.
    * Pass `null` to unregister.
    */
    static registerShaper = registerShaper;
    /**
    * Load everything a bundle needs before its first frame — its font faces and
    * (with a registered shaper) its shaper. An engine handed a preloaded bundle
    * draws it complete right away, rather than first without the font or
    * unshaped. Hosts swapping bundles can await this to keep showing the old
    * one until the new one is ready. Never rejects: a part that fails to load
    * degrades the same way it would when rendering.
    */
    static async preload(bundle2) {
      await Promise.all([ensureFontFace(bundle2), getShaperForBundle(bundle2)]).catch(() => {
      });
    }
    _rootEl;
    _contentEl = null;
    _sentinelEl;
    _canvasEl;
    _overlayEl;
    _canvasFallbackEl;
    _maskCanvas = null;
    /** What `_maskCanvas` was last drawn from (see `_render`). */
    _maskKey = null;
    /** A copy of the finished ink, for the plugins' `ink` hooks. */
    /** Ink clip-to-text leaves alone (the paint context's `unclipped`), laid under the clipped ink. */
    _unclippedCanvas = null;
    /**
    * Glyph outlines for the clip mask, by path data — and, when an `outline`
    * hook reshapes them, by glyph seed and place — for the shaper, plugins and
    * subdivision they were built with.
    */
    _maskPaths = {
      shaper: null,
      plugins: null,
      step: 0,
      paths: /* @__PURE__ */ new Map()
    };
    _text = "";
    /** The bundle as given (`font`), with every weight it has. */
    _bundle = null;
    /** The face of `_bundle` the text's weight picks: what the engine draws, shapes and lays out with. */
    _font = null;
    /** The root's computed `font-weight`. */
    _fontWeight = 400;
    _timeControl = { mode: "uncontrolled" };
    _pressure = 1;
    _timing;
    _quality;
    _showOverlay = false;
    _onComplete;
    _onChangeTimeline;
    _direction;
    _fallbackFont;
    _seed = 0;
    /** The `seed` option as given — `'random'` keeps the number it picked until the option changes. */
    _seedOption = 0;
    /** The timeline as scheduled from the text and `timing` options, before the plugins' `timing` hooks retime it (see `_timeline`). */
    _scheduled = {
      entries: [],
      totalDuration: 0
    };
    /** `_timeline` as the plugins' `timing` hooks made it, memoized for what it's made from. */
    _timedCache = null;
    /** The timeline `onChangeTimeline` last reported. */
    _notifiedTimeline = null;
    _layout = null;
    /** Where the layout last wrapped `text` inside a word — the timeline shapes each side on its own. */
    _softBreaks = null;
    /** How far the canvas box currently extends past its default padding, per side. */
    _canvasOverflow = NO_OVERFLOW;
    _layoutKey = "";
    _fontReady = false;
    _shaper = null;
    _shaperReady = true;
    _shaperEnabled = true;
    _strokeCache = /* @__PURE__ */ new WeakMap();
    _strokeCacheKey = "";
    /** Each timeline's strokes (`strokes`), memoized for the font they were computed from. */
    _strokes = /* @__PURE__ */ new WeakMap();
    /** `_shapedStrokes()`, memoized for what places them (see `_placedStrokes`) — one list per combination of the plugins' drawings. */
    _placed = null;
    /** Each list of shaped strokes at the times the plugins' `timing` gives them (see `_placedStrokes`). */
    _timedPlaced = /* @__PURE__ */ new WeakMap();
    /** The drawing each plugin with `steps` shows now — chosen at the start of every render. */
    _steps = {
      steps: /* @__PURE__ */ new Map(),
      key: ""
    };
    /** Where the clock for plugin steps starts, outside controlled time (`performance.now()` ms). */
    _clockOrigin = typeof performance !== "undefined" ? performance.now() : 0;
    /** The loop that redraws while a plugin's steps cycle on their own (`steps.idle`). */
    _idleRafId = 0;
    /** Whether the canvas is on screen — the idle loop stops while it isn't. */
    _onScreen = true;
    /** The `plugins` option as given. */
    _pluginSpecs = [];
    /** Makes `_plugins` from `_pluginSpecs`, keeping the plugin a named entry made while it's named the same way. */
    _pluginResolver = new PluginResolver();
    /** Stops listening for plugin registrations — set while `plugins` names any. */
    _offRegistry = null;
    /** The `plugins` option's plugins. */
    _plugins = [];
    /** The pressure step followed by the user's plugins, memoized for what they came from. */
    _allPluginsCache = null;
    /** Paths drawn wider by clip-to-text's factor, by the path and factor. */
    _widenedPaths = /* @__PURE__ */ new WeakMap();
    /** `path` with every width times `factor` — how clip-to-text draws the ink it clips. */
    _widened(path, factor) {
      const cached = this._widenedPaths.get(path);
      if (cached?.factor === factor) return cached.path;
      const wide = path.map((p) => ({
        ...p,
        width: p.width * factor
      }));
      this._widenedPaths.set(path, {
        factor,
        path: wide
      });
      return wide;
    }
    /** Each placed stroke's ink box (see `strokeInkBounds`), by its path — what the frame's ink covers is their union. */
    _inkBoxes = /* @__PURE__ */ new WeakMap();
    /** What the ink and the plugins' `bounds` cover, memoized for the placed strokes and plugins it was computed from. */
    _pluginBoundsCache = null;
    /** The text box plugins paint against, memoized for the layout it was computed from. */
    _textBoxCache = null;
    /** The frame the plugins last saw: `onFrame`'s `prev`. */
    _prevFrame = null;
    /** Plugin hooks that threw, reported once each rather than every frame. */
    _pluginErrors = /* @__PURE__ */ new Set();
    _underlayCanvas = null;
    _containerWidth = 0;
    _fontSize = 0;
    _lineHeight = 0;
    /** CSS `line-height` is `normal`: `_lineHeight` is the browser's line box, re-measured whenever the font may have changed. */
    _lineHeightNormal = false;
    _currentColor = "";
    _letterSpacing = 0;
    _internalTime = 0;
    _cssTime = 0;
    _playing = true;
    _smoothedBoost = 0;
    _delayRemaining = 0;
    _loopGapRemaining = 0;
    _lastTs = null;
    _rafId = 0;
    /** The plugins attached to this engine (see `TegakiPlugin.attach`). */
    _attached = /* @__PURE__ */ new Map();
    /** A redraw a plugin asked for, waiting for the next frame. */
    _redrawRafId = 0;
    _prevCompleted = false;
    /** The OS `prefers-reduced-motion` setting — honoured only when `_reducedMotion` is `'user'`. */
    _prefersReducedMotion = false;
    _reducedMotion = "never";
    _destroyed = false;
    _resizeObserver;
    _intersectionObserver = null;
    _mql = null;
    /**
    * Returns the props (including style) that should be applied to the container element,
    * plus the inner content tree rendered via a framework `createElement` callback.
    *
    * Each child element receives a `data-tegaki` attribute so the engine can adopt
    * pre-rendered elements later via `new TegakiEngine(container, { adopt: true })`.
    */
    static renderElements(options, createElement) {
      return {
        rootProps: buildRootProps(options),
        content: buildChildren(options, createElement)
      };
    }
    constructor(container, options) {
      registerCssProperties();
      this._rootEl = container;
      if (options?.adopt) {
      } else {
        const content = buildChildren(options ?? {}, domCreateElement);
        container.appendChild(content);
        this._contentEl = content;
        const rootProps = buildRootProps(options ?? {});
        for (const [key, value] of Object.entries(rootProps.style)) if (value !== void 0 && value !== null) {
          if (key.startsWith("--")) container.style.setProperty(key, String(value));
          else container.style[key] = typeof value === "number" && key !== "opacity" && key !== "zIndex" ? `${value}px` : value;
        }
        container.dataset.tegaki = "root";
        container.dir = options?.direction ?? "auto";
      }
      this._sentinelEl = container.querySelector('[data-tegaki="sentinel"]');
      this._canvasEl = container.querySelector('[data-tegaki="canvas"]');
      this._canvasFallbackEl = container.querySelector('[data-tegaki="canvas-fallback"]');
      this._overlayEl = container.querySelector('[data-tegaki="overlay"]');
      this._resizeObserver = new ResizeObserver(this._onResize);
      this._resizeObserver.observe(this._rootEl);
      if (typeof IntersectionObserver !== "undefined") {
        this._intersectionObserver = new IntersectionObserver(this._onIntersect);
        this._intersectionObserver.observe(this._canvasEl);
      }
      this._sentinelEl.addEventListener("transitionend", this._onSentinelTransition);
      if (typeof window !== "undefined") {
        this._mql = window.matchMedia("(prefers-reduced-motion: reduce)");
        this._prefersReducedMotion = this._mql.matches;
        if (this._mql.addEventListener) this._mql.addEventListener("change", this._onReducedMotionChange);
        else this._mql.addListener(this._onReducedMotionChange);
      }
      this._measure();
      if (options) this.update(options);
    }
    get currentTime() {
      const tc = this._timeControl;
      if (tc.mode === "css") return this._cssTime;
      if (tc.mode === "controlled") return tc.unit === "progress" ? tc.value * this._timeline.totalDuration : tc.value;
      const totalDur = this._timeline.totalDuration;
      if (tc.easing && totalDur > 0) return tc.easing(this._internalTime / totalDur) * totalDur;
      return this._internalTime;
    }
    get duration() {
      return this._timeline.totalDuration;
    }
    /** The seed the renderer draws with — the `seed` option, or the number it picked for `'random'`. Pass it back as `seed` to draw the same again. */
    get seed() {
      return this._seed;
    }
    /**
    * The engine's current timeline — the same object that drives rendering.
    * Reflects the resolved shaper once the (async) shaper promise has
    * settled; use the `onChangeTimeline` option to be notified of recomputations.
    * Treat the returned object as read-only.
    */
    get timeline() {
      return this._timeline;
    }
    /**
    * Compute a timeline for arbitrary text against this engine's currently-
    * loaded font, timing config, and resolved shaper. Useful for measuring
    * the duration of hypothetical text without changing what's rendered
    * (e.g. layout planning, fade-in scheduling).
    *
    * Returns an empty timeline when no font is loaded. The result reflects
    * shaper state at call time — call after `onChangeTimeline` has fired
    * once to be sure the shaper has resolved.
    */
    computeTimeline(text) {
      if (!this._font) return {
        entries: [],
        totalDuration: 0
      };
      return computeTimeline(text, this._font, this._timing, this._shaper, this._shapeOptions());
    }
    /**
    * Every stroke on the timeline, one per stroke of each glyph, in the order
    * the canvas paints them: when it starts and how long it draws. Recomputed
    * with the timeline (see `onChangeTimeline`). Treat as read-only.
    */
    get strokes() {
      return this._strokesOf(this._timeline);
    }
    /**
    * Every stroke at timeline time `time` (default: the current time): its
    * state and draw progress, its `path` (the ink as the canvas draws it, in
    * CSS px from the top-left of the text box), and for a started stroke the
    * pen at the end of its ink, `path.pointAt(progress)`: position, direction
    * and width, variation and taper included. A pure function of time, so it
    * holds under controlled, uncontrolled and CSS time alike. Paths are the
    * same objects from frame to frame until the layout changes, so work
    * derived from one can be cached against it. Strokes of glyphs the layout
    * hasn't placed yet are left out.
    */
    frameAt(time = this.currentTime) {
      return sampleFrame(this._placedStrokes(), time, this._timing);
    }
    get isPlaying() {
      return this._playing;
    }
    get isComplete() {
      const totalDur = this._timeline.totalDuration;
      if (totalDur === 0) return false;
      if (this._timeControl.mode === "uncontrolled") return this._internalTime >= totalDur;
      return this.currentTime >= totalDur;
    }
    get element() {
      return this._rootEl;
    }
    /**
    * The backing `<canvas>` strokes are drawn onto. Exposed so export tooling
    * can snapshot the current frame (PNG) or sample it over time (WebM/GIF)
    * without reaching through the DOM. Reflects the latest `_render()`.
    */
    get canvas() {
      return this._canvasEl;
    }
    /**
    * Serialize the current text to an SVG string that draws what the canvas
    * draws, reusing the engine's measured layout and timeline so glyph
    * positions and timing match exactly: speed, glyph and stroke easing,
    * deferred dots and stagger, the ink as the plugins' `geometry` shapes it
    * (pressure width and nib stamps with it), what their `svg` hooks add (a
    * glow, a gradient), clip-to-text and characters drawn from the fallback font.
    *
    * `animated: true` (default) emits a self-drawing SVG that plays once
    * (SMIL). `animated: false` emits the finished artwork. `loop: true` emits
    * a CSS-keyframe animation that draws, holds, fades, and repeats forever —
    * keyframes also animate in `<img>`-embedded SVGs (e.g. a README hero).
    *
    * Clip-to-text and fallback characters are SVG `<text>` in the bundle's
    * font; pass `fontFaces` to embed it (see {@link exportSVG}, which does).
    */
    toSVG(opts = {}) {
      const font = this._font;
      const layout = this._layout;
      const fontSize = this._fontSize;
      const canvas = this._canvasEl;
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      if (!font?.glyphData || !layout || !fontSize) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"></svg>`;
      const lineHeight = this._lineHeight;
      const { padH, padV } = this._canvasPadding(fontSize, lineHeight);
      const halfLeading = (lineHeight - (font.ascender - font.descender) / font.unitsPerEm * fontSize) / 2;
      const scale = fontSize / font.unitsPerEm;
      const characters = graphemes(this._text);
      const color = this._currentColor || "black";
      const { maxSegLenFU } = this._subdivision(scale);
      const clipText = this._quality?.clipText;
      const strokeScale = typeof clipText === "number" ? clipText : 1;
      const graphemeToLine = new Int32Array(characters.length).fill(-1);
      for (let li = 0; li < layout.lines.length; li++) for (const charIdx of layout.lines[li]) graphemeToLine[charIdx] = li;
      const textFont = {
        family: cssFontFamily(font, this._fallbackFont),
        fontSize,
        letterSpacing: this._letterSpacing,
        featureSettings: toCssFeatureSettings(font.features ?? [])
      };
      const plugins = this._allPlugins();
      const drawing = allPluginSteps(plugins, 1)[0];
      const shift = (path) => padH === 0 && padV === 0 ? path : path.map((p) => ({
        ...p,
        x: p.x + padH,
        y: p.y + padV
      }));
      const strokes = this._placedStrokes(drawing).map((s) => ({
        ...s,
        path: shift(s.path),
        rawPath: shift(s.rawPath),
        place: {
          ...s.place,
          x: s.place.x + padH,
          y: s.place.y + padV
        }
      }));
      const inks = /* @__PURE__ */ new Map();
      for (const s of strokes) {
        let list = inks.get(s.entryIndex);
        if (!list) inks.set(s.entryIndex, list = []);
        list[s.strokeIndex] = {
          path: s.path,
          nibs: s.nibs
        };
      }
      const placements = [];
      const fallbackTexts = [];
      const fallbackClips = this._fallbackRunClips(layout, characters, graphemeToLine, fontSize);
      const entries = this._timeline.entries;
      for (let ei = 0; ei < entries.length; ei++) {
        const entry = entries[ei];
        if (entry.char === "\n") continue;
        const charIdx = entry.graphemeIndex;
        const lineIdx = graphemeToLine[charIdx] ?? -1;
        if (lineIdx < 0) continue;
        const { x, y, glyphY } = entryOrigin(entry, layout, lineIdx, fontSize, lineHeight, halfLeading);
        const glyph = (entry.glyphId !== void 0 ? font.glyphDataById?.[entry.glyphId] : void 0) ?? lookupGlyphData(font, entry.char);
        if (glyph && entry.hasGlyph) placements.push({
          glyph,
          ox: padH + x,
          oy: padV + glyphY,
          scale,
          ascender: font.ascender,
          offset: entry.offset,
          duration: entry.duration,
          strokeDelays: entry.strokeDelays,
          strokeDurations: entry.strokeDurations,
          strokeTimeScale: entry.strokeTimeScale,
          inks: inks.get(ei) ?? [],
          entryIndex: ei
        });
        else if (!entry.hasGlyph && /\S/u.test(entry.char)) {
          const clip2 = fallbackClips.get(ei);
          if (clip2 === null) continue;
          const left = clip2?.x ?? x;
          const baseline = y + halfLeading + font.ascender / font.unitsPerEm * fontSize;
          const boxLeft = clip2 && clip2.left > -1e6 ? clip2.left : (layout.charOffsets[charIdx] ?? 0) * fontSize;
          const boxRight = clip2 && clip2.right < CLIP_REACH ? clip2.right : boxLeft + (layout.charWidths[charIdx] ?? 0.5) * fontSize;
          fallbackTexts.push({
            text: clip2?.text ?? entry.char,
            x: padH + left,
            y: padV + baseline,
            direction: clip2?.direction ?? layout.direction ?? "ltr",
            fill: color,
            at: entry.offset + entry.duration,
            clip: clip2 ? [clip2.left > -1e6 ? padH + clip2.left : null, clip2.right < CLIP_REACH ? padH + clip2.right : null] : void 0,
            box: [
              padH + boxLeft,
              padV + y,
              padH + boxRight,
              padV + y + lineHeight
            ]
          });
        }
      }
      let clip;
      const reshape = clipText ? outlineWith(plugins, this._reportPluginError, shapeSteps(drawing).steps) : void 0;
      const outlines = !clipText ? null : reshape ? this._glyphOutlines(graphemeToLine)?.map((g) => ({
        d: this._reshapedContours(g, maxSegLenFU, font.ascender, fontSize, this._textBox(layout, fontSize, lineHeight), reshape).map((c) => `M ${c.map((p) => `${fmtPx(p.x + padH)} ${fmtPx(p.y + padV)}`).join(" L ")} Z`).join(" "),
        x: 0,
        y: 0,
        scale: 1,
        placed: true
      })) : this._glyphOutlines(graphemeToLine, padH, padV);
      if (outlines) clip = { glyphs: outlines };
      else if (clipText) {
        const words = [];
        let clipY = 0;
        for (let li = 0; li < layout.lines.length; li++) {
          const baseline = clipY + halfLeading + font.ascender / font.unitsPerEm * fontSize;
          for (const word of lineWords(layout, characters, li)) words.push({
            text: word.text,
            x: padH + word.leftEm * fontSize,
            y: padV + baseline,
            direction: word.direction
          });
          clipY += lineHeight;
        }
        clip = {
          font: textFont,
          words
        };
      }
      const tc = this._timeControl;
      const speed = opts.speed ?? (tc.mode === "uncontrolled" && "speed" in tc && tc.speed ? tc.speed : 1);
      return placementsToSvg(placements, {
        width,
        height,
        lineCap: font.lineCap,
        color,
        strokeScale,
        animated: opts.animated ?? true,
        loop: opts.loop ?? false,
        totalDuration: this._timeline.totalDuration,
        speed,
        strokeEasing: this._timing?.strokeEasing,
        glyphEasing: this._timing?.glyphEasing,
        loopHold: opts.loopHold,
        crop: opts.crop,
        clipText: clip,
        fallback: fallbackTexts.length > 0 ? {
          font: textFont,
          texts: fallbackTexts
        } : void 0,
        fontFaces: opts.fontFaces,
        decorate: plugins.some((p) => p.svg) ? (clock) => {
          const box = this._textBox(layout, fontSize, lineHeight);
          const textBox = {
            minX: box.minX + padH,
            minY: box.minY + padV,
            maxX: box.maxX + padH,
            maxY: box.maxY + padV
          };
          const random = (key) => seededRandom(this._seed, key);
          const base = {
            duration: this._timeline.totalDuration,
            fontSize,
            color,
            textBox,
            random
          };
          return svgDecoration(plugins, strokes, clock, base, this._reportPluginError);
        } : void 0
      });
    }
    /**
    * {@link toSVG}, with the fonts its text needs embedded as data URIs — the
    * bundle's faces when strokes are clipped to the text or characters fall
    * back to the font, and the bundled full font for those characters — so the
    * file renders the same anywhere. Fonts are fetched from the bundle's URLs.
    */
    async exportSVG(opts = {}) {
      const font = this._font;
      const faces = [];
      if (font) {
        const fallback = drawsFallbackGlyphs(this._timeline.entries);
        if (this._quality?.clipText && !this._glyphOutlines() || fallback) for (const url of [font.fontUrl, ...font.extraFontUrls ?? []]) faces.push({
          family: font.family,
          url
        });
        if (fallback && font.fullFontUrl && font.fullFamily) faces.push({
          family: font.fullFamily,
          url: font.fullFontUrl
        });
      }
      const fontFaces2 = await Promise.all(faces.map(async ({ family, url }) => ({
        family,
        src: await fontDataUri(url)
      })));
      return this.toSVG({
        ...opts,
        fontFaces: fontFaces2
      });
    }
    play() {
      if (this._timeControl.mode !== "uncontrolled") return;
      this._playing = true;
      this._evaluatePlayback();
    }
    pause() {
      if (this._timeControl.mode !== "uncontrolled") return;
      this._playing = false;
      this._evaluatePlayback();
    }
    /**
    * Seek the (uncontrolled) timeline to an absolute time. Accepts seconds
    * (number) or a percentage string like `"50%"`, which is interpreted as
    * a fraction of the timeline's total duration.
    */
    seek(time) {
      if (this._timeControl.mode !== "uncontrolled") return;
      let resolved;
      if (typeof time === "string") {
        const pct = parsePercentage(time);
        if (pct == null) return;
        resolved = pct * this._timeline.totalDuration;
      } else resolved = time;
      this._internalTime = Math.max(0, Math.min(resolved, this._timeline.totalDuration));
      this._delayRemaining = 0;
      this._loopGapRemaining = 0;
      this._checkCompletion();
      this._notifyTimeChange();
      this._render();
      this._updateCssProperties();
    }
    restart() {
      if (this._timeControl.mode !== "uncontrolled") return;
      this._internalTime = 0;
      this._playing = true;
      this._prevCompleted = false;
      this._delayRemaining = this._timeControl.delay ?? 0;
      this._loopGapRemaining = 0;
      this._notifyTimeChange();
      this._evaluatePlayback();
    }
    update(options) {
      if (this._destroyed) return;
      let dirtyTimeline = false;
      let dirtyLayout = false;
      let dirtyRender = false;
      let dirtyPlayback = false;
      if ("text" in options) {
        const nextText = (options.text ?? "").replace(/\r\n?/g, "\n").normalize("NFC");
        if (nextText !== this._text) {
          this._text = nextText;
          dirtyTimeline = true;
          dirtyLayout = true;
        }
      }
      if ("shaper" in options) {
        const next = options.shaper !== false;
        if (next !== this._shaperEnabled) {
          this._shaperEnabled = next;
          this._loadShaper();
          this._updateOverlayStyle();
          dirtyTimeline = true;
          dirtyLayout = true;
          dirtyPlayback = true;
          dirtyRender = true;
        }
      }
      if ("font" in options) {
        const resolved = resolveBundle(options.font) ?? null;
        if (resolved !== this._bundle) {
          this._bundle = resolved;
          this._loadFont(resolved && bundleForWeight(resolved, this._fontWeight));
          dirtyTimeline = true;
          dirtyLayout = true;
          dirtyPlayback = true;
        }
      }
      if ("time" in options) {
        const newTc = resolveTimeControl(options.time);
        const oldTc = this._timeControl;
        const modeChanged = newTc.mode !== oldTc.mode;
        const controlledValueChanged = newTc.mode === "controlled" && oldTc.mode === "controlled" && (newTc.value !== oldTc.value || newTc.unit !== oldTc.unit);
        const uncontrolledChanged = newTc.mode === "uncontrolled" && oldTc.mode === "uncontrolled" && (newTc.speed !== oldTc.speed || newTc.duration !== oldTc.duration || newTc.playing !== oldTc.playing || newTc.loop !== oldTc.loop || newTc.delay !== oldTc.delay || newTc.loopGap !== oldTc.loopGap || newTc.catchUp !== oldTc.catchUp || newTc.easing !== oldTc.easing);
        if (modeChanged || controlledValueChanged || uncontrolledChanged) {
          this._timeControl = newTc;
          if (newTc.mode === "uncontrolled") {
            this._playing = newTc.playing ?? true;
            const oldDelay = oldTc.mode === "uncontrolled" ? oldTc.delay ?? 0 : 0;
            const newDelay = newTc.delay ?? 0;
            if (modeChanged || oldDelay !== newDelay) {
              this._delayRemaining = newDelay;
              this._loopGapRemaining = 0;
            }
          }
          dirtyPlayback = true;
          dirtyRender = true;
          this._updateSentinelTransition();
        }
      }
      if ("reducedMotion" in options && (options.reducedMotion ?? "never") !== this._reducedMotion) {
        this._reducedMotion = options.reducedMotion ?? "never";
        dirtyPlayback = true;
      }
      if ("pressure" in options && resolvePressure(options.pressure) !== this._pressure) {
        this._pressure = resolvePressure(options.pressure);
        dirtyRender = true;
      }
      if ("timing" in options && options.timing !== this._timing) {
        this._timing = options.timing;
        dirtyTimeline = true;
      }
      if ("quality" in options && options.quality !== this._quality) {
        this._quality = options.quality;
        dirtyRender = true;
      }
      if ("plugins" in options && (options.plugins ?? []) !== this._pluginSpecs && this._setPlugins(options.plugins ?? [])) dirtyRender = true;
      if ("seed" in options) {
        const next = nextSeed(options.seed, {
          option: this._seedOption,
          seed: this._seed
        });
        this._seedOption = next.option;
        if (next.seed !== this._seed) {
          this._seed = next.seed;
          dirtyRender = true;
        }
      }
      if ("fallbackFont" in options && options.fallbackFont !== this._fallbackFont) {
        this._fallbackFont = options.fallbackFont;
        dirtyLayout = true;
        dirtyRender = true;
      }
      if ("direction" in options && options.direction !== this._direction) {
        this._direction = options.direction;
        dirtyTimeline = true;
        dirtyLayout = true;
        dirtyRender = true;
      }
      if ("showOverlay" in options && options.showOverlay !== this._showOverlay) {
        this._showOverlay = options.showOverlay ?? false;
        this._updateOverlayStyle();
        dirtyRender = true;
      }
      if ("onComplete" in options) this._onComplete = options.onComplete;
      if ("onChangeTimeline" in options) this._onChangeTimeline = options.onChangeTimeline;
      if (dirtyTimeline) this._recomputeTimeline();
      if (dirtyRender || dirtyTimeline || dirtyLayout) this._updateDom();
      if (dirtyLayout) this._recomputeLayout();
      if (dirtyPlayback) this._evaluatePlayback();
      if (dirtyRender || dirtyTimeline || dirtyLayout) this._render();
      this._updateIdleLoop();
    }
    destroy() {
      this._destroyed = true;
      this._offRegistry?.();
      this._offRegistry = null;
      syncAttachments(this._attached, [], this._attachContext, this._reportPluginError);
      if (this._redrawRafId) cancelAnimationFrame(this._redrawRafId);
      this._redrawRafId = 0;
      this._stopLoop();
      this._updateIdleLoop();
      this._resizeObserver.disconnect();
      this._intersectionObserver?.disconnect();
      this._sentinelEl.removeEventListener("transitionend", this._onSentinelTransition);
      if (this._mql) {
        if (this._mql.removeEventListener) this._mql.removeEventListener("change", this._onReducedMotionChange);
        else this._mql.removeListener(this._onReducedMotionChange);
      }
      this._contentEl?.remove();
      this._strokeCache = /* @__PURE__ */ new WeakMap();
      this._strokeCacheKey = "";
      this._maskCanvas = null;
      this._maskKey = null;
      this._underlayCanvas = null;
      this._unclippedCanvas = null;
      this._placed = null;
      this._timedCache = null;
      this._allPluginsCache = null;
      this._pluginBoundsCache = null;
      this._textBoxCache = null;
      this._prevFrame = null;
    }
    /** The used line height in px, from computed styles (the root's or the sentinel's — both inherit it). */
    _readLineHeight(styles, fontSize) {
      const parsed = Number.parseFloat(styles.lineHeight);
      this._lineHeightNormal = Number.isNaN(parsed);
      return this._lineHeightNormal ? this._measureNormalLineHeight(fontSize) : parsed;
    }
    /**
    * The browser's line box for `line-height: normal`. It comes from font
    * metrics the bundle doesn't carry — the line gap (Nanum Pen Script's is a
    * quarter em) and the platform's choice of ascent/descent tables — so it is
    * measured rather than derived: a probe holding only an empty inline-block
    * gets exactly one line box, the height of the font's strut.
    */
    _measureNormalLineHeight(fontSize) {
      if (typeof document !== "undefined") {
        const probe = document.createElement("span");
        probe.setAttribute("aria-hidden", "true");
        probe.style.cssText = "position:absolute;top:0;left:0;width:100px;visibility:hidden;pointer-events:none;";
        const strut = document.createElement("span");
        strut.style.display = "inline-block";
        probe.appendChild(strut);
        this._rootEl.appendChild(probe);
        const rect = probe.getBoundingClientRect();
        const scale = probe.offsetWidth > 0 ? rect.width / probe.offsetWidth : 1;
        probe.remove();
        if (rect.height > 0 && scale > 0) return rect.height / scale;
      }
      if (this._font) return (this._font.ascender - this._font.descender) / this._font.unitsPerEm * fontSize;
      return fontSize * 1.2;
    }
    _measure() {
      const styles = getComputedStyle(this._rootEl);
      this._containerWidth = this._rootEl.getBoundingClientRect().width;
      this._fontSize = Number.parseFloat(styles.fontSize);
      this._lineHeight = this._readLineHeight(styles, this._fontSize);
      this._currentColor = styles.color;
      this._letterSpacing = parseLetterSpacing(styles.letterSpacing);
      this._fontWeight = parseFontWeight(styles.fontWeight);
      this._updateOverlayStyle();
    }
    /**
    * Adopt the text's computed `font-weight`. A bundle with several weights
    * draws the face CSS font matching picks for it (the one the browser lays
    * the text out in), so a new face is loaded and the text shaped in it again.
    * Returns whether the weight changed; the caller lays the text out again.
    */
    _setFontWeight(next) {
      if (next === this._fontWeight) return false;
      this._fontWeight = next;
      const face = this._bundle && bundleForWeight(this._bundle, next);
      if (face !== this._font) {
        this._loadFont(face);
        this._recomputeTimeline();
        this._updateDom();
        this._evaluatePlayback();
      }
      return true;
    }
    /** How the overlay's text is laid out, for the shaper to match. */
    /**
    * How the timeline shapes the text. The layout's shaping must agree (it
    * matches glyph ids against the timeline's), so it takes the DOM's resolved
    * direction — the same one: the root is `dir="auto"` unless told otherwise.
    */
    _shapeOptions() {
      return {
        letterSpaced: this._letterSpacing !== 0,
        direction: this._direction ?? paragraphDirection(this._text)
      };
    }
    /**
    * Adopt a new letter spacing. Browsers shape spaced text without ligatures
    * or contextual alternates, so when spacing crosses zero the overlay's
    * feature settings and the shaped timeline change with it. Callers
    * recompute the layout afterwards, which re-fills the timeline's offsets.
    */
    _setLetterSpacing(next) {
      const wasSpaced = this._letterSpacing !== 0;
      this._letterSpacing = next;
      if (wasSpaced === (next !== 0)) return;
      this._updateOverlayStyle();
      this._recomputeTimeline();
    }
    _updateDom() {
      this._rootEl.style.fontFamily = this._font ? cssFontFamily(this._font, this._fallbackFont) : "";
      this._rootEl.style.direction = this._direction ?? "";
      this._updateCssProperties();
      if (this._overlayEl.textContent !== this._text) this._overlayEl.textContent = this._text;
      this._canvasFallbackEl.textContent = this._text;
    }
    _updateCssProperties() {
      const time = this.currentTime;
      const dur = this._timeline.totalDuration;
      this._rootEl.style.setProperty(CSS_DURATION, String(dur));
      this._rootEl.style.setProperty(CSS_TIME, String(time));
      this._rootEl.style.setProperty(CSS_PROGRESS, String(dur > 0 ? time / dur : 0));
    }
    _updateOverlayStyle() {
      this._overlayEl.style.color = this._showOverlay ? "rgba(255, 0, 0, 0.4)" : "transparent";
      this._overlayEl.style.fontFeatureSettings = !this._shaperEnabled ? UNSHAPED_OFF_FEATURES.map((tag) => `'${tag}' 0`).join(", ") : this._letterSpacing !== 0 ? LETTER_SPACED_OFF_FEATURES.map((tag) => `'${tag}' 0`).join(", ") : "";
    }
    _updateSentinelTransition() {
      const isCss = this._timeControl.mode === "css";
      this._sentinelEl.style.transition = isCss ? `${SENTINEL_TRANSITION}, ${CSS_PROGRESS} 0.001s` : SENTINEL_TRANSITION;
    }
    _onResize = (entries) => {
      const entry = entries[0];
      if (!entry) return;
      const newWidth = entry.contentRect.width;
      const styles = getComputedStyle(this._rootEl);
      const newFontSize = Number.parseFloat(styles.fontSize);
      const newLineHeight = this._readLineHeight(styles, newFontSize);
      const newColor = styles.color;
      const newLetterSpacing = parseLetterSpacing(styles.letterSpacing);
      let changed = false;
      let layoutChanged = false;
      if (this._setFontWeight(parseFontWeight(styles.fontWeight))) {
        layoutChanged = true;
        changed = true;
      }
      if (newWidth !== this._containerWidth) {
        this._containerWidth = newWidth;
        layoutChanged = true;
        changed = true;
      }
      if (newFontSize !== this._fontSize) {
        this._fontSize = newFontSize;
        layoutChanged = true;
        changed = true;
      }
      if (newLineHeight !== this._lineHeight) {
        this._lineHeight = newLineHeight;
        layoutChanged = true;
        changed = true;
      }
      if (newColor !== this._currentColor) {
        this._currentColor = newColor;
        changed = true;
      }
      if (newLetterSpacing !== this._letterSpacing) {
        this._setLetterSpacing(newLetterSpacing);
        layoutChanged = true;
        changed = true;
      }
      if (layoutChanged) this._recomputeLayout();
      if (changed) this._render();
    };
    _onSentinelTransition = (e) => {
      const styles = getComputedStyle(this._sentinelEl);
      let changed = false;
      if (e.propertyName === "font-size" || e.propertyName === "line-height") {
        const newFontSize = Number.parseFloat(styles.fontSize);
        const newLineHeight = this._readLineHeight(styles, newFontSize);
        if (newFontSize !== this._fontSize || newLineHeight !== this._lineHeight) {
          this._fontSize = newFontSize;
          this._lineHeight = newLineHeight;
          this._recomputeLayout();
          changed = true;
        }
      }
      if (e.propertyName === "font-weight" && this._setFontWeight(parseFontWeight(styles.fontWeight))) {
        this._recomputeLayout();
        changed = true;
      }
      if (e.propertyName === "color") {
        const newColor = styles.color;
        if (newColor !== this._currentColor) {
          this._currentColor = newColor;
          changed = true;
        }
      }
      if (e.propertyName === "letter-spacing") {
        const newLetterSpacing = parseLetterSpacing(styles.letterSpacing);
        if (newLetterSpacing !== this._letterSpacing) {
          this._setLetterSpacing(newLetterSpacing);
          this._recomputeLayout();
          changed = true;
        }
      }
      if (e.propertyName === "--tegaki-progress") {
        const rawProgress = Number(styles.getPropertyValue(CSS_PROGRESS));
        this._cssTime = rawProgress * this._timeline.totalDuration;
        changed = true;
      }
      if (changed) this._render();
    };
    _onReducedMotionChange = (e) => {
      this._prefersReducedMotion = e.matches;
      this._evaluatePlayback();
      this._updateIdleLoop();
      this._render();
    };
    get _motionReduced() {
      return isMotionReduced(this._reducedMotion, this._prefersReducedMotion);
    }
    /**
    * Under reduced motion the text is shown finished: jump to the end (firing
    * `onComplete`) instead of writing it out. Called from every playback
    * evaluation, so it also covers the first timeline, text changes and
    * `restart()`.
    */
    _skipToEnd() {
      const totalDur = this._timeline.totalDuration;
      if (totalDur === 0 || this._internalTime >= totalDur) return;
      this._internalTime = totalDur;
      this._delayRemaining = 0;
      this._loopGapRemaining = 0;
      this._checkCompletion();
      this._notifyTimeChange();
      this._render();
      this._updateCssProperties();
    }
    _loadFont(font) {
      this._font = font;
      this._fontReady = false;
      if (!font) {
        this._loadShaper();
        return;
      }
      const pending = ensureFont(font.family, font.fontUrl, font.features, font.extraFontUrls, font.extraFontRanges, font.weight);
      if (pending === null) this._fontReady = true;
      else {
        const currentFont = font;
        const onSettled = () => {
          if (this._font === currentFont && !this._destroyed) {
            this._fontReady = true;
            this._recomputeTimeline();
            this._updateDom();
            this._recomputeLayout();
            this._evaluatePlayback();
            this._render();
          }
        };
        pending.then(onSettled, (error) => {
          warnFontLoadFailure(currentFont, error);
          onSettled();
        });
      }
      this._loadShaper();
    }
    /**
    * Resolve the shaper for the current font. Called when the font changes or
    * when the `shaper` option is toggled. Drops any in-flight shaper for the
    * previous font; the `_font === currentFont` guard inside the promise
    * handler discards stale resolutions.
    */
    _loadShaper() {
      this._shaper = null;
      this._shaperReady = true;
      if (!this._shaperEnabled || !this._font) return;
      const shaperPromise = getShaperForBundle(this._font);
      if (!shaperPromise) return;
      const settled = settledShaperForBundle(this._font);
      if (settled !== void 0) {
        this._shaper = settled;
        return;
      }
      this._shaperReady = false;
      const currentFont = this._font;
      const onSettled = (shaper) => {
        if (this._font === currentFont && this._shaperEnabled && !this._destroyed) {
          this._shaper = shaper;
          this._shaperReady = true;
          this._recomputeTimeline();
          this._recomputeLayout();
          this._evaluatePlayback();
          this._render();
        }
      };
      shaperPromise.then(onSettled, (error) => {
        console.warn(`[tegaki] Shaper failed for "${currentFont.family}"; rendering without shaping.`, error);
        onSettled(null);
      });
    }
    /**
    * Where each fallback character (one the bundle has no glyph for) is drawn
    * from, by timeline entry. Characters are drawn in runs of consecutive ones
    * (`fallbackRuns`): the run's whole text, shaped together as the DOM shapes
    * it — alone, an Arabic letter would lose its joining form — at the run's
    * left edge, clipped to the character's own box so each still appears when
    * its time comes. The run's outer edges aren't clipped: ink reaching past
    * the advance boxes (a swash, a final tail) belongs to the end letters.
    * A character with several entries (a cluster of code points the font
    * lacks) is drawn by its first; the rest map to `null`.
    */
    _fallbackRunClips(layout, characters, graphemeToLine, fontSize) {
      const clips = /* @__PURE__ */ new Map();
      const entries = this._timeline.entries;
      const { runs } = fallbackRuns(entries, characters, (g) => graphemeToLine[g] ?? -1);
      for (const run of runs) {
        if (run.entries.length < 2) continue;
        const boxes = [];
        let lastGrapheme = -1;
        for (const ei of run.entries) {
          const g = entries[ei].graphemeIndex;
          if (g === lastGrapheme) {
            clips.set(ei, null);
            continue;
          }
          lastGrapheme = g;
          const left = (layout.charOffsets[g] ?? 0) * fontSize;
          boxes.push({
            ei,
            left,
            right: left + (layout.charWidths[g] ?? 0) * fontSize
          });
        }
        const runLeft = Math.min(...boxes.map((b) => b.left));
        const runRight = Math.max(...boxes.map((b) => b.right));
        const direction = run.direction ?? layout.direction ?? "ltr";
        for (const box of boxes) clips.set(box.ei, {
          text: run.text,
          x: runLeft,
          left: box.left === runLeft ? -1e6 : box.left,
          right: box.right === runRight ? CLIP_REACH : box.right,
          direction
        });
      }
      return clips;
    }
    _recomputeTimeline() {
      if (this._font && this._text) {
        const wraps = this._softBreaks?.text === this._text ? this._softBreaks.offsets : void 0;
        this._scheduled = computeTimeline(this._text, this._font, this._timing, this._shaper, this._shapeOptions(), wraps);
      } else this._scheduled = {
        entries: [],
        totalDuration: 0
      };
      if (!this._allPlugins().some((p) => p.timing)) this._timelineChanged();
      this._loadFullFontIfNeeded();
    }
    /** Report the timeline if it changed since last reported (`onChangeTimeline`). */
    _timelineChanged() {
      const timeline = this._timeline;
      if (timeline === this._notifiedTimeline) return;
      this._notifiedTimeline = timeline;
      if (this._prevCompleted && this._timeControl.mode === "uncontrolled" && this._motionReduced) this._internalTime = timeline.totalDuration;
      this._updateCssProperties();
      this._onChangeTimeline?.(timeline);
    }
    /**
    * The timeline everything plays: the scheduled one, retimed by the plugins'
    * `timing` hooks — once the layout has placed the strokes they retime.
    */
    get _timeline() {
      const scheduled = this._scheduled;
      const plugins = this._allPlugins();
      if (!plugins.some((p) => p.timing)) return scheduled;
      const placed = this._shapedStrokes(allPluginSteps(plugins, 1)[0]);
      if (placed.length === 0) return scheduled;
      const deps = [
        scheduled,
        placed,
        plugins
      ];
      const cached = this._timedCache;
      if (cached?.deps.every((d, i) => d === deps[i])) return cached.timeline;
      const random = (key) => seededRandom(this._seed, key);
      const timed = timingWith(plugins, {
        fontSize: this._fontSize,
        random
      }, this._reportPluginError)(placed, scheduled.totalDuration);
      const timeline = retimeTimeline(scheduled, placed, timed.strokes, timed.duration);
      this._timedCache = {
        deps,
        timeline
      };
      return timeline;
    }
    /** A timeline's strokes (see `strokes`). */
    _strokesOf(timeline) {
      const font = this._font;
      if (!font?.glyphData) return [];
      const cached = this._strokes.get(timeline);
      if (cached?.font === font) return cached.list;
      const list = strokeInstances(timeline, font);
      this._strokes.set(timeline, {
        font,
        list
      });
      return list;
    }
    /**
    * Load the bundle's full font once the text draws a character the bundle
    * has no glyph for, and only then: a CJK full font is megabytes, and text
    * that stays within the generated set never needs it. The overlay lays such
    * characters out in the root's font stack and the canvas draws them as
    * plain text in it, so both re-run once the face arrives.
    */
    _loadFullFontIfNeeded() {
      const font = this._font;
      if (!font?.fullFamily || !font.fullFontUrl || !drawsFallbackGlyphs(this._timeline.entries)) return;
      const face = {
        family: font.fullFamily,
        url: font.fullFontUrl
      };
      const pending = ensureFont(face.family, face.url, font.features, void 0, void 0, font.weight);
      if (pending === null) return;
      pending.then(() => {
        if (this._font !== font || this._destroyed) return;
        this._layoutKey = "";
        this._recomputeLayout();
        this._render();
      }, (error) => warnFontLoadFailure(font, error, face));
    }
    _recomputeLayout() {
      if (this._overlayEl.textContent !== this._text) return;
      if (this._lineHeightNormal) this._lineHeight = this._measureNormalLineHeight(this._fontSize);
      if (this._fontReady && this._font?.family && this._fontSize && this._containerWidth && this._text) {
        const shaperId = this._shaper ? "1" : "0";
        const key = `${this._text}\0${this._font.family}\0${this._fallbackFont ?? ""}\0${this._fontSize}\0${this._lineHeight}\0${this._containerWidth}\0${this._direction ?? ""}\0${shaperId}\0${this._letterSpacing}\0${this._fontWeight}`;
        if (key === this._layoutKey) return;
        this._layoutKey = key;
        let layout = computeTextLayout(this._overlayEl, this._fontSize);
        if (this._shaper && this._font) {
          const breaks = softBreaks(layout, this._text);
          const known = this._softBreaks?.text === this._text ? this._softBreaks.offsets : [];
          if (breaks.join() !== known.join()) {
            this._softBreaks = {
              text: this._text,
              offsets: breaks
            };
            this._recomputeTimeline();
          }
          const letterSpacingEm = this._fontSize > 0 ? this._letterSpacing / this._fontSize : 0;
          layout = applyShaperPositions(layout, this._overlayEl, this._text, this._fontSize, this._font, this._shaper, this._scheduled, letterSpacingEm);
        }
        this._layout = layout;
      } else {
        this._layoutKey = "";
        this._layout = null;
      }
    }
    _evaluatePlayback() {
      const ready = this._timeControl.mode === "uncontrolled" && !!this._font && this._fontReady && this._shaperReady;
      const reduced = this._motionReduced;
      if (ready && reduced) this._skipToEnd();
      if (ready && this._playing && !reduced) this._startLoop();
      else this._stopLoop();
    }
    _startLoop() {
      if (this._rafId) return;
      this._lastTs = null;
      this._smoothedBoost = 0;
      this._rafId = requestAnimationFrame(this._tick);
    }
    _stopLoop() {
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = 0;
      }
    }
    _tick = (ts) => {
      if (this._destroyed) return;
      if (this._lastTs === null) this._lastTs = ts;
      const dtSec = (ts - this._lastTs) / 1e3;
      this._lastTs = ts;
      const tc = this._timeControl;
      if (tc.mode !== "uncontrolled") return;
      const loop = tc.loop ?? false;
      const totalDur = this._timeline.totalDuration;
      const durationOverride = tc.duration;
      const useDuration = durationOverride !== void 0 && durationOverride > 0;
      if (totalDur === 0 || !loop && this._internalTime >= totalDur) {
        this._internalTime = totalDur;
        this._rafId = requestAnimationFrame(this._tick);
        return;
      }
      if (this._delayRemaining > 0) {
        this._delayRemaining = Math.max(0, this._delayRemaining - dtSec);
        this._rafId = requestAnimationFrame(this._tick);
        return;
      }
      if (this._loopGapRemaining > 0) {
        this._loopGapRemaining = Math.max(0, this._loopGapRemaining - dtSec);
        if (this._loopGapRemaining <= 0) {
          this._internalTime = 0;
          this._prevCompleted = false;
          this._smoothedBoost = 0;
        }
        this._notifyTimeChange();
        this._render();
        this._updateCssProperties();
        this._rafId = requestAnimationFrame(this._tick);
        return;
      }
      let effectiveSpeed;
      if (useDuration) effectiveSpeed = totalDur / durationOverride;
      else {
        const speed = tc.speed ?? 1;
        const catchUp = tc.catchUp ?? 0;
        effectiveSpeed = speed;
        if (catchUp > 0) {
          const remaining = Math.max(0, totalDur - this._internalTime);
          const targetBoost = catchUp * Math.max(0, remaining - 2);
          const attackRate = 4;
          const releaseRate = loop ? 30 : 2;
          const rate = targetBoost > this._smoothedBoost ? attackRate : releaseRate;
          this._smoothedBoost += (targetBoost - this._smoothedBoost) * (1 - Math.exp(-rate * dtSec));
          effectiveSpeed = speed + this._smoothedBoost;
        }
      }
      let next = this._internalTime + dtSec * effectiveSpeed;
      if (next >= totalDur) {
        if (loop) {
          const loopGap = tc.loopGap ?? 0;
          if (loopGap > 0) {
            next = totalDur;
            this._loopGapRemaining = loopGap;
          } else if (this._internalTime < totalDur) next = totalDur;
          else next %= totalDur;
        } else next = totalDur;
        this._smoothedBoost = 0;
      }
      this._internalTime = next;
      this._notifyTimeChange();
      this._checkCompletion();
      this._render();
      this._updateCssProperties();
      this._rafId = requestAnimationFrame(this._tick);
    };
    _notifyTimeChange() {
      const tc = this._timeControl;
      if (tc.mode === "uncontrolled" && tc.onTimeChange) tc.onTimeChange(this.currentTime);
    }
    _checkCompletion() {
      const complete = this.isComplete;
      if (complete && !this._prevCompleted) {
        this._prevCompleted = true;
        this._onComplete?.();
      } else if (!complete) this._prevCompleted = false;
    }
    /**
    * Where the text box sits in the canvas: the default padding plus whatever
    * the canvas box was grown by on the left / top to fit the ink.
    */
    _canvasPadding(fontSize, lineHeight) {
      const padV = Math.max(MIN_PADDING_V_EM * fontSize, (MIN_LINE_HEIGHT_EM * fontSize - lineHeight) / 2);
      return {
        padH: PADDING_H_EM * fontSize + this._canvasOverflow.left,
        padV: padV + this._canvasOverflow.top
      };
    }
    /**
    * Grow the canvas box on whichever side the strokes reach past its default
    * padding — a stem running past its letter's advance (Caveat's d under
    * negative letter-spacing), a wide script flourish, a glow — and shrink it
    * back once they don't. Every glyph counts, drawn yet or not, so the box
    * holds still while the text animates in. Restyles only on change.
    */
    _fitCanvasToInk() {
      const font = this._font;
      const layout = this._layout;
      const fontSize = this._fontSize;
      const cur = this._canvasOverflow;
      let next = NO_OVERFLOW;
      if (font?.glyphData && layout && fontSize) {
        const lineHeight = this._lineHeight;
        const scale = fontSize / font.unitsPerEm;
        const halfLeading = (lineHeight - (font.ascender - font.descender) / font.unitsPerEm * fontSize) / 2;
        const clipText = this._quality?.clipText;
        const strokeScale = typeof clipText === "number" ? clipText : 1;
        const margin = 1;
        const graphemeToLine = /* @__PURE__ */ new Map();
        layout.lines.forEach((line, li) => {
          for (const charIdx of line) graphemeToLine.set(charIdx, li);
        });
        const ink = {
          minX: Infinity,
          minY: Infinity,
          maxX: -Infinity,
          maxY: -Infinity
        };
        for (const entry of this._timeline.entries) {
          if (entry.char === "\n" || !entry.hasGlyph) continue;
          const lineIdx = graphemeToLine.get(entry.graphemeIndex);
          if (lineIdx === void 0) continue;
          const glyph = (entry.glyphId !== void 0 ? font.glyphDataById?.[entry.glyphId] : void 0) ?? lookupGlyphData(font, entry.char);
          const bounds = glyph && glyphInkBounds(glyph);
          if (!bounds) continue;
          const { x, glyphY } = entryOrigin(entry, layout, lineIdx, fontSize, lineHeight, halfLeading);
          const reach = bounds.reach * strokeScale * scale + margin;
          ink.minX = Math.min(ink.minX, x + bounds.minX * scale - reach);
          ink.maxX = Math.max(ink.maxX, x + bounds.maxX * scale + reach);
          ink.minY = Math.min(ink.minY, glyphY + (bounds.minY + font.ascender) * scale - reach);
          ink.maxY = Math.max(ink.maxY, glyphY + (bounds.maxY + font.ascender) * scale + reach);
        }
        const pluginBox = this._pluginBounds(fontSize);
        if (pluginBox) {
          ink.minX = Math.min(ink.minX, pluginBox.minX - 1);
          ink.minY = Math.min(ink.minY, pluginBox.minY - 1);
          ink.maxX = Math.max(ink.maxX, pluginBox.maxX + 1);
          ink.maxY = Math.max(ink.maxY, pluginBox.maxY + 1);
        }
        const { padH, padV } = this._canvasPadding(fontSize, lineHeight);
        const dx = padH - cur.left;
        const dy = padV - cur.top;
        next = inkOverflow({
          minX: ink.minX + dx,
          maxX: ink.maxX + dx,
          minY: ink.minY + dy,
          maxY: ink.maxY + dy
        }, this._canvasEl.offsetWidth - cur.left - cur.right, this._canvasEl.offsetHeight - cur.top - cur.bottom);
      }
      if (next.left === cur.left && next.top === cur.top && next.right === cur.right && next.bottom === cur.bottom) return;
      this._canvasOverflow = next;
      Object.assign(this._canvasEl.style, canvasBoxStyle(next));
    }
    /**
    * The outline of every glyph the text draws, placed as the strokes are
    * (absolute px with the canvas padding), so SVG export can clip to the text
    * without embedding the font. Null unless the shaper provides outlines and
    * every visible character is a shaped glyph of the bundle's font.
    */
    _glyphOutlines(graphemeToLine, padH = 0, padV = 0) {
      const font = this._font;
      const layout = this._layout;
      const fontSize = this._fontSize;
      const shaper = this._shaper;
      const entries = this._timeline.entries;
      if (!font || !layout || !fontSize || !shaper?.glyphPath || drawsFallbackGlyphs(entries)) return null;
      let lines = graphemeToLine;
      if (!lines) {
        lines = new Int32Array(graphemes(this._text).length).fill(-1);
        for (let li = 0; li < layout.lines.length; li++) for (const charIdx of layout.lines[li]) lines[charIdx] = li;
      }
      const lineHeight = this._lineHeight;
      const scale = fontSize / font.unitsPerEm;
      const halfLeading = (lineHeight - (font.ascender - font.descender) / font.unitsPerEm * fontSize) / 2;
      const out = [];
      for (const entry of entries) {
        if (!/\S/u.test(entry.char)) continue;
        if (entry.glyphId === void 0) return null;
        const lineIdx = lines[entry.graphemeIndex] ?? -1;
        if (lineIdx < 0) continue;
        const d = shaper.glyphPath(entry.glyphId);
        if (d === null) return null;
        const { x, glyphY } = entryOrigin(entry, layout, lineIdx, fontSize, lineHeight, halfLeading);
        out.push({
          d,
          x: padH + x,
          y: padV + glyphY + font.ascender * scale,
          scale,
          seed: this._seed + entry.graphemeIndex
        });
      }
      return out;
    }
    /**
    * A `Path2D` per outline for the clip mask. Without an `outline` hook,
    * each outline's own path data in font units, parsed once per shaper and
    * filled under its glyph's transform (`placed: false`). With one, flattened
    * as finely as the strokes are subdivided (`segmentLengthFU`), placed in
    * text-box px and reshaped by the hooks.
    */
    _outlinePaths(outlines, segmentLengthFU, ascender, fontSize, textBox) {
      const plugins = this._allPlugins();
      const { steps, key: stepKey } = shapeSteps(this._steps.steps);
      const reshape = outlineWith(plugins, this._reportPluginError, steps);
      const step = reshape ? segmentLengthFU : 0;
      const key = reshape ? plugins : null;
      if (this._maskPaths.shaper !== this._shaper || this._maskPaths.plugins !== key || this._maskPaths.step !== step) this._maskPaths = {
        shaper: this._shaper,
        plugins: key,
        step,
        paths: /* @__PURE__ */ new Map()
      };
      const cache2 = this._maskPaths.paths;
      return outlines.map((g) => {
        if (!reshape) {
          let path2 = cache2.get(g.d);
          if (!path2) cache2.set(g.d, path2 = new Path2D(g.d));
          return {
            path: path2,
            placed: false
          };
        }
        const seed = g.seed ?? 0;
        const id = `${stepKey}|${seed}|${g.x}|${g.y}|${g.scale}|${textBox.minX},${textBox.minY},${textBox.maxX},${textBox.maxY}|${g.d}`;
        let path = cache2.get(id);
        if (!path) {
          path = new Path2D();
          for (const out of this._reshapedContours(g, segmentLengthFU, ascender, fontSize, textBox, reshape)) {
            for (let i = 0; i < out.length; i++) if (i === 0) path.moveTo(out[i].x, out[i].y);
            else path.lineTo(out[i].x, out[i].y);
            path.closePath();
          }
          cache2.set(id, path);
        }
        return {
          path,
          placed: true
        };
      });
    }
    /** An outline's contours, flattened as finely as the strokes are subdivided, placed in px and reshaped by the `outline` hooks. */
    _reshapedContours(g, segmentLengthFU, ascender, fontSize, textBox, reshape) {
      const place = {
        x: g.x,
        y: g.y - ascender * g.scale,
        scale: g.scale,
        ascender
      };
      return flattenPath(g.d, segmentLengthFU).map((contour) => {
        const pts = [];
        for (let i = 0; i < contour.length; i += 2) pts.push({
          x: g.x + contour[i] * g.scale,
          y: g.y - contour[i + 1] * g.scale
        });
        return reshape(pts, {
          place,
          seed: g.seed ?? 0,
          fontSize,
          textBox
        });
      });
    }
    /**
    * The stroke subdivision threshold in font units — Infinity for the raw
    * polyline. It collapses every input that matters (segmentSize in CSS px,
    * fontSize, unitsPerEm, whether the ink varies along a stroke) into one value.
    */
    _subdivision(scale) {
      const varies = this._pressure > 0 || this._plugins.some((p) => p.geometry || p.paint);
      const smoothing = this._quality?.smoothing === true;
      const resolvedSegmentSize = this._quality?.segmentSize ?? (varies || smoothing ? 2 : void 0);
      return {
        maxSegLenFU: resolvedSegmentSize != null ? resolvedSegmentSize / scale : Infinity,
        smoothing
      };
    }
    /**
    * Every stroke placed in the current layout (see `placeStrokes`) and
    * reshaped by the plugins' `geometry` (the pressure step's first),
    * memoized for everything that moves or reshapes the ink: the strokes, the
    * layout, font size and line height, the plugins, quality (subdivision,
    * clip-to-text width) and the seed.
    */
    _placedStrokes(steps = this._steps.steps) {
      const shaped = this._shapedStrokes(steps);
      const timeline = this._timeline;
      if (timeline === this._scheduled) return shaped;
      let timed = this._timedPlaced.get(shaped);
      if (timed?.timeline !== timeline) {
        const byId = new Map(this._strokesOf(timeline).map((s) => [s.id, s]));
        const list = shaped.map((s) => {
          const t = byId.get(s.id);
          return t && (t.start !== s.start || t.duration !== s.duration || t.entry !== s.entry) ? {
            ...s,
            start: t.start,
            duration: t.duration,
            entry: t.entry
          } : s;
        });
        this._timedPlaced.set(shaped, timed = {
          timeline,
          list
        });
      }
      return timed.list;
    }
    /** The strokes placed and shaped (see `_placedStrokes`), at the times they're scheduled for. */
    _shapedStrokes(steps) {
      const font = this._font;
      const layout = this._layout;
      const fontSize = this._fontSize;
      if (!font?.glyphData || !layout || !fontSize) return [];
      const strokes = this._strokesOf(this._scheduled);
      const lineHeight = this._lineHeight;
      const plugins = this._allPlugins();
      const deps = [
        strokes,
        layout,
        fontSize,
        lineHeight,
        plugins,
        this._quality,
        this._seed
      ];
      if (!this._placed?.deps.every((d, i) => d === deps[i])) this._placed = {
        deps,
        byStep: /* @__PURE__ */ new Map()
      };
      const byStep = this._placed.byStep;
      const shaping = shapeSteps(steps);
      const stepKey = shaping.key;
      const cached = byStep.get(stepKey);
      if (cached) return cached;
      const scale = fontSize / font.unitsPerEm;
      const halfLeading = (lineHeight - (font.ascender - font.descender) / font.unitsPerEm * fontSize) / 2;
      const graphemeToLine = /* @__PURE__ */ new Map();
      layout.lines.forEach((line, li) => {
        for (const charIdx of line) graphemeToLine.set(charIdx, li);
      });
      const entries = this._scheduled.entries;
      const random = (key) => seededRandom(this._seed, key);
      const list = placeStrokes(strokes, {
        reshape: reshapeWith(plugins, {
          fontSize,
          random,
          textBox: this._textBox(layout, fontSize, lineHeight)
        }, this._reportPluginError, shaping.steps),
        getSubdivided: this._subdivider(font, scale),
        placeEntry: (ei) => {
          const entry = entries[ei];
          const lineIdx = graphemeToLine.get(entry.graphemeIndex);
          if (lineIdx === void 0) return null;
          const { x, glyphY } = entryOrigin(entry, layout, lineIdx, fontSize, lineHeight, halfLeading);
          return {
            x,
            y: glyphY,
            scale,
            ascender: font.ascender,
            seed: this._seed + entry.graphemeIndex
          };
        }
      });
      byStep.set(stepKey, list);
      return list;
    }
    /** The clock plugin steps run on: the time in controlled mode (so a video draws the same every time), seconds since the engine started otherwise. */
    _stepClock() {
      if (this._timeControl.mode === "controlled") return this.currentTime;
      return ((typeof performance !== "undefined" ? performance.now() : 0) - this._clockOrigin) / 1e3;
    }
    /** Each stepped plugin's drawing now — the first of each under reduced motion. */
    _stepsNow() {
      return pluginStepsAt(this._allPlugins(), this._motionReduced ? 0 : this._stepClock());
    }
    /**
    * Run the idle loop while a plugin's steps should cycle on their own: some
    * plugin asks for it (`steps.idle`), time isn't controlled, motion isn't
    * reduced, and the canvas is on screen — the steps' clock runs on
    * regardless, so it picks up where it would be. It redraws only when the
    * drawing changes.
    */
    _updateIdleLoop() {
      const want = !this._destroyed && this._onScreen && this._timeControl.mode !== "controlled" && !this._motionReduced && steppedPlugins(this._allPlugins()).some((s) => s.steps.idle);
      if (want && !this._idleRafId) this._idleRafId = requestAnimationFrame(this._idleTick);
      else if (!want && this._idleRafId) {
        cancelAnimationFrame(this._idleRafId);
        this._idleRafId = 0;
      }
    }
    _onIntersect = (entries) => {
      const entry = entries[entries.length - 1];
      if (!entry || entry.isIntersecting === this._onScreen) return;
      this._onScreen = entry.isIntersecting;
      this._updateIdleLoop();
    };
    _idleTick = () => {
      this._idleRafId = 0;
      if (this._destroyed) return;
      if (this._stepsNow().key !== this._steps.key) this._render();
      this._updateIdleLoop();
    };
    /** The pressure step, then the user's plugins: every plugin the engine runs, in order. */
    _allPlugins() {
      const cached = this._allPluginsCache;
      if (cached?.pressure === this._pressure && cached.user === this._plugins) return cached.list;
      const list = [pressurePlugin(this._pressure), ...this._plugins];
      this._allPluginsCache = {
        pressure: this._pressure,
        user: this._plugins,
        list
      };
      return list;
    }
    /**
    * Take `specs` as the `plugins` option: resolve its named entries through
    * the registry, and listen for registrations while it names any, so a name
    * registered later (or again) is picked up. Whether the plugins changed.
    */
    _setPlugins(specs) {
      this._pluginSpecs = specs;
      const named = specs.some((s) => typeof s === "string" || Array.isArray(s));
      if (named && !this._offRegistry) this._offRegistry = onPluginRegistered((names) => {
        if (this._destroyed || !namesAny(this._pluginSpecs, names)) return;
        if (this._setPlugins(this._pluginSpecs)) {
          this._render();
          this._updateIdleLoop();
        }
      });
      else if (!named && this._offRegistry) {
        this._offRegistry();
        this._offRegistry = null;
      }
      const { plugins } = this._pluginResolver.resolve(specs);
      const prev = this._plugins;
      if (plugins.length === prev.length && plugins.every((p, i) => p === prev[i])) return false;
      this._plugins = plugins;
      syncAttachments(this._attached, plugins, this._attachContext, this._reportPluginError);
      return true;
    }
    /** The box a placed stroke's ink covers, worked out once per placement. */
    _inkBox(stroke) {
      let box = this._inkBoxes.get(stroke.path);
      if (box === void 0) this._inkBoxes.set(stroke.path, box = strokeInkBounds(stroke));
      return box;
    }
    /** Report a plugin hook that threw — once per plugin and hook, not every frame. */
    /** What an attached plugin's `attach` gets: a redraw that stops working once it's detached. */
    _attachContext = (attachment) => ({ redraw: () => {
      if (!attachment.live || this._destroyed || this._redrawRafId) return;
      this._redrawRafId = requestAnimationFrame(() => {
        this._redrawRafId = 0;
        if (!this._destroyed && !this._rafId) this._render();
      });
    } });
    _reportPluginError = (plugin, hook, error) => {
      const key = `${plugin.name}:${hook}`;
      if (this._pluginErrors.has(key)) return;
      this._pluginErrors.add(key);
      console.error(`[tegaki] plugin "${plugin.name}" threw in ${hook}:`, error);
    };
    /** Run a plugin hook. One that throws is reported once and doesn't stop the render. */
    _runHook(plugin, hook, fn) {
      try {
        fn();
      } catch (error) {
        this._reportPluginError(plugin, hook, error);
      }
    }
    /**
    * The box the ink covers once drawn, as the plugins reshape it, together
    * with the plugins' `bounds`, in text-box px; null with no strokes.
    */
    _pluginBounds(fontSize) {
      const plugins = this._allPlugins();
      this._placedStrokes();
      const placed = this._placed;
      if (!placed) return null;
      const cached = this._pluginBoundsCache;
      if (cached?.placed === placed && cached.plugins === plugins) return cached.box;
      const boxes = [];
      for (const steps of allPluginSteps(plugins)) {
        const strokes = this._placedStrokes(steps);
        for (const stroke of strokes) boxes.push(strokeInkBounds(stroke));
        for (const plugin of plugins) if (plugin.bounds) this._runHook(plugin, "bounds", () => boxes.push(plugin.bounds({
          strokes,
          fontSize
        })));
      }
      const box = unionBoxes(boxes);
      this._pluginBoundsCache = {
        placed,
        plugins,
        box
      };
      return box;
    }
    /** The box the text's lines fill, in text-box px — what `globalGradient` spans. */
    _textBox(layout, fontSize, lineHeight) {
      const cached = this._textBoxCache;
      if (cached?.layout === layout && cached.fontSize === fontSize && cached.lineHeight === lineHeight) return cached.box;
      const b = computeLayoutBbox(layout, fontSize, lineHeight);
      const box = {
        minX: b.x,
        minY: b.y,
        maxX: b.x + b.width,
        maxY: b.y + b.height
      };
      this._textBoxCache = {
        layout,
        fontSize,
        lineHeight,
        box
      };
      return box;
    }
    /** Hand the finished ink to every `ink` hook (a copy to read, the canvas to draw on). */
    _renderInk(ctx, plugins, fontSize, color, clipped, bounds, frame) {
      const steps = this._steps.steps;
      const context = {
        ctx,
        bounds,
        fontSize,
        color,
        clipped,
        frame,
        random: (key) => seededRandom(this._seed, key),
        step: 0
      };
      for (const plugin of plugins) {
        if (!plugin.ink) continue;
        context.step = steps.get(plugin) ?? 0;
        ctx.save();
        this._runHook(plugin, "ink", () => plugin.ink(context));
        ctx.restore();
      }
    }
    /**
    * Paint the plugins' underlays (on a canvas of their own, laid under the
    * finished ink, so clip-to-text doesn't cut them) and overlays, then hand
    * the frame to every `onFrame`. `ctx` is in text-box px.
    */
    _renderPlugins(ctx, plugins, frame, fontSize, color, clipped) {
      const steps = this._steps.steps;
      const paint = {
        ctx,
        frame,
        fontSize,
        color,
        clipped,
        random: (key) => seededRandom(this._seed, key),
        step: 0
      };
      if (plugins.some((p) => p.underlay)) {
        const canvas = this._canvasEl;
        if (!this._underlayCanvas) this._underlayCanvas = document.createElement("canvas");
        const under = this._underlayCanvas;
        if (under.width !== canvas.width || under.height !== canvas.height) {
          under.width = canvas.width;
          under.height = canvas.height;
        }
        const uctx = under.getContext("2d");
        uctx.setTransform(1, 0, 0, 1, 0, 0);
        uctx.clearRect(0, 0, under.width, under.height);
        uctx.setTransform(ctx.getTransform());
        for (const plugin of plugins) {
          if (!plugin.underlay) continue;
          uctx.save();
          this._runHook(plugin, "underlay", () => plugin.underlay({
            ...paint,
            ctx: uctx,
            step: steps.get(plugin) ?? 0
          }));
          uctx.restore();
        }
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "destination-over";
        ctx.drawImage(under, 0, 0);
        ctx.restore();
      }
      for (const plugin of plugins) {
        if (!plugin.overlay) continue;
        ctx.save();
        this._runHook(plugin, "overlay", () => plugin.overlay({
          ...paint,
          step: steps.get(plugin) ?? 0
        }));
        ctx.restore();
      }
      const prev = this._prevFrame;
      for (const plugin of plugins) if (plugin.onFrame) this._runHook(plugin, "onFrame", () => plugin.onFrame(frame, prev));
      this._prevFrame = frame;
    }
    /**
    * The engine's cached stroke subdivision at `scale`. `maxSegLenFU` (see
    * `_subdivision`), the subdivision threshold in font units, collapses every input that matters (segmentSize in CSS px,
    * fontSize, unitsPerEm, whether the ink varies along a stroke) into a single
    * value, so the cache key is just (font family, maxSegLenFU, smoothing).
    * When anything that affects subdivision changes, the key changes and the
    * WeakMap is swapped out.
    */
    _subdivider(font, scale) {
      const { maxSegLenFU, smoothing } = this._subdivision(scale);
      const cacheKey = `${font.family}|${maxSegLenFU}|${smoothing ? "s" : "l"}`;
      if (cacheKey !== this._strokeCacheKey) {
        this._strokeCache = /* @__PURE__ */ new WeakMap();
        this._strokeCacheKey = cacheKey;
      }
      const strokeCache = this._strokeCache;
      return (stroke) => {
        let sub = strokeCache.get(stroke);
        if (!sub) {
          sub = subdivideStroke(stroke, maxSegLenFU, smoothing);
          strokeCache.set(stroke, sub);
        }
        return sub;
      };
    }
    _render() {
      this._timelineChanged();
      const canvas = this._canvasEl;
      const font = this._font;
      const layout = this._layout;
      const fontSize = this._fontSize;
      const effectiveDpr = (window.devicePixelRatio || 1) * Math.max(this._quality?.pixelRatio ?? 1, 0);
      this._steps = this._stepsNow();
      this._fitCanvasToInk();
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      if (canvas.width !== Math.round(w * effectiveDpr) || canvas.height !== Math.round(h * effectiveDpr)) {
        canvas.width = Math.round(w * effectiveDpr);
        canvas.height = Math.round(h * effectiveDpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(effectiveDpr, 0, 0, effectiveDpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (!font?.glyphData || !layout || !fontSize) return;
      const lineHeight = this._lineHeight;
      const { padH, padV } = this._canvasPadding(fontSize, lineHeight);
      ctx.translate(padH, padV);
      const color = this._currentColor || "black";
      const halfLeading = (lineHeight - (font.ascender - font.descender) / font.unitsPerEm * fontSize) / 2;
      const characters = graphemes(this._text);
      const currentTime = this.currentTime;
      const scale = fontSize / font.unitsPerEm;
      const { maxSegLenFU } = this._subdivision(scale);
      const clipText = this._quality?.clipText;
      const plugins = this._allPlugins();
      const random = (key) => seededRandom(this._seed, key);
      const frame = sampleFrame(this._placedStrokes(), currentTime, this._timing);
      const strokes = frame.strokes;
      const widen = typeof clipText === "number" && clipText !== 1 ? clipText : 1;
      const painter = widen === 1 ? paintStroke : (s) => paintStroke(s.ctx === ctx && s.stroke.state !== "pending" ? {
        ...s,
        stroke: {
          ...s.stroke,
          path: this._widened(s.stroke.path, widen)
        }
      } : s);
      const paint = paintWith(plugins, this._reportPluginError, painter, this._steps.steps);
      const ahead = this._plugins.some(paintsAhead);
      let unclipped = ctx;
      if (clipText && ahead) {
        if (!this._unclippedCanvas) this._unclippedCanvas = document.createElement("canvas");
        const layer = this._unclippedCanvas;
        if (layer.width !== canvas.width || layer.height !== canvas.height) {
          layer.width = canvas.width;
          layer.height = canvas.height;
        }
        const lctx = layer.getContext("2d");
        lctx.setTransform(1, 0, 0, 1, 0, 0);
        lctx.clearRect(0, 0, layer.width, layer.height);
        lctx.setTransform(ctx.getTransform());
        unclipped = lctx;
      }
      const textBox = this._textBox(layout, fontSize, lineHeight);
      const clipped = !!clipText;
      const inkBoxes = [];
      const graphemeToLine = new Int32Array(characters.length).fill(-1);
      for (let li = 0; li < layout.lines.length; li++) {
        const lineIndices = layout.lines[li];
        for (const charIdx of lineIndices) graphemeToLine[charIdx] = li;
      }
      const fallbackClips = this._fallbackRunClips(layout, characters, graphemeToLine, fontSize);
      let si = 0;
      for (let ei = 0; ei < this._timeline.entries.length; ei++) {
        const entry = this._timeline.entries[ei];
        if (entry.char === "\n") continue;
        const lineIdx = graphemeToLine[entry.graphemeIndex] ?? -1;
        if (lineIdx < 0) continue;
        if (entry.hasGlyph) {
          while (si < strokes.length && strokes[si].entryIndex < ei) si++;
          for (; si < strokes.length && strokes[si].entryIndex === ei; si++) {
            const stroke = strokes[si];
            if (stroke.state === "pending" && !ahead) continue;
            paint({
              ctx,
              unclipped,
              stroke,
              style: color,
              lineCap: font.lineCap,
              color,
              clipped,
              fontSize,
              textBox,
              frame,
              random
            });
            if (stroke.state !== "pending" || ahead) inkBoxes.push(this._inkBox(stroke));
          }
        } else if (currentTime >= entry.offset + entry.duration) {
          const { x, y } = entryOrigin(entry, layout, lineIdx, fontSize, lineHeight, halfLeading);
          const baseline = y + halfLeading + font.ascender / font.unitsPerEm * fontSize;
          const clip = fallbackClips.get(ei);
          if (clip === null) continue;
          if (clip) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(clip.left, -1e6, clip.right - clip.left, 2 * CLIP_REACH);
            ctx.clip();
          }
          drawFallbackGlyph(ctx, clip?.text ?? entry.char, clip?.x ?? x, baseline, fontSize, cssFontFamily(font, this._fallbackFont), color, clip?.direction ?? layout.direction ?? "ltr", font.weight);
          if (clip) ctx.restore();
          inkBoxes.push(textBox);
        }
      }
      const drawn = unionBoxes(inkBoxes);
      if (clipText) {
        if (!this._maskCanvas) this._maskCanvas = document.createElement("canvas");
        const maskCanvas = this._maskCanvas;
        const maskKey = [
          canvas.width,
          canvas.height,
          effectiveDpr,
          padH,
          padV,
          layout,
          this._timeline,
          font,
          fontSize,
          lineHeight,
          this._letterSpacing,
          this._fallbackFont,
          this._shaper,
          plugins,
          maxSegLenFU,
          document.fonts?.status,
          shapeSteps(this._steps.steps).key
        ];
        const lastKey = this._maskKey;
        if (!lastKey || lastKey.length !== maskKey.length || maskKey.some((v, i) => v !== lastKey[i])) {
          this._maskKey = maskKey;
          if (maskCanvas.width !== canvas.width || maskCanvas.height !== canvas.height) {
            maskCanvas.width = canvas.width;
            maskCanvas.height = canvas.height;
          }
          const maskCtx = maskCanvas.getContext("2d");
          maskCtx.setTransform(effectiveDpr, 0, 0, effectiveDpr, 0, 0);
          maskCtx.clearRect(0, 0, w, h);
          maskCtx.translate(padH, padV);
          const outlines = this._glyphOutlines(graphemeToLine);
          if (outlines) {
            const paths = this._outlinePaths(outlines, maxSegLenFU, font.ascender, fontSize, textBox);
            for (let i = 0; i < outlines.length; i++) {
              const g = outlines[i];
              const { path, placed } = paths[i];
              if (placed) {
                maskCtx.fill(path);
                continue;
              }
              maskCtx.save();
              maskCtx.translate(g.x, g.y);
              maskCtx.scale(g.scale, -g.scale);
              maskCtx.fill(path);
              maskCtx.restore();
            }
          }
          maskCtx.font = `${font.weight ?? 400} ${fontSize}px ${cssFontFamily(font, this._fallbackFont)}`;
          maskCtx.textBaseline = "alphabetic";
          maskCtx.textAlign = "left";
          if ("letterSpacing" in maskCtx) maskCtx.letterSpacing = `${this._letterSpacing}px`;
          let clipY = 0;
          for (let li = 0; !outlines && li < layout.lines.length; li++) {
            const baseline = clipY + halfLeading + font.ascender / font.unitsPerEm * fontSize;
            for (const word of lineWords(layout, characters, li)) {
              maskCtx.direction = word.direction;
              maskCtx.fillText(word.text, word.leftEm * fontSize, baseline);
            }
            clipY += lineHeight;
          }
        }
        const region = ahead ? {
          minX: -padH,
          minY: -padV,
          maxX: w - padH,
          maxY: h - padV
        } : expandBox(drawn, 0.05 * fontSize);
        if (region) {
          const m = ctx.getTransform();
          const x0 = Math.max(0, Math.floor(m.a * region.minX + m.e) - 1);
          const y0 = Math.max(0, Math.floor(m.d * region.minY + m.f) - 1);
          const x1 = Math.min(canvas.width, Math.ceil(m.a * region.maxX + m.e) + 1);
          const y1 = Math.min(canvas.height, Math.ceil(m.d * region.maxY + m.f) + 1);
          if (x1 > x0 && y1 > y0) {
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.beginPath();
            ctx.rect(x0, y0, x1 - x0, y1 - y0);
            ctx.clip();
            ctx.globalCompositeOperation = "destination-in";
            ctx.drawImage(maskCanvas, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
            ctx.restore();
          }
        }
      }
      if (unclipped !== ctx) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = "destination-over";
        ctx.drawImage(unclipped.canvas, 0, 0);
        ctx.restore();
      }
      if (plugins.some((p) => p.ink)) this._renderInk(ctx, plugins, fontSize, color, clipped, drawn, frame);
      if (plugins.some((p) => p.underlay || p.overlay || p.onFrame)) this._renderPlugins(ctx, plugins, frame, fontSize, color, clipped);
    }
  };

  // node_modules/tegaki/dist/fonts/caveat/bundle.mjs
  function decodeGlyphData(json) {
    const [strokes, ...tables] = JSON.parse(json);
    function points(data) {
      if (!data.length || Array.isArray(data[0])) return data;
      const result = new Array(data.length / 3);
      let x = data[0], y = data[1], width = data[2], dx = 0, dy = 0;
      result[0] = [
        x / 100,
        y / 100,
        width / 100
      ];
      for (let i = 3; i < data.length; i += 3) {
        dx += data[i];
        dy += data[i + 1];
        x += dx;
        y += dy;
        width += data[i + 2];
        result[i / 3] = [
          x / 100,
          y / 100,
          width / 100
        ];
      }
      return result;
    }
    function rows(data, scales) {
      if (!data.length || Array.isArray(data[0])) return data;
      const previous = scales.map(() => 0);
      const result = new Array(data.length / scales.length);
      for (let i = 0, k = 0; i < result.length; i++) {
        const row = new Array(scales.length);
        for (let j = 0; j < scales.length; j++) {
          previous[j] += data[k++];
          row[j] = previous[j] / scales[j];
        }
        result[i] = row;
      }
      return result;
    }
    const nibScales = [
      1,
      100,
      100,
      100,
      100,
      1e3
    ];
    for (const stroke of strokes) {
      stroke.p = points(stroke.p);
      if (stroke.n) stroke.n = rows(stroke.n, nibScales);
    }
    for (const table of tables) for (const glyph of Object.values(table)) glyph.s = glyph.s.map((index) => strokes[index]);
    return tables;
  }
  var [glyphData, glyphDataById] = /* @__PURE__ */ decodeGlyphData('[[{"p":[35027,-48331,6368,-1012,-45,-211,-888,921,-732,-178,502,-315,-733,1220,15,-1532,2668,-66,2960,-3030,75,286,187,432,-654,1320,-76,77,1358,-437,1519,-421,302,961,906,-792,47,-3381,-169,315,-172,-32,938,456,-7,-331,-1186,-26,157,-496,520,910,-464,1400,-482,-1095,-641,-807,-76,-126,2969,-3114,-20,-2244,1048,-383,-1368,1650,50,-623,932,271,738,-1396,100,-904,1119,-461,291,-434,-202,1970,-3866,285,-120,-1814,-418,-1227,-637,1069,-753,4583,-105,-569,254,-428,-253,667,-234,-114,502,254,32,232,-226,-25,-386,2556,-1288,789,214,156,564,-8,-122,368,265,-1224,755,360,1908,-1153,-2053],"d":0,"a":0.393,"n":[35,1712,-231,7251,4554,-134,4,-2459,2613,-2258,-764,2009]},{"p":[19538,-34281,5649,7497,-5224,-305,-202,-2,479,-2342,1963,525,-2940,2102,59,2033,-675,803,-3052,759,-1041,-341,323,-1981,672,1552,-2930,-351,389,-1258,-1948,-2374,1258,-351,389,2930,672,1552,1981,-296,357,1041,-172,3641,-1372,-6536,19522,-652,4660,-15551,423,1192,-1286,-225,868,-3851,-482,889,-3335,-411],"d":0,"a":0.31,"n":[7,-457,-817,3967,3351,-2080,4,0,0,0,0,0,8,1095,2281,-774,-656,3240]},{"p":[24267,-45558,5333,446,-201,530,1445,-657,455,310,-370,-65,1236,-102,-25,-453,1048,-39,1818,1101,-298,-3549,-174,-593,763,832,-1104,-1232,-327,-140,-237,454,477,-516,-744,634,-306,825,654,-987,1144,241,-236,-522,162,-1370,1528,-804,-699,-378,610,-3032,3586,-742,-2573,2960,402,8420,-8878,730,281,543,-60,402,29,2968,1673,-1088,-3044,1397,-690,-225,7213,-2489,-719,-5659,2248,243,-3476,496,-630,198,-117,-19,1080,-497,174,991,706,-811,-1460,158,-239,676,828,-2470],"d":0,"a":0.342,"n":[0,-1832,-604,3857,2400,-2823,21,-1186,1230,2307,3195,5760]},{"p":[23852,-47931,5035,651,-322,797,3048,-1481,205,3872,814,-681,-2016,1208,-85,-1998,699,-593,-2052,68,-229,-676,176,121,-487,28,321,-571,1016,1170,-1798,325,-446,-820,-485,-176,-3355,1699,0,-129,160,670,2401,-1154,881,1931,-2183,-1226,1999,-568,0,1692,-501,1193,-380,527,-358,1877,1268,-1173,-1623,-868,1,534,623,-865,-599,-431,-66,744,549,-168,-36,570,-196,-113,854,389,-1449,-459,107,-629,228,314,-1215,783,549,-476,-1035,222,-1014,41,73,-742,-355,-13,-1462,-203,-110,489,-854,-101,2209,-732,-264,-1471,-525,-585,1779,-123,-736],"d":0,"a":0.376,"n":[0,-1476,-634,3213,3021,-2736,15,-378,93,649,-427,-122,1,0,0,0,0,0]},{"p":[35007,-53011,4914,-919,1472,584,-2901,3683,-265,-999,2156,-70,2128,-2167,-673,857,-458,764,1831,-2989,-229,638,-168,-133,205,-556,88,1002,-244,472,35,-678,94,2516,-758,83,-1418,-113,-189,756,401,111,-2369,650,2009,-305,169,-2202,-362,-2240,100,304,470,-849,7146,-15692,219,-6977,14038,-255,-2336,6048,255,-6977,14038,-219,7146,-15692,849,-2673,8345,-529,1008,74,-921,2203,-6349,488,556,-2071,689],"d":0,"a":0.417,"n":[0,703,-1474,3265,2211,-1126,19,-1073,-188,140,-153,-664,7,-82,3525,430,1053,3599]},{"p":[46666,-51471,4107,-1065,-666,890,-11,308,309,-3999,419,515,768,1083,193,936,763,72,1420,-345,-166,-324,865,-14,-249,397,-770,1920,-1764,39,-248,2032,1166,740,-1898,1459,1800,91,-1822,-859,-1088,-287,3814,167,-817,-1495,372,-442,-98,1061,-29,-907,210,-135,-881,-134,-146,191,2395,-45,-1503,-408,622,-845,647,627,-320,-1932,-23,-3121,1875,373,-487,-1360,101,836,-1494,-12,-206,-850,-50,1250,-989,-386,1125,-494,-631,934,-153,-1037,-473,-253,252],"d":0,"a":0.316,"n":[0,717,1235,2856,2464,1045,11,-2987,-924,1727,1046,1960,19,1436,-1587,-1534,-1162,-5155]},{"p":[42132,-49816,6486,-708,2,-572,-1613,412,-209,-2277,1998,110,154,1109,-228,2502,-1720,120,-2706,3766,-482,3255,-3689,-88,362,96,150,11,1693,1148,-482,-2176,-1531,-388,1375,-272,514,1867,-130,138,1575,-82,1497,-3475,-522,485,-537,152,245,-1178,-15,958,85,639,289,-541,586,169,-785,-36,683,-757,231,-310,38,-492,3449,-2864,478,-5121,2739,-430,1603,-1213,141,1069,-2260,-278,-1503,742,258,-1829,1805,-426,-358,-301,-253,-601,-265,-399,45,1294,-603,-191,248,-70,-288,283,283,-774,-345,1240,-699,487,134,-396,320,732,-2541,1192,113,2624,45,-861,223,-380,89,819,-675,389,64,-282,2600],"d":0,"a":0.41,"n":[0,1004,698,5689,5189,607]},{"p":[45166,-53034,4517,924,1099,125,-260,485,322,-573,194,975,-854,34,-83,-2265,2495,-882,842,-889,234,-3443,4991,-403,739,-714,872,-2158,5892,-401,6211,-11085,338,168,80,544,648,-1203,378,686,-31,-205],"d":0,"a":0.197,"n":[13,2317,198,4652,3798,85]},{"p":[26168,-49650,5428,1996,-680,239,2321,-851,-357,2594,-345,-673,-3905,1660,-153,-1462,426,123,-320,499,-90],"d":0.347,"a":0.066},{"p":[20197,-27872,0,2526,282,3812,-1863,-34,360,5216,385,1213,-734,-665,4,-1540,1483,-459,-1387,-104,-369,-2218,-1347,0],"d":0.563,"a":0.069,"n":[2,-1594,-265,3232,1877,-2977,5,1930,1071,796,1772,4153]},{"p":[48282,-38145,5152,-1992,1680,-185,-1104,387,69,942,-998,-252,1479,-880,686,52,-147,25,-227,-4,1243,-179,169,411,-729,565,-1059,866,-439,-143,-3470,1389,-224,1909,319,-76,2054,-1363,192,-1031,921,-354,-1966,3254,221,2303,-3518,-290,-101,214,-250,-291,1389,639,-829,1467,123,826,190,-58,1278,-1629,-34,1052,-706,-308,791,-970,-151,-502,-1009,-34,763,-407,23,2206,-1382,7,-1963,428,19,-96,238,626,135,-520,-63,-1193,756,523,1406,-1984,-373,-98,-1094,-398,-1292,1243,252,-1258,-1389,-755,-585,1326,-107,-1722,-2413,40,309,1773,291,-928,-1155,-315,1873,2757,-1015,326,-121,266,25,429,-544,-230,-1538,385,758,1695,642,312,-237,516,294,-595,267,1035,-1687,65,393,975,318,-109,1110,406,1243,240,66,1992,1430,-1265,-135,714,-164,42,803,-236,-1741,230,-285,-1599,-418,297,-502,1124,788,-732,-461,-67,-470,-442,8,-989,251,-409],"d":0,"a":0.524},{"p":[37324,-32298,9141,-1765,-88,-3002,383,207,85,45,169,-593,-752,15,-274,-538,-499,-395,1097,-503,-169,56,-535,-160,838,322,53,-81,-1039,290,775,-681,563,1670,-1495,-13,520,1069,48,-1546,2259,-21,25,-564,-828,146,425,1,224,201,159,-278,378,710,-93,-138,102,2088,-1194,143,-520,772,121,1297,150,-511,-1287,748,-270,-860,401,-80,119,761,-281,-453,318,-79,-340,246,256,-672,-634,423,-365,126,97,-1342,1931,1053,-3142,3108,-18,1878,-2407,1144,1268,1822,-2266,786,-3288,-357,-2413,6535,-518,2081,-4877,28,311,-45,330,499,-1062,498,601,-445,466,194,-1286,1689,-869,-54,-851,52,-132,-1412],"d":0,"a":0.354,"n":[39,2362,-950,5092,3404,-383,2,-2325,2042,-257,837,1920]},{"p":[7548,1067,4458,213,-451,985,532,-1061,406,2624,-5068,165,-745,746,-693,-1271,3682,423,1174,-2765,131,-1565,3097,288,217,-95,843,220,493,148,197,-1226,-899,197,-950,-415,1267,-2146,9,-422,1520,113,-1911,3298,430,5721,-10041,-208,-1209,3715,540,-3430,5208,443,-527,1433,321,-547,489,-860,1800,1566,-572,-1685,-16,20,-752,180,63,-1222,13377,-14,-256,-1487,145,618,-7848,442,318,2019,-403,64,1146,-213,307,-1841,353],"d":0,"a":0.469,"n":[0,450,1621,3364,2006,1300,28,1064,-123,895,896,-520]},{"p":[23896,-26988,8329,1540,656,-3078,854,-554,97,3958,-981,88,1378,-268,918,-5689,1500,-1011,-464,-136,33,116,73,2254],"d":0.619,"a":0.079},{"p":[11443,-4043,5190,186,-1758,1433,-12,1258,60,921,-2046,-222,4880,-13837,-187,-4319,12664,313,1878,-5679,-506,3192,-6643,-92,-5785,14013,108,-179,667,523,-35,-1487,-46,-422,1764,973,1539,74,-715,-900,800,-633,416,-83,-287,865,-260,124,601,392,-267,1696,660,-622,-1834,382,-370,-1269,-9,-16,232,848,170,-551,867,412,-1262,977,957,-2690,1792,-43,-2986,2048,-719,-208,-1808,-1356,4886,-4073,-167,537,-6,2986],"d":0,"a":0.389,"n":[0,348,1809,3685,3114,1381,11,-1719,-2291,2994,282,-4185]},{"p":[22009,-30484,8208,1608,443,-2747,558,-462,53,4166,-1263,-74,-2564,682,356,244,1264,-420,5,804,-120,33,1125,441,-2137,-563,293,-846,-153,88,-263,1239,379,-1146,1082,-399,-1002,525,-388,539,-3237,-364,-1233,1967,226,-1183,471,631,25,-1318,-149,272,-821,-98,-103,-457,-221,-244,-404,-233,-1677,-487,-298,1147,-1085,-136,829,-941,-392,-456,-1365,-255],"d":0.539,"a":0.288},{"p":[46620,-43194,5651,399,-502,684,1420,-2144,495,1028,-3631,-147,-2030,1910,17,-689,1093,-604,-835,1044,-389,-228,980,-155,-735,218,-55,101,732,196,-355,540,459,-73,612,134,-2691,2329,-18,-569,1549,492,-2148,4958,-286,2824,-2570,-283,2339,-2524,-26,221,383,65,1164,-1997,503,-518,2551,-5,783,1022,-146,775,76,30,291,-3718,-89,581,480,-165,1206,-352,-843,-535,-2076,-179,1060,-297,258,287,-1038,5,2786,-1662,-207,572,-1157,-815,-3146,1116,-423,-600,153,58,-978,657,-685,-163,51,-1583],"d":0,"a":0.463,"n":[0,-1784,-253,3604,2543,-3001]},{"p":[29771,-51161,5496,-3376,9155,51,-380,2122,-427,1667,-4769,83,936,-3340,-308,-1410,7926,1210,1469,-6459,-178],"d":0,"a":0.16,"n":[6,334,963,5001,4742,1237]},{"p":[29771,-51161,5496,2702,-7325,-40,-1752,4204,541,-356,1643,-102,-981,-108,610,-2167,-113,1018,-2283,1874,-1082,4837,-175,0,4826,-236,1057,-957,-439,-1208,-221,830,-370,2400,1855,-174,-763,616,-178,-2694,-702,-206,1415,2237,49,-1073,281,195,-1158,486,179,-1059,350,50,-695,-2924,110,-272,-982,-422,7,1288,127,-154,-966,-232,-382,1275,-314,-655,1945,683,-2067,2506,267,2624,-6428,-500,-128,1114,-106,587,-1276,-505,-146,81,-91,-3187,2985,160,3226,-3190,346,-1357,1194,111,321,-796,500,-4590,3339,518,-799,-274,-863,3711,-2560,52,-1922,183,250,2676,-1264,-106,-50,-376,-71,-705,-595,-402,2239,115,-193,-891,-1071,-1127,-641,-1817,-1269],"d":0.31,"a":0.512,"n":[6,-2269,-702,4751,3865,-2841]},{"p":[27449,-48973,6597,-1664,2815,72,233,10,-592,-3743,4932,-302,2294,-1987,746,1312,-2698,-189,785,-1536,-94,-431,2079,56,4,2071,65,1225,-871,-541,1020,-1523,-268,1362,-48,-455],"d":0,"a":0.164},{"p":[27449,-48973,6597,1665,-2814,-71,-774,1028,506,-106,216,917,318,690,-205,1104,-882,-412,1919,-204,366,-2694,2174,-1646,985,-378,-203,4224,-1093,59,-5479,891,583,1191,19,136,5059,-414,-594],"d":0.314,"a":0.125},{"p":[17938,-31455,7836,1610,646,-2160,726,260,-19,-1148,-352,857,260,-543,-134,5855,-1673,113,9456,-2917,-603],"d":0.589,"a":0.106},{"p":[17938,-31455,7836,1610,646,-2160,726,260,-19,-1148,-352,857,260,-543,-134,5855,-1673,113,9456,-2917,-603],"d":0.58,"a":0.106},{"p":[14972,-4546,5095,1562,1057,85,1378,666,386,-1562,-1059,302,1114,-300,355,-887,-428,-106,1605,-64,-212,5015,-1539,453,-693,-971,-425,-6696,2408,-588,430,-394,-91,1347,-1488,194,-1067,897,-420,204,-248,-1122,-530,310,-1374],"d":0.845,"a":0.14},{"p":[30857,-57173,8254,-53,1362,-2067,-2040,4997,-610,-3585,8185,-594,4884,-12695,539,-55,90,1071,316,-497,-553,-806,2370,-405,-2642,5873,-6,1229,-1367,-239,996,-1829,79],"d":0,"a":0.198,"n":[10,868,1703,3823,3281,1099]},{"p":[22097,-57159,4992,7435,-1208,828,-5710,1077,-106,175,-209,1156,-832,-407,196,-42,809,-1071,2461,-311,-788,2603,-640,325,-406,455,-41,-2685,605,-321,2166,-203,812,-3790,193,-157,-94,509,-1875,-326,-375,-26,-228,-160,-460],"d":0.348,"a":0.139,"n":[0,-1648,1004,3860,2995,2594,4,1271,-2194,2168,1244,-4471]},{"p":[23064,-32759,7230,1400,365,-1460,1580,89,-222,-67,-386,-92,8148,-530,128,-4254,-429,-32],"d":0.637,"a":0.084},{"p":[55302,-59793,5371,-2079,-2260,923,-3120,-58,-463,2502,1868,112,-949,731,132,213,748,54,956,621,-65,-994,1930,202,1306,-959,87,148,233,37,272,-32,-28,-464,1367,-140,-706,2436,-180,1631,-3315,5,-937,3300,203,-479,5740,-187,2104,-4127,-190,1081,-4908,-121,-242,-1658,-61,409,-188,-121,547,196,-21,329,-407,32,644,-376,91,-898,-822,-38,1317,-250,-46,2615,-1153,-184,-2420,37,-89,-1286,422,-6,1396,-1184,32,976,-1548,183,-1712,1124,213,-274,-140,212],"d":0,"a":0.409,"n":[0,38,1824,3650,3223,1550]},{"p":[36600,-30094,5085,1294,-24,458,2029,-66,138,1679,583,-134,-3224,203,215,-526,571,648,-766,1390,-137,-958,545,215,-905,-93,-164,-1611,2773,-375],"d":0.559,"a":0.098},{"p":[35127,-65991,6345,-5805,12089,-362,999,384,563,2519,-6620,-336,-3923,14241,-301,2317,-4645,94,2803,-10771,-431],"d":0,"a":0.249,"n":[0,-524,-2007,4149,3807,-1826,6,1498,3820,-33,-2135,2904]},{"p":[67773,-62182,6847,-2464,5435,-549,-462,2940,-339,2464,-6450,243,-452,158,-560,-687,2252,-307,1024,-2138,278,-982,2388,-168,-60,-241,760,1362,-2959,-259,-3926,12406,-564,1552,-3889,73,1417,-5724,575,1130,-3760,-442],"d":0.399,"a":0.221,"n":[0,-45,-1164,5752,5477,-1609,13,1141,3006,-1465,-2963,2643]},{"p":[21879,-32310,7469,1529,475,-2169,123,-190,0,3770,-478,381,909,-90,-493,1886,116,-116,-4421,124,161,611,-20,782,-3281,298,7,94,213,1794],"d":0.77,"a":0.113},{"p":[21879,-32310,7469,1529,475,-2169,123,-190,0,3770,-478,381,909,-90,-493,1886,116,-116,-4421,124,161,611,-20,782,-3281,298,7,94,213,1794],"d":1.103,"a":0.113},{"p":[37904,-57975,8738,-113,1693,-2237,-44,90,174,-1065,3132,-334,-4369,12566,-649,-3273,11214,524,8835,-27376,1809],"d":0,"a":0.194},{"p":[37904,-57975,8738,-113,1693,-2237,-44,90,174,-1065,3132,-334,-4369,12566,-649,-3273,11214,524,8835,-27376,1809],"d":0.79,"a":0.194},{"p":[22666,-56305,4228,2547,-884,357,1396,130,732,4303,-466,869,-5319,643,1277,-1515,-47,-100,-281,563,-680,1058,-22,-507,2278,-195,-373,1800,-77,23,-4853,325,-278,-994,43,-574],"d":0.344,"a":0.118,"n":[11,651,630,4298,3979,769]},{"p":[22666,-56305,4228,2547,-884,357,1396,130,732,4303,-466,869,-5319,643,1277,-1515,-47,-100,-281,563,-680,1058,-22,-507,2278,-195,-373,1800,-77,23,-4853,325,-278,-994,43,-574],"d":0.522,"a":0.118,"n":[11,651,630,4298,3979,769]},{"p":[8814,-925,5138,6012,-254,367,-2601,536,461,-1223,-391,-233,1549,-79,-398,9028,-739,689,-10554,832,-274],"d":0.612,"a":0.101,"n":[0,-1385,42,5339,4110,3112,3,1302,1311,238,477,-1480,3,1830,-548,-1731,-1137,-1200]},{"p":[8814,-925,5138,6012,-254,367,-2601,536,461,-1223,-391,-233,1549,-79,-398,9028,-739,689,-10554,832,-274],"d":1.134,"a":0.101,"n":[0,-1385,42,5339,4110,3112,3,1302,1311,238,477,-1480,3,1830,-548,-1731,-1137,-1200]},{"p":[40029,-64063,7431,233,1611,-152,-598,-286,-115,-621,1834,-193,-2743,7844,-464,-255,498,8,2250,-6207,-474,-3928,11532,6,4888,-14467,373,-20,-741,-234,-4225,10178,501,1943,-5711,-584,1959,-4264,267,-1039,623,-177,-65,-601,-27,-6,-793,-97,-894,-1036,-747,255,-1232,-445,941,-397,-323],"d":0,"a":0.323,"n":[18,-403,-1726,3545,2733,-1800]},{"p":[25950,-64475,3516,1181,-44,159,-685,254,1043,365,-67,807,8237,-1581,-327,-7693,1721,1060,-784,288,123,-204,116,1050],"d":0.473,"a":0.05},{"p":[34222,-61680,6614,-871,1988,-196,-1738,3316,259,2218,-3785,-597,-771,684,276,-2401,5801,-33,-1047,4534,-322,3012,-8747,116,500,174,-652,-2546,6566,757,2074,-5401,-58,1150,-3200,-373,-405,313,274,-102,1670,-743],"d":0,"a":0.225,"n":[0,-16,-1413,6132,5291,-1582,13,521,3077,-2654,-2098,2858]},{"p":[64488,-60325,6517,-5827,3717,-412,-535,921,651,-207,299,-603,1271,-504,203,4429,-3904,-339,-1343,1062,-59,707,-107,470,-2572,1622,-821,-1553,1093,54,5406,-3071,-2228,60,-161,-487,-287,1529,-2946],"d":0.375,"a":0.175,"n":[9,-1765,-441,3639,2547,-2897]},{"p":[23600,-33400,0,347,603,569,630,747,2134,-364,-675,651,60,22,1429,-640,-155,596,179,2492,430,641,153,-357,37,-87,59,1835,3511,508,285,-1558,-275,893,-324,194,-552,-1859,92,-1540,-1686,241,-179,-427,494,535,252,-844],"d":0.7,"a":0.148,"n":[4,1234,-855,3002,2152,-606]},{"p":[36764,-64478,6787,-2936,3587,168,-3081,5639,-281,2319,-2235,-86,1778,-2609,-512,-343,567,85,101,886,-210,913,-3357,288,343,412,-565,325,-1584,417,-1255,7073,-103,1586,-4156,-586,392,-940,-215,692,-1197,-219,-10,-896,-12,1844,1246,324,1095,-506,311,-156,-1181,64,2339,-1325,258,-3091,-91,-141,3838,-1479,-1161,-4096,993,-900],"d":0,"a":0.324},{"p":[6319,919,5319,274,-644,527,3120,-6220,426,82,833,-450,-2528,3880,372,8758,-15712,-567,-3543,7291,180,-3188,6195,619,1891,580,3954,-3125,-492,-2349,-1230,1246,-332,-511,3043,0,-511,3043,332,-1186,1271,2349,1816,1946,-2953,-1040,-1382,-685,-1448,6713,-65,117,3115,206,2203,-9039,92,652,-3776,327,1054,-413,916,-921,-1403,-336,129,-107,-1164,1102,-952,-627,-70,-891,-204,728,-1957,480,147,-390,-595,1555,-2596,408,11108,-20426,-1151,-12637,22880,370,-1596,2320,-216,997,-1029,490,-955,2423,38,525,24,3619,-684,1418,-2196,160,-895,-2034,16,-774,-5049,-330,-108,-51,-1852,2008,51,-209,110,4854,249,110,1936,919,1284,-383,-617,890,117,-3553,13666,-160,1489,-6568,-849,742,27,351,1115,-6973,-243,-26,2942,667,577,-1714,-351,293,-3748,-462,-26,-623,-806,1145,257,-3263,-510,58,-103],"d":0,"a":0.897,"n":[0,590,1840,3865,2394,1260,10,-834,-3554,3448,3765,-2972,1,0,0,0,0,0,22,428,-1226,-1422,-561,204,17,-185,3820,-1770,-2765,3080]},{"p":[11428,3747,5779,174,-710,770,1424,-4529,352,894,-1598,-541,-408,345,456,1286,-2558,-416,-1185,3412,426,2679,-5247,-600,-1367,1134,505,-1724,5686,669,-2251,2370,-2249,-279,44,-5097,173,188,-54,1355,2808,54,912,-272,6525,770,-793,4614,-893,1295,-4309,-561,-333,-87,-564,1943,-480,-145,3629,-241,-702,9134,883,983,-9403,-293,25,-4030,-319,1544,7592,153,-806,-5736,-139,163,-1391,-202,-10,-1228,384,-607,-1359,290,-50,-328,723,-46,-201,-288,1024,-1483,-762,-242,-1118,-447,915,-3234,-102,297,-2053,278,2159,-9910,118,-4498,16801,448,890,-5679,-162,-652,3030,298,1146,-4291,-324,-461,1551,186,-483,3166,-364,-504,542,204],"d":0,"a":0.695,"n":[0,383,1944,3962,3467,1376,15,398,-5876,4056,3249,-2751,26,-792,2689,-2213,-1405,-205]},{"p":[39218,-60858,6242,-2884,2138,557,-946,1548,342,818,-410,339,-599,1832,-300,2005,-2284,-57,793,-867,287,-1372,2423,-498,-523,2953,-337,860,-1127,-18,1706,-5037,-397,-483,1315,109,-429,3911,-434,531,336,-144,887,-4026,-299,1896,428,-870,-863,-1829,-230,-312,-612,71,725,36,255,407,-473,298,2513,-1276,332,-2101,-292,129,-379,-221,187,3116,-3414,430,608,-2328,-373,-2544,1643,-287,-648,-199,896,678,-3925,1317,-2720,5751,-20,-560,341,-134,-707,-4877,-1009,45,6076,-234,-847,-1218,-241,105,1792,-57,-236,575,51,-1363,-45,195,-242,877,597,69,1660,-536,1069,-121,83],"d":0,"a":0.548},{"p":[25221,-42609,5790,-2126,6771,-130,-421,-459,66,2076,-4049,485,-726,2024,-52,-389,-1034,394,878,-414,-609,-4873,15440,-412],"d":0,"a":0.154,"n":[7,279,1016,4873,4425,1303]},{"p":[25221,-42609,5790,2503,-6900,242,1098,-1885,439,-3399,7918,193,268,-586,1158,768,98,161,2384,448,-1556,1426,810,-376,-2122,631,-323,-1111,121,-55,-1106,-145,-458,673,380,-83,103,-168,649,758,1583,119,-1146,-732,111,244,1607,243,-1057,49,42,-1018,536,281,-301,-1982,-713,358,-446,-117,291,-394,296,-1167,1772,-394,115,-543,-377,-2435,2029,-9,176,-1012,106,-2664,-12,-290,849,-1278,-61,894,-1150,72,2262,-604,385,1104,-319,-79,-311,-243,2606],"d":0.304,"a":0.328},{"p":[40702,-62001,5517,-2533,1316,17,-1588,1616,522,1644,-478,290,-1324,2384,677,-316,2473,936,3077,-4354,-587,-2515,5793,-202,924,-583,-250,1065,406,-572,1404,-2747,-295,647,-2095,-227,193,-799,-550,864,389,-405,469,-1453,-252,-476,-1087,216,456,-302,542,1674,-805,894,-555,-828,361,492,-1255,350,243,-1477,231,289,-1933,54,-387,-1381,-327,-529,-390,-192,-1838,2640,-920,-310,3051,173,-368,1218,1256,-376,-35,105,2632,-8662,-659,-2240,5299,-135,-444,80,30,-525,-1161,-807,-90,3923,-482,-486,-282,-548,-1027,-1238,275,-127,1128,491,-1310,730,-82,-694,1150,45,1527,549,27],"d":0,"a":0.567},{"p":[30197,-13036,6155,1009,1770,263,2633,5766,-577,231,-156,371,-2933,-5999,-523,1160,2330,7,-1114,-2600,-601,-331,-507,-839],"d":0.717,"a":0.09,"n":[0,-1086,-661,5621,4924,-2595,7,2460,1493,-2408,-2370,3140]},{"p":[36478,-60808,8799,-185,1561,-1912,-923,2604,-512,-2836,4730,56,-1307,2767,-762,3104,-6449,42,1391,-3608,-152,0,1,-153,125,112,96,0,0,96,-5048,13741,865,4201,-10880,-322,-843,1193,264],"d":0,"a":0.229,"n":[12,722,1924,4111,3843,1212]},{"p":[32101,-61422,4156,1827,-456,658,3100,152,2544,-2638,-188,-497,386,351,-213,2865,929,-36,-613,981,-620,-1384,888,96,-2025,-912,101,-483,137,0,-570,1374,-72,-949,-507,-179,-773,-110,-137,-1615,899,-346,-2083,851,-2,-910,-431,220,1040,-1490,-176,-1733,-72,38,2142,-1299,56,2298,-980,-97,251,-757,344,704,-25,1522,-619,3272,-5865,3057,-2382,1757,-1037,263,814,1532,2766,1783,657,1195,395,1101,150,136,1436,933,-146,1215,188,-146,-771,-1642,-320,-1770,-1845,-216],"d":0.379,"a":0.426,"n":[23,254,-1015,2092,1951,-1326]},{"p":[54329,-46174,2770,682,-923,1308,502,-94,1147,-291,202,441,1945,-2434,546,-629,-613,-3,-1227,934,-362,-956,247,-721,-463,1134,-208,-607,128,-39,-215,535,179,-445,290,539,-1954,556,751,-3365,1923,-442,-494,2048,1079,4165,-1695,-291,624,-732,387,874,-43,-410,675,-352,-83,499,-481,301,-1352,962,-400,-1060,1734,-48,-584,1888,505,1789,-1745,-318,902,1289,-1045,1346,-1653,-600,1534,309,-503,1782,442,102,1877,44,5,610,-493,-679,-3021,-760,417,-1017,-302,213,-249,1467,408,-1635,-1698,601,-1008,629,1169,-1373,-612,407,138,-1261,-416,-1478,635,122,-1092,-675,-420,-791,-749,15,3527,-499,-324,968,-97,-991,-1654,-490,-67,988,38,-477,-776,-1341,-724,899,-84,-204],"d":0,"a":0.514},{"p":[19627,-57464,4292,2445,-279,781,3470,-553,425,4993,-268,359,-7078,676,-343,2294,34,72,181,938,181,-4578,-153,220,134,418,669,-582,-492,-306],"d":0,"a":0.136,"n":[9,2145,839,4606,2858,373]},{"p":[44100,-58400,0,-1643,1312,2404,1508,-1134,508,-238,186,469,-177,12,167,-383,242,2025,521,289,480,-1193,3166,-137,-412,909,751,-3537,11970,-292,3539,-10846,-537,454,-1861,173,245,-168,-442,-2366,6722,-240,2805,-7297,-235,663,-2277,-607],"d":0.286,"a":0.216,"n":[5,-1109,-1346,3488,2508,-2260,10,1527,2952,-169,184,3576]},{"p":[32455,-63640,7269,-952,1047,-346,-578,1360,-164,-3599,7822,-555,1257,595,369,1563,-3039,-21,460,705,-45,676,-1520,-389,709,-117,-616,835,-2437,-715,1471,-838,117,-610,-2274,98,752,-167,507,865,-389,944,1133,-1696,-171,-1095,-617,-315,-152,-400,-409,-1047,-28,547,2307,-2418,-235,-1519,1093,-54,-1058,999,-362,-4,797,813,-398,-707,-261,1313,-1223,-38,-1313,1953,316,5164,-11649,-816,-2085,861,687,-659,-1483,-646],"d":0,"a":0.506,"n":[27,-832,-1653,3701,2479,-2037]},{"p":[27001,-63459,6456,-32,3288,36,-900,3505,440,-456,2388,-457,692,-1263,-353,265,-3479,271,-364,6291,395,492,-2741,-286,525,-3992,-71,281,-116,384,130,-1593,526,409,-1218,-92,800,-176,-126,-309,-312,1926,-1533,-582,0,982,-851,-1773,816,-1701,-915,-685,183,-227,5592,-12917,-87,-2625,7176,153,-1741,4164,474,-801,411,-112,3129,-5130,521,-591,2135,-181,803,-1351,496,-2657,4416,-621],"d":0,"a":0.461,"n":[0,154,-1427,6100,5165,-1464,13,-33,3079,1738,2074,2962,1,-1220,1451,-1254,-3167,413]},{"p":[27977,-58884,6322,-441,2473,913,-2686,7768,-782,515,1221,-293,-1043,11584,76,3159,-17126,42,486,-3595,222,657,-1044,54,415,359,3355,535,-493,-3779,-696,412,-6071,-704,-106,-59,-239,-2940,59,-92,-235,5148,276,79,2115,2446,-766,-1208,-325,-607,-374,-471,217,417,3405,-6144,43,5925,-12353,-523,-9074,18001,415,2205,-686,3949,805,-7724,-2758,-4845,11187,-214,16,32,-884,-229,486,0,-229,486,884,16,32,214,-4793,11202,2738,5386,-6628,-3614,-413,-4071,-412,-3718,16251,256,2702,-10600,-200,539,1492,-233,794,-2795,159,497,-2687,565,563,-1167,299,-734,-1152,392,81,-169,-226,1382,-587,-1320,-15,-903,-382,2155,-3477,645,-1043,54,65,2422,-5276,327,-2286,3363,213,-2019,3499,-296,2175,-3906,570,612,-2792,-346,-357,-367,118,-2247,6571,-597],"d":0,"a":0.916,"n":[0,-986,-2093,4627,3793,-2011,8,123,3448,3541,4134,4149,16,196,-3141,-4356,-4216,-4066,1,0,0,0,0,0]},{"p":[63744,-61636,4575,-257,1244,609,-664,1085,468,-1278,1309,250,99,-958,-116,540,-386,493,-6547,6976,-180,2845,-4162,-480,-558,1031,-331,4359,-4463,503,-4835,4303,-201,1219,-992,373,2025,-1518,-291,-7926,7686,1204,9612,-9334,-270,787,-779,-406,397,-633,-580],"d":0,"a":0.282,"n":[16,-1006,1537,3674,2529,2151]},{"p":[29573,-62342,5667,463,1284,819,-85,668,360,744,8867,-178,-716,-8394,-169,-214,-781,-727,137,271,124,-357,-1070,452,493,2345,-472,1533,5890,941,-208,-2267,164,814,518,-408,1556,644,-644,-824,-3258,336,-1428,-3178,153,-113,-1102,-161],"d":0.432,"a":0.225,"n":[15,1453,-211,6064,5005,-144]},{"p":[26769,-66331,2770,-18,1673,1352,-102,835,1259,239,9763,976,1106,-4616,-166,82,-2783,-279,232,-1931,-140,-520,-1690,183,0,-1,183,279,-503,820,-417,-241,1159],"d":0,"a":0.128},{"p":[65162,-63196,3045,-55,476,408,-106,92,-99,-18,210,1856,-164,56,885,-11428,11698,-813,-341,936,358,10301,-11740,252,502,-841,319,0,0,320,235,-506,1586,3186,612,-6659,-3801,-1123,2332,1220,725,1251,-624,1176,1131,-2017,8136,836,1815,-4939,-417,-67,-1127,404,-221,2561,-695,293,-1432,50],"d":0.278,"a":0.277,"n":[10,325,2584,5209,2435,1446,2,-403,-4036,-2301,-729,-3070,7,822,3519,1485,2104,2849]},{"p":[27097,-60134,1415,1134,-156,1057,-642,-530,238,346,-605,3526,4997,459,76,1906,420,-363,1480,925,-49,-4586,167,251,-1472,651,816,-2429,-530,402,-119,817,-86,-603,-581,-654,-699,1514,-423,-1117,1061,-268,-3115,2723,-50,-2768,1842,142,-10662,8619,153,3613,-2972,-946,12994,-11649,346,1360,-1573,356,-1026,-314,-1651,-45,-261,-4188,195,75,-100,2493,-164,100,118,317,4398,-305,1752,3967,60,-1258,-1919,1611,83,-776,-229,-686,-271,2468,-336,50,893,-662,431,1496,284,-235,-315,263,263,-1813,-135,-594,-4809,409,-598],"d":0,"a":0.532,"n":[3,-1215,-406,5681,3742,-2819,22,63,1076,1217,3030,5434,9,2355,-498,-2059,-3882,-2473]},{"p":[36137,-21309,8514,-1524,537,-2761,1455,-512,-127,-1775,1389,65,-2514,3324,307,-2585,1294,-116,3186,-3932,181,1078,-1380,181,892,-975,158,460,-1273,-549,926,-359,-188,1068,-98,29,1478,-2862,53,42,809,248,1429,-1041,-422,-3070,4186,7,-185,90,582,88,195,26,3626,-3779,-238,-1322,2145,-41,-977,1366,-17,-42,591,29,-4,932,-597,-352,410,-369,348,579,124,333,934,750,-1651,-1824,911,-513,-166,-312,-310,696,0,-859,1584,754,1276,-1472,-529,219,2026,-1034,-114,-1974,233,422,411,-268,921,1457,-486,452,-491,-220,885,-718,150,-776,-1425,-207,-854,-573,-332],"d":0,"a":0.346,"n":[1,-555,-1792,3753,3452,-1871,25,2495,1300,250,-419,1622]},{"p":[33113,-62097,5739,-1746,3443,596,-4927,11937,-604,3275,-6646,219,2431,-5295,-393,-907,1469,216,676,-131,172,1042,-38,2030,-1003,-1715,-1053,1159,-3024,0,1214,-3013,1056,2778,-19,-2836,1263,-2032,-41,1307,225,615,-2446,3165,-99,-703,1328,96,-1636,640,117,-926,180,-274,633,1449,-94,-1021,-377,52,-464,302,85,-1135,1382,99,433,-2246,-273,-704,1403,350,-1051,860,-98,-658,-182,463,-2765,1268,-76,1321,-1786,-105,-321,-1214,-681,3934,-1326,-479],"d":0,"a":0.421,"n":[8,83,1410,6285,5538,1512,1,0,0,0,0,0,20,-1770,-1915,-2762,-3378,-4363]},{"p":[33395,-25626,4350,308,-635,907,258,-869,441,27,-735,298,-707,-257,-266,-381,1467,-619,-171,38,-111,12,161,441,-538,207,66,-421,237,492,404,526,105,-2050,1406,206,-563,2120,-316,206,1414,169,1565,-932,141,136,1305,81,893,-306,-410,1131,-1975,-218,526,-1141,-279,602,-734,-73,1085,-549,360,523,-772,6,922,-1043,-658,-985,-425,-120,-1444,521,-226,827,-186,545,2680,-2845,-605,-4092,3091,41],"d":0,"a":0.255,"n":[0,-931,1324,3238,2610,2184,27,2487,-2020,172,-473,-2605]},{"p":[34310,-15221,7819,-1880,276,-3826,341,313,148,-3225,3242,12,1683,-1652,234,52,-790,323,1006,-901,333,-392,-509,438,593,-1118,38,780,-511,139,991,-538,-71,1487,-3180,120,695,764,95,1563,-550,117,-815,2355,286,-933,1759,-52,-249,654,-294,1847,893,-1111,-1562,278,-17,-549,106,560,-302,-292,-164,467,-17,3117,-927,526,-1767,1005,-6426,-285,1163,-3931,541,-300,2609,138,-635,1659,103,1430,-2192,99],"d":0,"a":0.333,"n":[27,-40,-1276,6090,5659,-1603]},{"p":[36806,-26346,6477,-559,1773,94,303,1045,-526,-621,1517,624,632,155,-434,-49,-13,43,525,-2,-557,565,-1159,-477],"d":0.483,"a":0.087},{"p":[16273,-23733,7477,1634,669,-3028,1579,411,83,-1964,-718,489,949,-189,278,214,-431,85,372,-965,-124,-953,-106,-49,544,-1175,-34,-1342,881,108,-465,-306,460,-1233,-432,-167,-794,626,-80,-314,786,-270,-177,630,-54,-474,388,413,1339,369,-286,-459,307,81,-1392,1478,238,571,230,153,422,121,90,165,295,-50,1052,-838,397,-29,80,-183,-21,3897,-505,1283,-1490,-402,1121,-1648,-149,479,-1168,226,713,-844,321,198,-768,-451,-896,-898,-444,1632,-1691,-590,-2449,1217,-15,-733,653,-109,-297,296,-527],"d":0,"a":0.295,"n":[34,1106,-314,2300,1522,-277]},{"p":[43007,-53237,3238,511,-2361,1410,-454,1408,1021,832,-1288,149,-577,555,468,-465,1038,193,-855,-725,-198,-1002,433,-173,-874,1383,18,691,858,515,-617,1159,-244,-894,1306,-218,944,534,103,902,-305,-509,-243,553,151,834,-2036,-504,-1589,5549,119,1509,-3881,1018,511,-3250,-190,385,-142,-665,234,103,-92,-3311,14401,-62,3306,-14649,-253,-731,4556,-131,-42,4827,362,1612,-7990,-1651,-214,-496,-1565],"d":0,"a":0.318},{"p":[19986,-29953,8923,1272,255,-1655,3519,-558,-675,2323,-1190,-237],"d":0.468,"a":0.045,"n":[3,2018,847,4377,2860,397]},{"p":[19986,-29953,8923,1272,255,-1655,3519,-558,-675,2323,-1190,-237],"d":0.467,"a":0.045,"n":[3,2018,847,4377,2860,397]},{"p":[33388,-24478,6904,1316,-3475,1542,-1467,1906,-472,-636,-813,-1269,-762,-16,-1220,-438,1136,58,-288,971,290,1196,449,281,-2157,1388,-166,-516,1728,-325,473,757,46,1019,493,334,1185,-108,45,845,-1598,22,569,-1011,-371,328,-412,-266,1479,-76,-570,1524,-1464,384,-1822,-593,-311,316,-559,-243,685,-1279,-86,-2584,2527,-200,268,350,-1113,123,306,-3116,-43,-103,-176,331,-1301,191,-2073,1531,-186,722,-1197,171,-151,-250,3133,236,182,1124,340,279,285,1117,-1104,-64,-847,1178,415,2570,-2808,1539,-1878,673,-104,-193,650,398],"d":0,"a":0.262},{"p":[30822,-18512,7353,877,1490,-3708,-556,332,-62,-772,-300,6,-457,-178,1122,718,-817,78,-3334,11863,452,649,-3917,3,811,-4594,374,309,-1714,614,704,-1361,435,-1556,-448,-655,-247,-1474,-947,1411,114,-490,210,-334,-319,-1216,-3512,-1115],"d":0.412,"a":0.175,"n":[15,-758,-825,2240,1885,-2314]},{"p":[29649,-62898,4257,18,1699,1211,-406,297,727,-9741,25007,-467,9496,-24775,83,-829,1186,-249,-1899,9012,123,2929,-7604,1569,183,-4291,-446,-193,189,-1584,442,-720,0,442,-720,1584,-144,220,412,3643,-2220,-2780,252,-2196,471,3419,-1603,501,-3368,3711,228,-1959,1687,-224,-1267,456,799,677,356,7,-424,387,327,-179,491,-367,-272,544,-123,-56,1181,-154,-1011,1059,-421,-578,3716,-1,715,-4867,-428,919,-515,76,83,-971,243,167,-436,474,243,-359,-204,-392,-84,-616],"d":0,"a":0.388,"n":[9,-932,10,4476,4179,-3152,1,0,0,0,0,0,21,2233,-192,664,-1916,3013]},{"p":[23102,-46436,6478,1066,-1328,-4,-100,-251,161],"d":0,"a":0.012,"n":[0,-1836,-621,3877,1943,-2816,2,1658,-914,2532,3365,1130]},{"p":[23102,-46436,6478,1066,-1328,-4,-100,-251,161],"d":0.497,"a":0.012,"r":-1,"n":[0,-1836,-621,3877,1943,-2816,2,1658,-914,2532,3365,1130]},{"p":[23102,-46436,6478,1066,-1328,-4,-100,-251,161],"d":0.752,"a":0.012,"r":-1,"n":[0,-1836,-621,3877,1943,-2816,2,1658,-914,2532,3365,1130]},{"p":[33102,-35436,6478,1066,-1328,-4,-100,-251,161],"d":0.26,"a":0.012,"r":-1,"n":[0,-1836,-621,3877,1943,-2816,2,1658,-914,2532,3365,1130]},{"p":[24102,-3436,6478,1066,-1328,-4,-100,-251,161],"d":0.422,"a":0.012,"r":-1,"n":[0,-1836,-621,3877,1943,-2816,2,1658,-914,2532,3365,1130]},{"p":[18717,-26569,6205,-5015,14502,-103,3832,-9967,-545,1034,-2501,-865],"d":0.162,"a":0.074,"n":[0,-249,-1226,5604,4964,-1771,3,622,3068,-1845,-2149,3142]},{"p":[18717,-26569,6205,-5015,14502,-103,3832,-9967,-545,1034,-2501,-865],"d":0,"a":0.074,"n":[0,-249,-1226,5604,4964,-1771,3,622,3068,-1845,-2149,3142]},{"p":[18717,-26569,6205,-5015,14502,-103,3832,-9967,-545,1034,-2501,-865],"d":0.374,"a":0.074,"n":[0,-249,-1226,5604,4964,-1771,3,622,3068,-1845,-2149,3142]},{"p":[24531,-52139,6603,641,-879,419,-641,879,0,0,0,0],"d":0,"a":0.004,"n":[0,-661,1303,6224,5282,2040,1,1071,-2791,373,336,-3342,1,924,878,-152,0,873,1,-217,-655,442,0,-418]},{"p":[19846,-32043,4633,-322,2896,597,1,-80,-68,-499,1575,474,-1659,7311,-166,190,-3200,-213,752,-4537,199,-455,1030,773,-1523,1470,109,1594,-3935,102,19,-1009,93,413,-910,-311,-732,-349,-758,303,-760,-739,60,-865,-1261,1065,57,-514,173,-310,-112,282,-714,44],"d":0.154,"a":0.224,"n":[0,-769,-1630,3605,2780,-2011,17,343,632,-1435,-1051,37]},{"p":[33194,-62559,5672,-510,1860,487,-1554,3600,376,-8411,18464,-469,6059,-12400,797,2924,-8294,-744,849,-2094,42,-1312,4942,-15,1093,-2841,261,1191,-898,-1377],"d":0,"a":0.211,"n":[0,-587,-1911,3998,3403,-1869,9,1014,2950,764,621,3050]},{"p":[38177,-31596,5572,-15518,9820,55,14475,-8836,1836],"d":0.361,"a":0.066,"n":[0,1736,-96,3478,3343,-55]},{"p":[21616,-20792,7463,755,1301,-1701,3028,5431,58,-2879,-5081,308,1658,2316,-1025,-122,-1448,173,-661,-1413,352,766,-638,173,-823,-869,-351,511,-877,-1038,-1368,905,-1610],"d":0.577,"a":0.098,"n":[10,455,469,2707,2241,800]},{"p":[30109,-62025,5325,-104,939,923,-396,1685,601,-4690,10039,-1210,940,-2262,17,3502,-8100,-454,-197,27,163,804,-1610,-80,-128,-37,-572,-5,231,91,-244,699,362,198,-1025,472,-402,1396,130,-3407,11927,10,3447,-8824,-321,980,-2398,-726],"d":0,"a":0.209,"n":[0,-564,-829,4667,4260,-2168]},{"p":[32909,-62025,5325,-104,939,923,-396,1685,601,-4690,10039,-1210,940,-2262,17,3502,-8100,-454,-197,27,163,804,-1610,-80,-128,-37,-572,-5,231,91,-244,699,362,198,-1025,472,-402,1396,130,-3407,11927,10,3447,-8824,-321,980,-2398,-726],"d":0,"a":0.209,"n":[0,-564,-829,4667,4260,-2168]},{"p":[19274,-33389,6451,-1164,3663,-247,-1628,3280,154,1893,-3720,-296,271,152,125,634,1421,2186,-1015,-2727,-1230,1009,-2069,0,0,0,0,1055,-2044,1230,3147,-1036,-1710,1784,-2474,-923,-1611,1968,-262,-260,1238,322,-2291,1820,344,-401,779,867,-368,683,1,-693,88,-774,-686,1165,-596,-1744,3609,50,1374,-1008,2071,-1123,-1893,-1417,1250,-2029,-1806,1643,214,-2572,371,-431,-1968,-2894,-1298,1968,371,-431,2572,1643,214,1806,1299,-1998,1417,2396,423,-2669,888,-2100,-7,-1428,1743,191,-1215,1497,329,-863,939,554,-1073,411,457,826,1143,-347,-741,913,-659,-440,5972,372,614,-4367,-324,1190,-2194,-701,117,-1153,-545,-450,-520,-1005],"d":0,"a":0.431,"n":[0,-376,-1395,6115,5161,-1834,6,732,3904,-1047,-1947,3264,1,0,0,0,0,0,1,-507,-1147,1243,2500,251,14,-765,-1598,-2150,-2082,-4571,4,0,0,0,0,0]},{"p":[22273,-32136,6158,-49,1340,717,-268,-58,196,-2315,4074,-175,780,-438,-78,435,-4468,-2305,-100,-245,-4458,209,55,-55,2595,-475,55,122,234,4514,-580,261,1709,-756,169,541,-1269,4433,1996,106,-2581,-1085,783,-1453,-1421,-1786,-1297,-4965,634,-475,-1344,2918,1848,1344,634,-475,4965,-1786,-1297,1421,826,-1422,1085,3,1302,-967,2851,-346,-2256,9975,-8236,420,-11952,8646,43,-83,514,413,-811,672,-363,40,630,-162,-113,1064,-438,-612,2668,-16,-539,-3002,29,-195,-545,372,59,-272,-593,344,2230,-171,559,-563,199,543,-761,-465],"d":0,"a":0.299,"n":[0,-920,-2058,4507,3695,-1991,14,1816,4099,-49,90,3148,4,0,0,0,0,0,17,225,-1437,518,103,-663]},{"p":[22273,-32136,6158,-49,1340,717,-268,-58,196,-2315,4074,-175,780,-438,-78,435,-4468,-2305,-100,-245,-4458,209,55,-55,2595,-475,55,122,234,4514,-580,261,1709,-756,169,541,-1269,4433,1996,106,-2581,-1085,783,-1453,-1421,-1786,-1297,-4965,634,-475,-1344,2918,1848,1344,634,-475,4965,-1786,-1297,1421,826,-1422,1085,3,1302,-967,2851,-346,-2256,9975,-8236,420,-11952,8646,43,-83,514,413,-811,672,-363,40,630,-162,-113,1064,-438,-612,2668,-16,-539,-3002,29,-195,-545,372,59,-272,-593,344,2230,-171,559,-563,199,543,-761,-465],"d":0.196,"a":0.299,"n":[0,-920,-2058,4507,3695,-1991,14,1816,4099,-49,90,3148,4,0,0,0,0,0,17,225,-1437,518,103,-663]},{"p":[34704,-32950,5684,-1395,-728,-100,529,212,237,446,369,432,-2235,359,-404,-244,893,-52,774,341,77,-572,1023,236,489,149,141,285,170,284,-1125,2968,29,2065,-2876,-712,187,962,-450,733,-1681,163,1197,453,-461,627,-896,97,-870,-1269,154,699,-363,-374,1133,-709,-314,417,-1145,-64,201,-795,516,322,-1415,328,-1217,338,139,109,-1870,319,-1917,2147,-34,-628,-353,78,-477,1710,-17,-880,420,-248],"d":0,"a":0.277},{"p":[23306,-38173,5954,-555,3435,593,-429,-1172,-410,223,-250,46,-317,2789,1403,-488,-1999,-1154,-398,1675,-715,882,-1411,-48,105,551,450,-882,1610,-436,862,-1271,125,416,-2062,-284,183,-1221,-684,-10,551,-240,32,-494,-168,184,576,1279,-210,1193,-191,-172,-5,441,-117,1034,-290,311,-2606,-744,-126,905,-90,-32,1581,493,100,-1558,-446],"d":0,"a":0.203,"n":[0,-280,-1345,5725,4763,-1776]},{"p":[21468,-27786,9013,1990,-42,-3457,-1990,42,0,4733,-1775,-120,-1795,1042,-13,-1161,676,50,698,812,386,-958,581,302,-392,877,77,-767,-211,-69,-592,351,-121,-288,-833,-19,-532,518,-75,705,-1592,-349,-614,738,-48,-58,244,281,-589,48,-253,-1624,461,-184,1377,-1437,-611,413,160,98,481,-89,584,-5157,1003,-150,4755,-1631,-116,-389,-709,-296,218,133,2385],"d":0.353,"a":0.176,"n":[2,91,1086,4957,4445,1488]},{"p":[30798,-15872,9304,-2094,-101,-4475,2049,106,2,-1446,160,58,-1440,1688,-248,645,-798,-56,227,-337,262,-1171,-292,1154,2483,-523,139,-84,-262,-392,-134,-560,-125,360,-90,82,406,-441,401,618,3,204,1289,-2130,-333,436,243,39,-565,1298,248,846,-367,-67,3136,-1932,-118,-2577,2720,-205,-455,620,-23,-763,717,-146,-48,356,131,-667,396,266,-109,637,-157,-195,1342,527,-1140,-183,172,-1126,1264,20,-747,313,163,-31,-222,1094,-178,4732,-2019,1318,-5520,-223,-2167,10111,120,2333,-6393,-289,957,-1982,-334,403,-2600,-476,622,-298,-1378],"d":0,"a":0.377,"n":[2,-51,-1209,4836,3865,-1613,34,1080,1800,-2462,-1872,2135]},{"p":[23084,-36702,5308,-1314,3057,479,-2892,6656,-173,3378,-6861,312,604,1950,2255,-1053,-1048,-716,146,1753,-369,1131,-5507,0,1329,-6234,425,-204,3231,692,3108,-133,-3474,-3552,2357,185,725,-454,-292,2017,-1962,555,3381,-1421,781,-1642,2304,-327,-2477,2123,-805,-1734,528,-1536,-657,-83,-240],"d":0,"a":0.239,"n":[6,98,2558,5120,4258,1532,1,0,0,0,0,0,11,1270,-2041,-2195,-2422,-1171]},{"p":[36364,-29583,5976,361,-484,276,179,-621,-314,319,-308,84,-343,672,486,-138,-665,-237,-284,315,-46,-395,-87,-589,-766,-290,-173,-547,603,180,-411,905,-25,-1714,1524,284,-955,1106,-362,996,32,73,611,675,636,124,1633,-462,2519,-3213,-44,712,1275,-1187,875,-1528,-614,-847,-1042,131,141,271,858,3182,2243,286,-20,-320,-344,-2418,-1932,-417,-34,395,46,-491,-115,238,-260,651,20,-522,-970,1542,-172,-9,518,-1210,262,-273,-527,-384,-343,-1627,-109,-370,48,-393,-268,231,-1235,-1577,1512,336,-1433],"d":0,"a":0.267,"n":[0,-1163,492,5514,4781,2742]},{"p":[31211,-51969,6196,-2431,4095,296,421,-504,-195,1023,-1150,243,225,-1036,-286,-4859,9150,-404,4737,-8775,-98,-2109,7862,633,1922,-2510,-653,984,-4584,-230,501,-1221,-565,-17,-235,15,739,424,210,1051,-260,660,1488,-1075,-73,-646,-519,-296,92,-545,-552,2047,-1927,-426,-4040,1876,-782],"d":0,"a":0.237,"n":[0,1031,-400,5310,4957,-370,18,-491,-1013,-2285,-2741,-836]},{"p":[16041,-38044,5134,2639,325,763,1093,-363,126,10993,-1154,229,-13927,1200,-159,-566,-7,-443],"d":0.387,"a":0.074,"n":[5,1167,1320,3523,3390,847]},{"p":[16041,-38044,5134,2639,325,763,1093,-363,126,10993,-1154,229,-13927,1200,-159,-566,-7,-443],"d":0.555,"a":0.074,"n":[5,1167,1320,3523,3390,847]},{"p":[21776,-33635,4960,-675,1786,913,-1716,3197,426,-128,1452,74,1334,-2069,-298,610,231,-28,903,-2160,692,853,-943,-105,374,-341,422,-236,-1035,-907,-586,-282,-188,2517,-1106,-995,90,-1028,-373,-946,-316,-387,-602,1221,-117,-246,969,3273,-679,433,-1565,-848,-2023,800,2610,-4059,-355,-1193,2218,233,-467,-1191,765,-1938,10092,-765,-467,-1191,-233,-331,157,110,905,-1951,245,824,1881,-1567,91,-904,180,945,556,634,1170,-531,616],"d":0,"a":0.32,"n":[0,73,-966,4418,3968,-1495,20,280,-191,1620,1824,220]},{"p":[13917,-32082,5688,816,2909,193,2405,11952,-495,-1347,-11063,749,-1072,-2994,1509,313,-1023,-1774,1000,-1081,-842,-1290,499,-4,1848,-1895,405,2776,-4575,7,-177,-538,-1125,-4443,6786,-681],"d":0,"a":0.173,"n":[4,-311,1264,6424,6115,1812]},{"p":[18763,-34565,4150,-111,1029,1554,-205,997,608,-67,22,208,-351,744,-450,-226,2925,503,514,627,-533,1039,-3267,384,-68,-1844,504,1018,-256,575,-1543,-977,0,2068,52,-1188,-1092,-584,-162,1325,-1015,-728,-113,-974,-576,-967,1093,60,3853,-3512,2740,-3490,1006,-1117,1155,-3532,-246],"d":0,"a":0.19,"n":[0,-485,-508,3480,3320,-2332,10,218,1804,2918,2683,4106]},{"p":[31338,-17805,8766,948,1658,-3620,-422,-291,73,-193,1873,-131,549,-1261,723,811,-940,355,731,-854,72,-316,-806,-106,1395,-1665,-382,27,-1123,142,-788,-90,186,-523,593,584,-489,-396,-382,-861,1076,-53,-244,994,-788],"d":0.34,"a":0.134,"n":[14,541,-802,4653,4351,-978]},{"p":[16824,-32608,4949,2175,4426,332,-1086,-1264,-511,-411,-1430,362,1416,4784,98,-598,-4473,-373,447,1400,143,1133,-279,-65,1435,326,-12,-1662,-2137,-322,-1696,-918,-529],"d":0,"a":0.127,"n":[10,620,780,4028,3258,899]},{"p":[37141,-31297,6878,-5139,3578,-21,1769,-665,-477,-15,-536,733,1390,-474,-453,-1736,2288,148,166,-907,-337,-929,1038,91,2572,-2414,-456],"d":0.277,"a":0.123,"n":[8,-1942,-187,3902,2748,-3046]},{"p":[16774,-36375,4967,194,3012,553,-550,4491,377,479,-745,-153,366,-2893,-241,-48,-2991,-704,159,2087,484,1,-1455,-59,385,142,-134,359,-196,-114],"d":0,"a":0.102},{"p":[37660,-33602,6263,-3264,7338,539,1161,-2374,-760,-5477,11331,-141,5404,-11776,400,-3191,4190,-375,2566,-4918,-47,-1728,141,-521,2152,-2650,-62,-999,-732,-286,599,-885,-335,773,-374,-177,737,62,-293,350,5,-531],"d":0.252,"a":0.236},{"p":[14133,-33196,3950,2102,360,856,1459,-275,407,1816,-73,-131,260,430,-21,-3624,421,360,-1418,-27,267,-362,-82,815,-209,-74,67,-1408,1068,-514,-6988,3989,-632,3928,-2692,18,-1016,1478,508,1157,-187,-187,3011,-2211,-64,1038,-711,2464,1563,-666,-2795,1276,-497,-43,4400,-1073,-144,418,314,-862,1858,-49,-449,-7694,536,-256,-75,230,-766],"d":0,"a":0.291,"n":[0,-1507,-95,3020,1777,-3079,15,-1182,875,2579,3121,5938,7,3693,-120,-3196,-3617,-2277]},{"p":[13782,-9333,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0,"a":0.001,"n":[1,772,-1216,7240,6976,-1005,1,838,896,403,0,809,1,-2782,1489,28,0,2554,1,-515,-581,263,0,448]},{"p":[14382,-9333,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.151,"a":0.001,"n":[1,772,-1216,7240,6976,-1005,1,838,896,403,0,809,1,-2782,1489,28,0,2554,1,-515,-581,263,0,448]},{"p":[12782,-5133,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.327,"a":0.001,"n":[1,772,-1216,7240,6976,-1005,1,838,896,403,0,809,1,-2782,1489,28,0,2554,1,-515,-581,263,0,448]},{"p":[20682,-5133,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.444,"a":0.001,"n":[1,772,-1216,7240,6976,-1005,1,838,896,403,0,809,1,-2782,1489,28,0,2554,1,-515,-581,263,0,448]},{"p":[13782,-9333,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0,"a":0.001,"r":-1,"n":[1,772,-1216,7240,6976,-1005,1,838,896,403,0,809,1,-2782,1489,28,0,2554,1,-515,-581,263,0,448]},{"p":[33582,-9333,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.151,"a":0.001,"r":-1,"n":[1,772,-1216,7240,6976,-1005,1,838,896,403,0,809,1,-2782,1489,28,0,2554,1,-515,-581,263,0,448]},{"p":[53382,-9333,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.302,"a":0.001,"r":-1,"n":[1,772,-1216,7240,6976,-1005,1,838,896,403,0,809,1,-2782,1489,28,0,2554,1,-515,-581,263,0,448]},{"p":[14052,-10720,2670,-26,5073,1667,-808,-1788,240,-452,-823,548,-1877,1384,6,2496,-3348,-442,-512,550,-151,-905,-17,-1822],"d":0,"a":0.07},{"p":[14752,-10720,2670,-26,5073,1667,-808,-1788,240,-452,-823,548,-1877,1384,6,2496,-3348,-442,-512,550,-151,-905,-17,-1822],"d":0.151,"a":0.07},{"p":[21382,-30333,8720,0,0,0,0,0,0,0,0,0,0,0,0],"d":0,"a":0.001,"n":[0,-1687,588,7934,6976,2806,1,515,581,-263,0,-448,1,2782,-1489,-28,0,-2554,1,-838,-896,-403,0,-809]},{"p":[36444,-69294,5342,-107,1014,939,-625,1649,484,-4428,8205,-1225,3146,-6310,265,-835,1473,-313,2487,-4716,-205,-16,-563,-730,90,-55,114,-1247,2806,1232,-1272,4389,-220,1874,-5171,268,96,1995,-387,934,-1848,-828],"d":0,"a":0.177,"n":[0,-457,-847,4596,4274,-2066]},{"p":[28703,-52631,2449,-1126,-877,1333,150,-120,2060,740,-176,323,1122,-2142,-209,341,941,-57,1170,-779,-24,-287,1334,-138,1163,-62,-473,-1217,917,95,-499,609,-308,307,152,-270,-1258,309,-395,1971,52,186,-1134,222,336,254,675,373,-450,138,593,-722,-377,670,-431,5435,-96,-758,-2780,-33,-1029,2257,-466,-403,-1724,-104,-1034,-574,-354,731,-1375,145,-982,677,833,2366,-1702,-394,-1685,1024,150,802,-145,171,-1720,3041,555,2023,-1463,-224,890,-985,-850],"d":0,"a":0.294},{"p":[25647,-62805,4020,295,714,908,-146,-61,399,-1522,5126,-517,-116,-2048,358,-1939,1536,-748,2098,-4196,-1195],"d":0,"a":0.065,"n":[0,-698,-1391,3112,1809,-2036]},{"p":[26647,-62805,4020,295,714,908,-146,-61,399,-1522,5126,-517,-116,-2048,358,-1939,1536,-748,2098,-4196,-1195],"d":0,"a":0.065,"n":[0,-698,-1391,3112,1809,-2036]},{"p":[38647,-62805,4020,295,714,908,-146,-61,399,-1522,5126,-517,-116,-2048,358,-1939,1536,-748,2098,-4196,-1195],"d":0.215,"a":0.065,"n":[0,-698,-1391,3112,1809,-2036]},{"p":[13146,-20363,3625,308,15,322,3157,-22,1099,2448,-560,815,2411,141,-479,-7577,432,-174,47,169,-658],"d":0,"a":0.065,"n":[0,-1135,-526,2503,2175,-2708,6,2427,1517,754,555,3362]},{"p":[32046,-49163,3625,308,15,322,3157,-22,1099,2448,-560,815,2411,141,-479,-7577,432,-174,47,169,-658],"d":0.355,"a":0.065,"n":[0,-1135,-526,2503,2175,-2708,6,2427,1517,754,555,3362]},{"p":[50187,-72930,6850,-2608,1082,232,1808,-326,-780,-56,-112,42,-464,284,328,-1358,1870,72,1411,-1702,-711,-208,586,-258,-415,1465,587,-3916,5889,187,3676,-5223,-242,-105,499,-880,1380,-1937,303,-4302,9836,129,3885,-7400,-518,117,-92,-65,-17,3559,-76,1173,-3216,68,513,-906,-193,1079,417,-111,896,-918,76,16,-1416,-98,-1041,-1418,64,1055,-23,227,-1779,-477,-325],"d":0,"a":0.33,"n":[0,1831,915,4094,3083,463,24,-107,-1294,-563,-875,-679]},{"p":[30738,-69997,4549,769,755,-67,-94,13,505,896,2971,-64,-833,-652,392,-1435,12678,118,-374,-7128,-59,-382,-1861,438,943,-4528,-263,-854,1742,197,1185,-3054,-334,-407,927,-51,-1183,2746,95,-1785,3051,642,2401,-4557,-766,-512,-499,38,-428,-41,632,-1034,2124,34,894,-1997,-165,-41,-834,-184,-246,-1006,178,712,-1105,-736],"d":0,"a":0.299,"n":[21,-1603,-1122,3913,2308,-2531]},{"p":[5838,6520,4802,31,-1362,433,819,-1877,496,2600,-4118,243,6897,-12093,-324,-4286,8555,4,-4756,8800,-986,-1048,1572,68,116,-174,-137,74,48,729,-182,59,73,979,-1202,-154,156,-609,478,4781,-6815,-42,1307,-1563,1243,-6205,7931,-620,-1031,2002,-903],"d":0,"a":0.286,"n":[16,-186,-957,4651,4323,-1763]},{"p":[21070,-70052,4027,-299,886,687,-56,357,356,279,5280,974,654,-2845,-201,461,4301,324,2126,11968,-553,-2527,-16934,210,-395,-1813,-218,-122,-824,-552,187,1869,-275,168,-861,633,596,3536,33,-851,-3665,353,1225,3321,90,-761,-940,-589,1026,2668,172,168,-693,1136,-1679,-3825,-442,-163,-1524,-424],"d":0,"a":0.262,"n":[19,-533,933,5019,4593,2090]},{"p":[35766,7253,825,-656,86,638,221,535,153,-183,621,3292,-114,-1134,811,-3481,-129,494,729,-746,-88,34,-548,-488,515,-615,27,1147,247,-142,-608,-1220,-232,903,442,-14,321,-1472,-85,1258,-265,83,1104,-1543,182,-168,2878,-43,-213,451,391,324,206,-88,2965,-3790,-518,-1165,2323,93,1918,-1155,416,2041,-342,17,-3844,3544,-63,2453,-275,506,-1811,1394,368,587,774,-360,-2123,232,-165,656,750,-195,-482,316,-277,290,756,-26,-255,902,122,-868,170,-36,-381,1754,-254,-1063,-2195,-228,-398,896,-176,-988,-400,-112,-401,-734,55,-3341,2944,236,2750,-4064,453,259,-1395,-511,-41,-751,-125,17,-511,-203,842,111,199,503,66,-249,-368,-81,2639],"d":0,"a":0.514,"n":[3,780,495,4302,3926,566]},{"p":[29704,-10233,5003,70,-2329,-42,515,-156,-60,534,-858,236,-101,1247,-89,2058,-2569,-142,-615,2336,-91,-214,1093,89,-88,595,435,711,734,302,-561,760,-519,-814,877,-322,-889,-118,126,-566,-300,92,-1063,2750,463,-537,442,704,-642,-1247,-755,-227,-641,-53,-303,-425,-180,1120,-1238,-132,-697,-287,189,647,-935,-240,-512,-728,21,664,-559,-56,668,-347,24],"d":0.664,"a":0.226},{"p":[42991,-73031,5343,-83,982,965,-597,1925,648,-2581,4919,-713,-2624,6557,-639,768,-1848,52,4369,-10234,-454,-197,27,163,804,-1610,-80,-128,-37,-572,98,-140,74,-30,189,-25,-796,1848,927,-6226,20730,340,5444,-15898,-209,1542,-3729,-529,498,-2157,-560],"d":0,"a":0.298,"n":[0,-557,-823,4658,4274,-2166]},{"p":[41091,-73031,5343,-83,982,965,-597,1925,648,-2581,4919,-713,-2624,6557,-639,768,-1848,52,4369,-10234,-454,-197,27,163,804,-1610,-80,-128,-37,-572,98,-140,74,-30,189,-25,-796,1848,927,-6226,20730,340,5444,-15898,-209,1542,-3729,-529,498,-2157,-560],"d":0,"a":0.298,"n":[0,-557,-823,4658,4274,-2166]},{"p":[64991,-73031,5343,-83,982,965,-597,1925,648,-2581,4919,-713,-3030,7545,-663,1952,-4743,126,3219,-7408,-504,175,-892,163,804,-1610,-80,-128,-37,-572,-257,1131,279,-113,-372,668,121,69,47,-4838,15510,295,2487,-6586,-11,2168,-5164,-634,813,-3753,-338,167,-292,-684],"d":0.448,"a":0.299,"n":[0,-557,-823,4658,4274,-2166]},{"p":[16046,-40363,3625,255,9,322,4315,-63,1267,9856,-376,487,9646,78,77,-18589,213,-578,-4028,569,-1429,-1004,-46,-247],"d":0.897,"a":0.17,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[9946,-20363,3625,255,9,322,4315,-63,1267,9856,-376,487,9646,78,77,-18589,213,-578,-4028,569,-1429,-1004,-46,-247],"d":1.217,"a":0.17,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[52715,-69803,6609,-635,1661,188,-2504,4437,-731,-5003,9594,-1120,5779,-10863,126,-3195,5530,-339,4817,-8210,-351,346,-1577,-557,-297,726,117,25,-68,904,294,-383,122,-1071,2009,-223,-5506,13669,495,5066,-11491,-248,627,-1991,252,16,1668,-513,1033,-1583,-384],"d":0,"a":0.293,"n":[0,-44,-1519,6344,5287,-1599]},{"p":[8927,-13448,3509,-703,1492,1510,857,-601,-143,582,339,-469,660,-157,-242,1519,221,560,-413,-1015,-94,4099,-576,74,-1346,-498,-432,1028,-1703,-112,-3446,758,206,-405,-521,661,-1290,622,614,-743,9,552,-927,-2994,-188,231,3844,-251,-2781,-4446,-339,2054,3810,264,-2113,-1420,345,1173,477,-559,-376,-20,132,342,-1021,425,1703,1592,-241,1096,-673,-403,1241,-328,-415,1043,114,241,-265,541,-381,503,570,-204,490,541,-107,1233,417,346,-1306,1240,324,-1788,261,-60,-664,-95,-389],"d":0.443,"a":0.347,"n":[0,1265,-714,2905,1579,-514]},{"p":[22763,-37567,4890,1056,2298,-99,678,-866,259,-119,-1301,-380,-85,-444,-350,190,-457,-185,161,-443,50,621,-820,386,32,-841,176,-585,-127,157,-320,-543,185,-954,-118,-60,-915,93,-1,-1014,1854,-409,165,1224,-74,103,-33,513,-1193,700,-426,-51,684,-67,-809,1498,199,381,647,235,-111,1534,347,1284,-1230,-220,1025,-1348,-539,119,-305,9,246,328,294],"d":0,"a":0.218},{"p":[12235,6702,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,4,-390,121,4765,-5425,-464,-2363,3042,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3548,3837,259,11453,-11611,357,-7055,7143,575,-3913,3345,-413,-1156,1434,-572],"d":0.368,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[36773,-376,4851,996,2057,-81,738,-625,305,1162,-1540,-543,-384,-1051,-275,892,-1388,371,-434,-711,259,-1021,257,152,-320,-543,173,-1057,1022,-87,-436,224,17,-555,-558,-68,-198,1998,-305,-703,44,-290,96,205,505,-721,727,-476,-336,683,-96,309,593,162,-1625,2237,239,499,1361,391,1609,-1685,-204,967,-1115,-544,226,-498,38,278,262,357],"d":0.792,"a":0.218},{"p":[61767,-29864,5218,-2346,2537,323,-12507,11099,244,9789,-10663,217,-832,561,-595,1931,-1580,-82,-311,-534,42,-62,-1136,-425,648,-734,-36,1525,-158,19,1475,213,349,-2339,-2700,1072,2570,1941,1323,1117,-1938,-693,384,1012,-549,2903,-3500,-222,-1325,2697,483,509,-826,-130,-622,1222,244,2117,-1311,-757,4415,-4273,-103,-8561,7439,-475,3673,-3495,-160,14,-498,618,-3091,2990,429,-185,-515,744,-1448,-323,-965,-303,1364,-435,-1043,-396,137,-12,835,-501,-957,-33,-649,-469,67,281,333,937,575,2052,80,-25,453,-246,507,-290,290,160,-3132,3476,-235,780,453,-130,1516,-1065,-66,766,-789,108,266,976,171,1049,-54,-59,337,-1388,-76,1571,2056,52,709,415,-597,-1350,-1784,96,339,-168,-296,4032,4965,127,5912,5199,540,-9236,-10375,-73,-673,-1146,-220,2194,789,322,-2378,-1077,-389,-861,-232,-768,85,348,-1686],"d":0,"a":0.76,"n":[0,209,-895,4447,4174,-1342]},{"p":[20945,-43836,4218,329,-293,442,598,-619,160,6061,-5848,404,-2965,3277,644,-1136,-459,-574,-1407,680,-240,-968,1601,161,480,-198,-411,2288,-3595,-164],"d":0,"a":0.118,"n":[0,-335,928,4082,3374,1917,9,397,-2702,-531,-1286,-3453]},{"p":[28906,-65175,2049,1358,3443,1388,-517,-2176,-38,-291,-453,502,3871,2992,-221,-3350,-2044,-169,-676,117,695,-265,259,-13,1389,3102,-747,-174,-3799,62,-603,-1108,1034],"d":0.268,"a":0.088,"n":[10,719,-1484,3298,2725,-1120]},{"p":[36895,-58113,7915,1546,1090,-3555,-875,123,-4152,-733,-197,-208,302,-2023,208,-25,-163,3068,216,43,1670,8997,-2233,66],"d":0.506,"a":0.059,"n":[7,1416,678,3141,2255,447]},{"p":[28780,-35575,5118,136,5498,652,509,12951,-326,-434,-15024,-516,-237,-323,-981,17,-2847,-322],"d":0,"a":0.102,"n":[0,536,-1272,5321,4095,-1172,5,-1062,2407,-2818,-1920,3177]},{"p":[13146,-20363,3625,255,9,322,4377,-75,1292,2842,-283,476,5396,-66,55,-7345,245,-571,-3569,1009,-1675],"d":0.252,"a":0.11,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[7046,-1763,3625,255,9,322,4377,-75,1292,2842,-283,476,5396,-66,55,-7345,245,-571,-3569,1009,-1675],"d":0,"a":0.11,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[13146,-27363,3625,255,9,322,4377,-75,1292,2842,-283,476,5396,-66,55,-7345,245,-571,-3569,1009,-1675],"d":0.229,"a":0.11,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[13146,-4363,3625,255,9,322,4377,-75,1292,2842,-283,476,5396,-66,55,-7345,245,-571,-3569,1009,-1675],"d":0.489,"a":0.11,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[13146,-20363,3625,255,9,322,4377,-75,1292,2842,-283,476,5396,-66,55,-7345,245,-571,-3569,1009,-1675],"d":0,"a":0.11,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[18656,-30025,3434,509,4,525,3626,-23,1078,402,-338,622,2468,-77,118,915,223,-516,-6201,654,-1399,-1400,-244,-28],"d":0,"a":0.088,"n":[0,-1161,-545,2565,2060,-2702]},{"p":[13138,-15825,3403,442,-13,538,3778,11,1096,955,-407,654,1446,-5,41,993,227,-472,-5346,1022,-1675],"d":0.238,"a":0.088,"n":[0,-1165,-545,2573,2042,-2704]},{"p":[43281,-37144,2876,-835,145,817,230,-190,166,-177,13,1358,-110,163,558,-3931,2683,-704,-9556,5319,231,11074,-5467,376,2820,-1969,440,-22,30,1051,758,252,-1400,1061,1348,-496,-233,-1089,-71,3223,2175,540,-733,-1644,-41,774,183,394,968,-284,-237,-2258,-998,-413,-896,-271,-980,365,88,-2125],"d":0,"a":0.214,"n":[9,-2150,-882,4648,2151,-2752]},{"p":[17484,-37649,2986,1961,455,1507,229,89,948,5897,2357,696,-5395,-1421,-433,1464,771,61,-1181,57,-396,-973,-195,-248,-836,-478,128,-452,159,402,-459,-635,1549,-858,-456,-976,-13,-2,-435,-2725,1614,-517,-10087,4098,-263,7141,-3293,907,5380,-3021,-505,161,-171,-1268,187,4,-95,-358,44,-1196],"d":0,"a":0.211,"n":[10,2114,1032,4704,2160,454,9,-3034,-565,-2640,-449,2218]},{"p":[12697,-23751,4272,820,-1044,-29,892,2,693,1289,-1094,-570,-1766,1543,-55,347,243,193,322,605,71,380,699,121,1698,2065,-278,-1590,-1606,-84,-3,-658,172,-614,-720,215,534,-564,134,3856,-1733,-605,-5289,1756,38,-368,-62,-232],"d":0,"a":0.124,"n":[15,1009,-1159,3073,2434,-854]},{"p":[30055,-54946,6177,0,0,0,3575,6756,-948,-3067,-5540,-255,-343,-757,-626],"d":0,"a":0.032,"n":[0,-592,-1173,5717,4942,-2038,1,322,-122,17,0,262,3,-220,2811,-2547,-2985,3660]},{"p":[34455,-54946,6177,0,0,0,3575,6756,-948,-3067,-5540,-255,-343,-757,-626],"d":0.496,"a":0.032,"r":-1,"n":[0,-592,-1173,5717,4942,-2038,1,322,-122,17,0,262,3,-220,2811,-2547,-2985,3660]},{"p":[28655,-54946,6177,0,0,0,3575,6756,-948,-3067,-5540,-255,-343,-757,-626],"d":0.445,"a":0.032,"r":-1,"n":[0,-592,-1173,5717,4942,-2038,1,322,-122,17,0,262,3,-220,2811,-2547,-2985,3660]},{"p":[19555,-54946,6177,0,0,0,3575,6756,-948,-3067,-5540,-255,-343,-757,-626],"d":0.224,"a":0.032,"r":-1,"n":[0,-592,-1173,5717,4942,-2038,1,322,-122,17,0,262,3,-220,2811,-2547,-2985,3660]},{"p":[30155,-54946,6177,0,0,0,3575,6756,-948,-3067,-5540,-255,-343,-757,-626],"d":0.427,"a":0.032,"r":-1,"n":[0,-592,-1173,5717,4942,-2038,1,322,-122,17,0,262,3,-220,2811,-2547,-2985,3660]},{"p":[28055,-55146,6177,0,0,0,3575,6756,-948,-3067,-5540,-255,-343,-757,-626],"d":0.47,"a":0.032,"r":-1,"n":[0,-592,-1173,5717,4942,-2038,1,322,-122,17,0,262,3,-220,2811,-2547,-2985,3660]},{"p":[14685,-31741,3642,319,-639,526,405,-1222,541,2613,-5343,263,314,1930,-41,-892,2474,-99,-233,946,203,-695,1000,395,-877,777,481,-411,205,92,-25,124,-442,187,433,-146,538,1134,-288,2434,5452,-302,795,3075,-233],"d":0,"a":0.169},{"p":[47756,-83584,1531,2103,294,3562,-1860,166,911,-14,-21,118,1752,3208,-194,239,837,-909,-1949,-3739,-605],"d":0.848,"a":0.044,"r":-1,"n":[1,327,-1543,3153,3056,-1362,5,-960,3019,58,-1070,3338]},{"p":[49956,-83584,1531,2103,294,3562,-1860,166,911,-14,-21,118,1752,3208,-194,239,837,-909,-1949,-3739,-605],"d":1.135,"a":0.044,"r":-1,"n":[1,327,-1543,3153,3056,-1362,5,-960,3019,58,-1070,3338]},{"p":[39856,-83584,1531,2103,294,3562,-1860,166,911,-14,-21,118,1752,3208,-194,239,837,-909,-1949,-3739,-605],"d":0.863,"a":0.044,"r":-1,"n":[1,327,-1543,3153,3056,-1362,5,-960,3019,58,-1070,3338]},{"p":[47256,-83584,1531,2103,294,3562,-1860,166,911,-14,-21,118,1752,3208,-194,239,837,-909,-1949,-3739,-605],"d":0.698,"a":0.044,"r":-1,"n":[1,327,-1543,3153,3056,-1362,5,-960,3019,58,-1070,3338]},{"p":[45756,-83584,1531,2103,294,3562,-1860,166,911,-14,-21,118,1752,3208,-194,239,837,-909,-1949,-3739,-605],"d":0.656,"a":0.044,"r":-1,"n":[1,327,-1543,3153,3056,-1362,5,-960,3019,58,-1070,3338]},{"p":[49709,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.848,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[51909,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":1.135,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[41809,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.863,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[49209,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.698,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[47709,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.656,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[47409,-74757,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.705,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[40309,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.496,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[34509,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.445,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[25409,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.224,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[36009,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.427,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[32509,-47357,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.47,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[31909,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.638,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[48509,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.613,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[35909,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.405,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[45809,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.474,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[32909,-72457,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.359,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[47209,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.845,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[40909,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.449,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[47109,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.955,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[36309,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.389,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[53509,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.664,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[36909,-51957,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.417,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[46309,-74657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.682,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[32309,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0.441,"a":0.044,"r":-1,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[36109,-47657,5313,0,0,0,1678,-1890,252,1962,-1533,641,-1317,1282,6,-2051,1895,-443,1764,378,-3205],"d":0,"a":0.044,"n":[0,12,1965,3931,2391,1564,1,-210,-972,750,1859,204,4,324,-2708,-1242,-1654,-3265]},{"p":[41011,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.848,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[47211,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":1.135,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[37111,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.863,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[44511,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.698,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[43011,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.656,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[28711,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.496,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[22911,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.445,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[13811,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.224,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[24411,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.427,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[25411,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.47,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[43811,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.613,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[24311,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.405,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[37611,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.807,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[24511,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.737,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[48011,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":1.033,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[37011,-48535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.538,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[31011,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.673,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[14011,-44135,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.524,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[48811,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.664,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[25311,-50835,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.417,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[54211,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":1.066,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[32711,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.624,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[40011,-73935,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.705,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[20311,-46535,4278,987,-1009,234,4651,-3708,259,-3948,3570,106,-567,876,82,-569,369,-294,346,513,-27,5344,5604,-115],"d":0.638,"a":0.075,"r":-1,"n":[7,528,675,3974,3618,907]},{"p":[39416,-76319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.848,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[36916,-76319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.845,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[38916,-76319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.698,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[25416,-46319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.496,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[26016,-46319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.449,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[21116,-46319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.427,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[31516,-76319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.863,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[10516,-46319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.224,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[37416,-76319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.656,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[22116,-46319,3320,534,-937,150,341,196,952,-596,361,87,1538,-1650,-203,411,948,341,-590,1231,-36,-316,364,80,4777,4187,-107,-3366,-4090,604,582,-1859,-326,784,-1058,-228],"d":0.47,"a":0.099,"r":-1,"n":[0,278,1145,2357,1494,1333,11,595,-2533,922,1286,-2343]},{"p":[56305,-77839,790,1054,143,70,669,29,4867,-1443,-645,813,385,-772,388,-665,1245,0,0,0,0],"d":0.848,"a":0.016,"r":-1,"n":[2,124,1046,4971,4582,1453,2,820,-1614,697,960,-1994,1,-964,-562,55,0,-1047,1,562,-1193,-952,-1385,246]},{"p":[58505,-77839,790,1054,143,70,669,29,4867,-1443,-645,813,385,-772,388,-665,1245,0,0,0,0],"d":1.135,"a":0.016,"r":-1,"n":[2,124,1046,4971,4582,1453,2,820,-1614,697,960,-1994,1,-964,-562,55,0,-1047,1,562,-1193,-952,-1385,246]},{"p":[48405,-77839,790,1054,143,70,669,29,4867,-1443,-645,813,385,-772,388,-665,1245,0,0,0,0],"d":0.863,"a":0.016,"r":-1,"n":[2,124,1046,4971,4582,1453,2,820,-1614,697,960,-1994,1,-964,-562,55,0,-1047,1,562,-1193,-952,-1385,246]},{"p":[55805,-77839,790,1054,143,70,669,29,4867,-1443,-645,813,385,-772,388,-665,1245,0,0,0,0],"d":0.698,"a":0.016,"r":-1,"n":[2,124,1046,4971,4582,1453,2,820,-1614,697,960,-1994,1,-964,-562,55,0,-1047,1,562,-1193,-952,-1385,246]},{"p":[54305,-77839,790,1054,143,70,669,29,4867,-1443,-645,813,385,-772,388,-665,1245,0,0,0,0],"d":0.656,"a":0.016,"r":-1,"n":[2,124,1046,4971,4582,1453,2,820,-1614,697,960,-1994,1,-964,-562,55,0,-1047,1,562,-1193,-952,-1385,246]},{"p":[51305,-77839,790,1054,143,70,669,29,4867,-1443,-645,813,385,-772,388,-665,1245,0,0,0,0],"d":0.705,"a":0.016,"r":-1,"n":[2,124,1046,4971,4582,1453,2,820,-1614,697,960,-1994,1,-964,-562,55,0,-1047,1,562,-1193,-952,-1385,246]},{"p":[43405,-77839,790,1051,143,70,667,29,4852,-1494,-544,743,505,-974,473,-372,-481,-1823,-348,1773,-97,448,-2723,-5008],"d":1.014,"a":0.032,"r":-1,"n":[2,-124,1763,3535,3427,1641,2,385,-3238,2925,730,-3037,2,812,2293,-1257,-150,2048]},{"p":[45605,-77839,790,1051,143,70,667,29,4852,-1494,-544,743,505,-974,473,-372,-481,-1823,-348,1773,-97,448,-2723,-5008],"d":1.301,"a":0.032,"r":-1,"n":[2,-124,1763,3535,3427,1641,2,385,-3238,2925,730,-3037,2,812,2293,-1257,-150,2048]},{"p":[35505,-77839,790,1051,143,70,667,29,4852,-1494,-544,743,505,-974,473,-372,-481,-1823,-348,1773,-97,448,-2723,-5008],"d":1.029,"a":0.032,"r":-1,"n":[2,-124,1763,3535,3427,1641,2,385,-3238,2925,730,-3037,2,812,2293,-1257,-150,2048]},{"p":[42905,-77839,790,1051,143,70,667,29,4852,-1494,-544,743,505,-974,473,-372,-481,-1823,-348,1773,-97,448,-2723,-5008],"d":0.864,"a":0.032,"r":-1,"n":[2,-124,1763,3535,3427,1641,2,385,-3238,2925,730,-3037,2,812,2293,-1257,-150,2048]},{"p":[41405,-77839,790,1051,143,70,667,29,4852,-1494,-544,743,505,-974,473,-372,-481,-1823,-348,1773,-97,448,-2723,-5008],"d":0.822,"a":0.032,"r":-1,"n":[2,-124,1763,3535,3427,1641,2,385,-3238,2925,730,-3037,2,812,2293,-1257,-150,2048]},{"p":[38405,-77839,790,1051,143,70,667,29,4852,-1494,-544,743,505,-974,473,-372,-481,-1823,-348,1773,-97,448,-2723,-5008],"d":0.871,"a":0.032,"r":-1,"n":[2,-124,1763,3535,3427,1641,2,385,-3238,2925,730,-3037,2,812,2293,-1257,-150,2048]},{"p":[48028,-76016,3801,525,1978,139,606,-154,230,460,-808,-161,152,-853,9,123,-649,-89,-82,-998,-365,-667,-515,15,-660,107,312,-592,-1870,804,-550,2499,-249,-435,371,-294,-328,408,-134,-677,388,121,413,729,-254,822,111,-246,80,291,-155,-78,962,22,487,971,295],"d":0.848,"a":0.12,"r":-1},{"p":[46028,-76016,3801,525,1978,139,606,-154,230,460,-808,-161,152,-853,9,123,-649,-89,-82,-998,-365,-667,-515,15,-660,107,312,-592,-1870,804,-550,2499,-249,-435,371,-294,-328,408,-134,-677,388,121,413,729,-254,822,111,-246,80,291,-155,-78,962,22,487,971,295],"d":0.656,"a":0.12,"r":-1},{"p":[9489,-2359,6753,5454,-7896,203,-1476,1488,-628,-1421,3162,-369,-1334,839,627,-917,1352,1331,312,162,-1071,382,-397,-670,518,-803,556,170,-1299,-791,799,-595,-331,-478,1217,-175,1104,-1880,447,1462,-1595,-232,-95,1346,-90,-1156,1290,698,-1485,2041,468,194,1080,1613,4194,1268,-510,-1649,-247,-1404,-3668,-688,-355,-156,-678,176,-265,496,-347,915,-162,-76,6360,-849,360,-2523,962,-428,292,459,-386,-2030,533,-1458,-3003,-538,-720],"d":0,"a":0.365,"n":[5,-2300,-1165,5157,3562,-2673,23,3253,1905,-2744,-1647,3333]},{"p":[60807,-57067,9479,-87,1617,-2553,-163,-343,19,-1447,1925,-401,-206,601,-92,1393,-2429,395,-2373,3459,-490,-864,3363,930,3169,-6766,-536,-322,1428,162,-115,-860,337,-1251,4436,-763,784,-1575,61,23,2233,-66,1256,-4422,-67,433,-862,-29,714,116,-105,1501,178,-231,-331,-1112,-366,-268,-663,-24,4976,-179,250,-3617,-621,31,-10,-487,-460,2101,-1456,411,-2532,1576,-636,-1659,356,55],"d":0.515,"a":0.301,"n":[25,1689,183,3398,3187,108]},{"p":[52025,-35035,9363,1434,689,-1750,-326,-117,81,-106,-392,-820,-17,-208,-9,9249,-1662,-938,-4461,626,-1094,-3159,965,-1799],"d":0.966,"a":0.079},{"p":[25621,-25057,8370,1487,908,-2751,-115,-262,-213,9301,-686,740,-8031,-29,-118,-993,365,-9,43,181,2183],"d":1.195,"a":0.067},{"p":[46620,-43194,5651,399,-502,684,1420,-2144,495,1028,-3631,-147,-2030,1910,17,-689,1093,-604,-835,1044,-389,-228,980,-155,-735,218,-55,101,732,196,-355,540,459,-73,612,134,-2691,2329,-18,-569,1549,492,-2148,4958,-286,2824,-2570,-283,2339,-2524,-26,221,383,65,1164,-1997,503,-518,2551,-5,783,1022,-146,775,76,30,291,-3718,-89,581,480,-165,1206,-352,-843,-535,-2076,-179,1060,-297,258,287,-1038,5,-863,-395,-78,-1388,3135,-5521,-3573,-2524,2499,1939,206,1034,-1800,1561,354,827,296,1017,1574,-1174,347,731,936,-736,3642,3415,-40,-3324,-3597,-46,-440,647,40,-825,-356,211,-684,-352,-307,-752,-468,-326,455,-721,-2,-621,-362,62,-3830,-1318,316,11718,2886,-316,-3830,-1318,-62,-621,-362,2,455,-721,326,-752,-468,307,-684,-352,-211,-825,-356,-40,-440,647,46,-3324,-3597,40,3642,3415,736,731,936,-347,1574,-1174,-1017,827,296,-354,-1800,1561,-1034,1939,206,-2499,-3573,-2524,5521,4471,1101,-129,2782,-1924,-815,-3146,1116,-423,-600,153,58,-978,657,-685,-163,51,-1583],"d":0,"a":0.729,"n":[0,-1784,-253,3604,2543,-3001]},{"p":[9322,1038,2314,714,1238,837,1113,1032,831,802,-458,1275,124,-1292,332,767,-611,231,-1034,-437,106,2447,-1172,-242,-1464,-1,-60,3482,-2468,863,-799,-274,-518,-4771,3501,-500,532,-958,-82,-1236,1032,-375,3075,-3028,-160,-3185,2982,91,-147,82,507,583,-1269,104,-125,1109,500,2624,-6428,-267,-2067,2506,-683,-655,1945,314,-382,1275,232,-154,-966,-127,7,1288,422,-272,-982,-110,-695,-2924,-50,-1059,350,-179,-1158,486,-195,-1073,281,-49,1415,2237,206,-2694,-702,178,-763,616,174,2525,1849,331,-465,843,1290,-767,-463,-998,4755,-219,0,3943,-308,653,-3126,458,381,1767,1535,-997,-2185,-115,-597,-1032,19,81,-266,1375,-564,-5270,13663,26,434,879,-309,4509,-14131,-322,-1337,7719,1210,1469,-6459,-178],"d":0,"a":0.673,"n":[35,-2307,-694,4819,3926,-2849,1,0,0,0,0,0,11,2641,1657,182,816,4086]},{"p":[13602,-31751,3638,4708,-109,1282,1432,-398,280,-460,377,-63,-3780,240,-701],"d":0.823,"a":0.062,"n":[4,852,417,4116,3549,456]},{"p":[40092,-61360,6132,-3551,2462,633,-3343,4488,715,4495,-3699,-197,-160,823,-179,1332,-1320,306,-760,1172,-478,-994,4128,-390,1208,-2115,15,1631,-4770,-397,-875,3311,-44,-82,4302,-310,1050,-5376,-247,562,-1341,-201,1561,650,-836,-677,-1411,-230,475,-217,233,248,-545,233,2384,-1058,428,-732,-1133,189,151,-1185,344,-27,-937,275,2078,-3505,-373,-2544,1643,-287,-1336,1320,590,491,-1966,1132,-427,-1664,519,-1883,1497,-288,-719,-91,-817,-626,1942,-456,-253,1782,-138,-412,875,-6,-675,571,167,279,751,272,384,455,386,210,664,-350,-975,721,-213],"d":0,"a":0.548},{"p":[12629,4263,4702,218,-1503,550,1115,-1812,528,2558,-3153,242,11478,-16303,-451,-11079,16760,53,-3561,5186,-587,202,-549,-318,-359,546,-117,-251,443,523,281,-522,280,724,-594,-211,1079,-1739,550,752,-251,141,39,-586,-236,5562,-6128,1249,-7274,7578,-648,-1201,1983,-977],"d":0,"a":0.286,"n":[17,-270,-920,4554,4218,-1856]},{"p":[14377,-7171,5691,364,2705,-299,1896,428,-870,-863,-1829,-230,-312,-612,71,725,36,255,407,-473,298,2513,-1276,332,-2101,-292,129,-379,-221,187,3116,-3414,430,608,-2328,-373,-2544,1643,-287,-648,-199,896,678,-3925,1317,-2720,5751,-20,-560,341,-134,-707,-4877,-1009,45,6076,-234,-847,-1218,-241,105,1792,-57,-236,575,51,-1363,-45,195,-242,877,597,69,1660,-536,1069,-121,83,-957,1084,557,-946,1548,342,818,-410,339,-599,1832,-300,2005,-2284,-57,793,-867,287,-1372,2423,-498,-523,2953,-337,860,-1127,-18,1706,-5037,-397,-483,1315,109,-429,3911,-434,531,336,-144],"d":0.436,"a":0.548},{"p":[37759,-68031,5812,-64,954,1107,-407,1370,587,-2469,4922,-690,1252,-2779,-17,312,-1736,493,266,-1388,362,908,-535,-764,-2092,4541,-696,-884,1066,367,1005,-894,-373,1527,-4421,421,-322,1268,44,248,-22,-304,-799,2159,383,-2475,6682,-458,648,928,236],"d":0,"a":0.253,"n":[0,-1486,-984,3565,3487,-2557,6,-594,-170,1192,-42,-78,10,2895,3079,-576,-516,3806]},{"p":[33764,-53241,8839,1726,404,-3391,-64,-436,205,2799,-814,-155,-1290,1052,-75,-251,690,276,-563,1051,268,-1126,-7,426,-619,80,571,-544,-486,49,-875,2833,-503,-693,71,-115,-1241,-53,-8,1915,-3170,326,-670,415,-231,513,-816,-563,-1132,1830,388,242,-1065,-638,-419,281,-191,2373,-890,-1586,255,20,-3287,-123,-283,-42,-382,166,-563,338,-1746,563,-420,182,42,-262,-212,3163,-6,402,1220,199,480,156,-3890,2751,-6,1933,-1699,49,-2621,236,528,1416,-1234,-139,1755,-567,2,-20,-193,2544],"d":0.403,"a":0.261},{"p":[7458,17700,5306,49,-3203,785,507,630,-270,-145,-2066,-236,595,-461,136,792,-1567,226,-435,562,-666,-326,2475,307,1261,-3279,-277,-1776,5807,60,-43,86,446,-79,-2494,-617,881,1098,669,-1046,1293,-762,1043,-1954,-327,-65,-615,587,745,-792,43,-1598,3303,660,891,-1202,80,2715,-3506,-602,122,909,287,-988,2182,-197,280,779,-119,-1219,1268,-102,541,413,147,-647,1238,-693,-1090,10,-1,-185,805,356,-509,786,376,-850,777,531,-897,77,515,871,-2307,39,412,-227,-753,-680,822,-167,-924,542,260,-1358,502,192,1652,-510,123,-1376,1176,-555,1325,-971,350,-14,556,876,2015,-611,-835,930,363,-571,377,862,-52,-840,-2428,670,451,2049,-433,-882,1507,31,-765,-3007,491,-359,181,140,-18,-699,-75,-315,-286,91,-1219,-192,409,1358,-373,-484,-802,70,-179,-318,-388,-6,-1305,-761,-350,112,-59,-1579],"d":0,"a":0.567,"n":[0,1096,1683,4018,3183,994]},{"p":[36137,-21309,8514,-1462,515,-2649,1331,-468,-239,-1713,1367,65,-2514,3324,307,-2585,1294,-116,3186,-3932,181,1078,-1380,181,892,-975,158,460,-1273,-549,926,-359,-188,1068,-98,29,1478,-2862,53,42,809,248,1429,-1041,-422,-3070,4186,7,-185,90,582,88,195,26,3626,-3779,-238,-1322,2145,-41,-977,1366,-17,-42,591,29,-4,932,-597,-352,410,-369,348,579,124,333,934,750,-1651,-1824,911,-513,-166,-312,-310,696,0,-859,1584,754,1276,-1472,-529,219,2026,-1034,-114,-1974,233,422,411,-268,921,1457,-486,452,-491,-220,885,-718,150,-776,-1425,-207,-854,-573,-332],"d":0,"a":0.346,"n":[1,-586,-1782,3751,3519,-1889,25,2526,1290,252,-486,1640]},{"p":[29505,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.496,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[42305,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.662,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[23705,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.445,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[36505,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.611,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[14605,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.224,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[27405,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.39,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[25205,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.427,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[38005,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.593,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[26205,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.47,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[39005,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.636,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[21105,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.638,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[33905,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.804,"a":0.016,"r":-1,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[25105,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0,"a":0.016,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[37905,-47839,790,1036,139,70,655,29,4787,-1411,-633,795,385,-780,394,-665,1245,0,0,0,0],"d":0.166,"a":0.016,"n":[2,-104,1726,3457,3388,1631,2,1060,-2249,2140,2081,-2132,1,-798,-632,153,0,-934,1,361,-1144,-1036,-1368,86]},{"p":[36084,-47794,3783,634,1901,177,806,15,217,14,-1253,-180,360,-621,16,-196,-581,-96,6,-855,-353,-507,-605,15,-607,-285,402,-698,-1086,714,-660,1921,-296,-361,637,-300,-166,403,-75,-896,389,108,125,1222,-493,821,643,-187,536,682,182,729,-347,149],"d":0.496,"a":0.12,"r":-1},{"p":[30184,-47894,3783,634,1901,177,806,15,217,14,-1253,-180,360,-621,16,-196,-581,-96,6,-855,-353,-507,-605,15,-607,-285,402,-698,-1086,714,-660,1921,-296,-361,637,-300,-166,403,-75,-896,389,108,125,1222,-493,821,643,-187,536,682,182,729,-347,149],"d":0.47,"a":0.12,"r":-1},{"p":[35127,-21152,7917,-1306,497,-2274,-447,960,66,-1472,2156,288,-3319,2380,-106,2571,-3407,76,993,-1480,195,1755,-955,79,-274,-421,165,621,-470,-223,320,-412,-377,457,-885,-175,1802,-2209,102,1460,-1843,262,1001,117,-415,-3509,4756,611,3766,-3548,-245,-1384,2424,-37,-1619,1708,-7,622,424,25,123,1430,-901,275,1041,53,-553,121,750,-1475,-1638,911,-513,-166,-312,-310,696,0,-1249,2426,656,1767,910,-3555,-484,-3060,-81,602,616,-1100,362,1542,-2348],"d":0,"a":0.315,"n":[23,1940,-492,4003,3033,-249]},{"p":[40273,-23733,7477,1634,669,-3028,1579,411,83,-1964,-718,489,949,-189,278,214,-431,85,372,-965,-124,-953,-106,-49,544,-1175,-34,-1342,881,108,-456,-316,478,-1229,-360,-227,-829,512,-38,-292,838,-270,-177,630,-54,-474,388,413,1339,369,-286,-459,307,81,-1392,1478,238,571,230,153,422,121,90,165,295,-50,1052,-838,397,-29,80,-183,-21,3897,-505,1283,-1490,-402,1121,-1648,-149,479,-1168,226,713,-844,321,198,-768,-451,-896,-898,-444,1632,-1691,-590,-2449,1217,-15,-733,653,-109,-297,296,-527],"d":0.465,"a":0.295,"n":[34,1106,-314,2300,1522,-277]},{"p":[10050,14350,4423,5859,1443,-316,-3830,-1318,-62,-621,-362,2,455,-721,326,-752,-468,307,-684,-352,-211,-825,-356,-40,-440,647,46,-3324,-3597,40,3642,3415,736,731,936,-347,1574,-1174,-1017,827,296,-354,-1800,1561,-1034,1939,206,-2499],"d":0.405,"a":0.125},{"p":[21250,19750,4423,5859,1443,-316,-3830,-1318,-62,-621,-362,2,455,-721,326,-752,-468,307,-684,-352,-211,-825,-356,-40,-440,647,46,-3324,-3597,40,3642,3415,736,731,936,-347,1574,-1174,-1017,827,296,-354,-1800,1561,-1034,1939,206,-2499],"d":0.664,"a":0.125},{"p":[11750,15350,4423,5859,1443,-316,-3830,-1318,-62,-621,-362,2,455,-721,326,-752,-468,307,-684,-352,-211,-825,-356,-40,-440,647,46,-3324,-3597,40,3642,3415,736,731,936,-347,1574,-1174,-1017,827,296,-354,-1800,1561,-1034,1939,206,-2499],"d":0.417,"a":0.125},{"p":[6750,14350,4423,5859,1443,-316,-3830,-1318,-62,-621,-362,2,455,-721,326,-752,-468,307,-684,-352,-211,-825,-356,-40,-440,647,46,-3324,-3597,40,3642,3415,736,731,936,-347,1574,-1174,-1017,827,296,-354,-1800,1561,-1034,1939,206,-2499],"d":0,"a":0.125},{"p":[27467,-60403,5415,1260,960,193,-131,327,-204,954,1523,14,815,2530,33,-1217,449,-2,-945,631,102,-721,-3196,12,-792,1073,1044,617,-297,-989,-481,-336,-472,-2021,2821,124,261,-2580,-8,515,-1639,-261,-1768,1000,-512,785,-1385,54,14,-967,379,372,-1108,437,511,-1438,-207,631,-771,454,1231,-16,-223,635,-1747,574,197,1810,554,625,-822,134,1952,-2712,-354,-1040,2956,-106,2390,-1237,-357,-3008,3347,22,691,207,287,-1072,619,169,-161,508,-590,865,295,-174,-429,-347,2307],"d":0,"a":0.38,"n":[0,-2010,-97,4025,2437,-3093]},{"p":[24379,-47618,4233,1346,-414,150,2019,-5,1091,1589,-1064,440,-2757,487,-525,3544,-313,-341,-4714,1246,-716],"d":0.53,"a":0.064,"n":[0,-1403,-340,2887,2540,-2904,6,2475,817,1625,925,3323]},{"p":[34915,-32806,5684,-1606,-872,-100,-66,137,678,-835,1076,-417,-396,848,-37,-734,1628,207,650,544,230,198,777,385,341,720,-84,1812,-3264,-215,345,-243,-621,-200,385,-66,202,286,-258,189,-733,238,650,844,-361,101,-999,-159,540,178,30,5,-530,207,659,-623,-360,55,-508,-238,1607,-1412,-165,1335,-2071,705,-1354,-409,181,-1703,1408,149,244,-1502,315,-1339,1768,-90,-411,-891,93,-531,671,2,-392,1189,-23,-177,750,-226],"d":0,"a":0.277},{"p":[6775,-296,2737,445,-1228,413,932,-628,279,5169,-4773,-54,1681,-1565,460,-2382,3120,-10,1296,-385,-435,338,-359,679,-5995,4197,-468],"d":0,"a":0.176,"n":[8,-8,-1239,2478,2161,-1577]},{"p":[12602,-10757,5411,13,1726,120,1130,866,-443,901,-714,147,-995,-1501,91,-28,-379,-295,1833,-662,-299,-150,-792,-175,637,-993,434,603,-1726,456,-1344,336,139,-45,-1671,319,-1917,2147,-34,-628,-353,78,-477,1710,-17,-880,420,-248,-48,858,-100,529,212,237,446,369,432,-2235,359,-404,-486,1034,-41,1258,59,66,-1042,1436,270,-1206,2760,430,1054,501,-53,2009,-2338,-951,527,-751,-159],"d":0.326,"a":0.277},{"p":[30983,-58691,6391,-6425,18829,-276,4462,-13183,246,2428,-4473,-2496,-89,-183,-608,374,810,-2691,-436,-1247,-566],"d":0,"a":0.103,"n":[0,-348,-1424,6127,5113,-1810,2,-1600,2145,-1972,-2251,4597]},{"p":[14356,-9855,7306,1537,630,-2396,210,157,335,-378,-747,81,4752,-1616,146,-5158,1005,-584,481,-89,-98,413,160,611,1377,-1437,184,-1624,461,253,-589,48,-281,-58,244,48,-614,738,349,705,-1592,75,-532,518,19,-288,-833,121,-658,148,69,-820,-20,-110,-817,752,-452,315,1070,-203,-1139,659,-54,622,438,47,-723,753,64,2216,-1384,869,-619,115,499,88,50,1921,-674,2607,-1850,992,-953,-574,-1665,4409,-728,1401,-1835,479,-787,1294,-448,1087,-1935,112,371,-1931,-286,178,-1210,-684,-71,725,-268,47,-665,10,337,396,1129,-317,1370,-191,-172,-5,441,-117,1034,-290,311,-2606,-744,-126,905,-90,-32,1581,493,100,-1558,-446],"d":0.253,"a":0.345,"n":[25,-1297,-2717,6021,2646,-2016]},{"p":[40883,-78527,3772,3696,-73,998,5604,-516,494,-3419,492,-146,-3539,133,-366,-1074,164,-488],"d":0.848,"a":0.075,"r":-1},{"p":[43083,-78527,3772,3696,-73,998,5604,-516,494,-3419,492,-146,-3539,133,-366,-1074,164,-488],"d":1.135,"a":0.075,"r":-1},{"p":[32983,-78527,3772,3696,-73,998,5604,-516,494,-3419,492,-146,-3539,133,-366,-1074,164,-488],"d":0.863,"a":0.075,"r":-1},{"p":[40383,-78527,3772,3696,-73,998,5604,-516,494,-3419,492,-146,-3539,133,-366,-1074,164,-488],"d":0.698,"a":0.075,"r":-1},{"p":[38883,-78527,3772,3696,-73,998,5604,-516,494,-3419,492,-146,-3539,133,-366,-1074,164,-488],"d":0.656,"a":0.075,"r":-1},{"p":[29900,-48412,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0.496,"a":0.06,"r":-1,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[24100,-48412,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0.445,"a":0.06,"r":-1,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[18100,-52512,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0.538,"a":0.06,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[15000,-48412,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0.224,"a":0.06,"r":-1,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[25600,-48412,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0.427,"a":0.06,"r":-1,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[8200,-17812,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0.611,"a":0.06,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[26600,-48412,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0.47,"a":0.06,"r":-1,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[25500,-48412,3266,343,-27,496,3834,-56,1070,3087,-491,427,-2318,473,-122,-3555,114,-411],"d":0,"a":0.06,"n":[0,-947,-502,2143,1960,-2654,5,2015,943,2531,1821,3046]},{"p":[45394,-82225,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.848,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[31694,-55825,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.496,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[47594,-82225,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":1.135,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[25894,-55825,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.445,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[44994,-82225,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.807,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[27494,-55825,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.737,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[37494,-82225,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.863,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[16794,-55825,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.224,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[44894,-82225,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.698,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[27394,-55825,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.427,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[43394,-82225,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.656,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[28394,-55825,4040,-401,1328,388,507,2531,347,957,-1729,31,750,-594,-270,-70,-823,-145,315,-370,37,466,-565,-73,249,-1207,165,619,-1978,167,-1645,804,-153,-1189,1578,-360],"d":0.47,"a":0.096,"r":-1,"n":[11,112,-813,3729,3339,-1433]},{"p":[7548,1067,4458,213,-451,985,532,-1061,406,2624,-5068,165,-745,746,-693,-1271,3682,423,1655,-3675,275,1647,-1068,236,-3460,4497,-276,2463,-4546,-130,-1020,2720,113,-1911,3298,430,5721,-10041,-208,-1209,3715,540,-3430,5208,443,-527,1433,321,-547,489,-860,1800,1566,-572,-1685,-16,20,-752,180,63,-1222,13377,-14,-256,-1487,145,618,-7848,442,90,7308,-531,483,-5945,91,171,-5270,89,0,1,88,156,-1970,-4875,-197,1822,2561,-4773,2263,67,2259,-1365,35,81,640,87,1341,-456,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0,"a":0.586,"n":[0,450,1621,3364,2006,1300,26,1064,-123,895,896,-520,2,26,-1342,-1164,-1041,-679,11,-345,-1181,54,1254,-810]},{"p":[18860,-21289,6019,1660,-2825,987,-261,1403,148,197,-1226,-899,-1215,3844,2074,1159,-540,-3078,854,-554,97,3958,-981,88,1378,-268,918,-5689,1500,-1011,-464,-136,33,116,73,2254],"d":0.736,"a":0.111},{"p":[45204,-7527,1574,-59,1596,2561,-4773,2263,67,2259,-1365,35,81,640,87,1341,-456,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0.496,"a":0.116,"n":[1,1540,156,3095,1861,101,11,-345,-1181,54,1254,-810]},{"p":[44704,-4827,1574,-59,1596,2561,-4773,2263,67,2259,-1365,35,81,640,87,1341,-456,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0.836,"a":0.116,"n":[1,1540,156,3095,1861,101,11,-345,-1181,54,1254,-810]},{"p":[23404,-4827,1574,-59,1596,2561,-4773,2263,67,2259,-1365,35,81,640,87,1341,-456,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0.445,"a":0.116,"n":[1,1540,156,3095,1861,101,11,-345,-1181,54,1254,-810]},{"p":[21804,1073,1574,-59,1596,2561,-4773,2263,67,2259,-1365,35,81,640,87,1341,-456,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0.656,"a":0.116,"n":[1,1540,156,3095,1861,101,11,-345,-1181,54,1254,-810]},{"p":[35604,-2827,1574,-59,1596,2561,-4773,2263,67,2259,-1365,35,81,640,87,1341,-456,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0.557,"a":0.116,"n":[1,1540,156,3095,1861,101,11,-345,-1181,54,1254,-810]},{"p":[51980,-78549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.613,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[36780,-48549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.405,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[55380,-78549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":1.135,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[35380,-48549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.445,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[52780,-78549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.807,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[32480,-48549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.737,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[45280,-78549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.863,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[49780,-78549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.682,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[33180,-48549,7871,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.441,"a":0.001,"r":-1,"n":[1,539,-1659,7424,6297,-1257,1,737,861,-479,0,698,1,-457,-742,479,0,-523,1,-1297,3302,164,0,2918,1,-656,-635,-455,0,523,1,507,578,436,0,-436]},{"p":[43106,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.613,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[47906,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.972,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[46506,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":1.135,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[41806,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.845,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[41706,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.955,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[48106,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.664,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[39006,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.652,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[40906,-80921,4438,2114,2190,-5,1949,1474,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.682,"a":0.073,"r":-1,"n":[0,-181,-798,3856,3551,-1793]},{"p":[27123,-53911,4519,2097,2180,-86,1966,1484,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.405,"a":0.073,"r":-1},{"p":[25723,-53911,4519,2097,2180,-86,1966,1484,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.445,"a":0.073,"r":-1},{"p":[32123,-53911,4519,2097,2180,-86,1966,1484,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.449,"a":0.073,"r":-1},{"p":[27523,-53911,4519,2097,2180,-86,1966,1484,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.389,"a":0.073,"r":-1},{"p":[28123,-58211,4519,2097,2180,-86,1966,1484,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.417,"a":0.073,"r":-1},{"p":[23523,-53911,4519,2097,2180,-86,1966,1484,314,-3272,-3130,4,385,-368,296,2272,-2241,-183,2315,-2258,-446],"d":0.441,"a":0.073,"r":-1},{"p":[54579,-46204,3134,689,-266,414,-28,-21,683,705,-954,184,-887,921,430,2700,-3808,251,-2334,1996,31,-424,-386,562],"d":0.72,"a":0.046,"r":-1,"n":[7,384,-1182,5329,4551,-1257]},{"p":[47679,-53604,3134,689,-266,414,-28,-21,683,705,-954,184,-887,921,430,2700,-3808,251,-2334,1996,31,-424,-386,562],"d":0.474,"a":0.046,"r":-1,"n":[7,384,-1182,5329,4551,-1257]},{"p":[37579,-48404,3134,689,-266,414,-28,-21,683,705,-954,184,-887,921,430,2700,-3808,251,-2334,1996,31,-424,-386,562],"d":0.359,"a":0.046,"r":-1,"n":[7,384,-1182,5329,4551,-1257]},{"p":[23379,-46204,3134,689,-266,414,-28,-21,683,705,-954,184,-887,921,430,2700,-3808,251,-2334,1996,31,-424,-386,562],"d":0,"a":0.046,"n":[7,384,-1182,5329,4551,-1257]},{"p":[41879,-47104,3134,689,-266,414,-28,-21,683,705,-954,184,-887,921,430,2700,-3808,251,-2334,1996,31,-424,-386,562],"d":0.611,"a":0.046,"r":-1,"n":[7,384,-1182,5329,4551,-1257]},{"p":[49098,-59707,7073,-3334,7173,-99,-1109,4448,-241,1604,-2372,-541,604,-2158,379,1979,-4273,-526,-621,1517,624,632,155,-434,-49,-13,43,525,-2,-557,565,-1159,-477],"d":0,"a":0.205,"n":[0,-40,-1276,6090,5659,-1603]},{"p":[36135,-27454,8244,-1598,-582,-3117,467,-17,164,-302,-292,-560,-549,106,17,-1562,278,1111,1847,893,294,-249,654,52,-933,1759,-286,-815,2355,-117,1563,-550,-95,695,764,-120,1487,-3180,71,991,-538,-139,780,-511,-38,593,-1118,-438,-392,-509,-333,1006,-901,-323,52,-790,-234,1683,-1652,-12,-3225,3242,-148,341,313,3826],"d":0.57,"a":0.21},{"p":[53147,-12032,2532,-1220,1153,1374,-530,310,1122,204,-248,420,-1067,897,-194,1347,-1488,91,430,-394,588,-6696,2408,425,-693,-971,-453,3410,-1475,318,2323,-556,-355,-264,-965,-603,-368,-786,-170,727,-1129,455,1362,-48,268,1020,-1523,541,1225,-871,-65,4,2071,-56,1137,-993,283,529,-1162,-746,2294,-1987,302,-3743,4932,592,1898,-2804,-143,-2438,3843,506,-106,216,917,2525,-1072,-617,816,676,366,-2694,2174,-1646,985,-378,-203,4224,-1093,59,-5479,891,583,1191,19,136,5059,-414,-594],"d":0,"a":0.43},{"p":[14664,22503,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.807,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[15264,17403,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.998,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[12164,16103,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.825,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[12164,21903,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.474,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[-1336,17803,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.359,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[19564,17403,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.845,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[17664,16703,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.449,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[17364,17403,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.955,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[6664,17403,1667,727,-332,730,85,90,489,-354,-23,557,806,-738,432,-794,697,463,1807,-2547,20,-1518,1570,75,-187,-276,124,-175,-568,569],"d":0.389,"a":0.044,"r":-1,"n":[9,306,-1036,4724,4101,-1283]},{"p":[31573,-48248,4969,0,0,0,768,-2023,-602,623,-57,-105,1484,-754,199,-1371,2180,-876,-988,317,-55,-160,163,-376],"d":0.737,"a":0.038,"r":-1,"n":[0,97,1166,4824,3976,1488,1,-781,-258,-66,0,729,6,1786,-1389,-2352,-2084,-2629]},{"p":[16502,-51051,3638,3673,-20,1066,4385,3,265,29239,644,347,-32788,-664,-236,-3018,148,-644],"d":0.77,"a":0.183,"n":[5,852,417,4116,3549,456]},{"p":[57629,-61158,4974,-420,-13,574,-994,43,278,-4853,325,-23,1800,-77,373,2278,-195,507,1058,-22,680,-281,563,100,-1515,-47,-1277,-5319,643,-869,4303,-466,-732,1396,130,-357,17785,-2554,4510,-15351,3363,-2237,-44,90,174,-1065,3132,-334,-4369,12566,-649,-3273,11214,524,8835,-27376,1809,2263,-424,-2690,10531,-1822,689,-10554,832,-274,-4422,190,274,-10554,832,-689,9028,-739,398,2643,-133,117,0,-1,116,-611,-195,-231,-1504,63,-322,-1300,269,-275,9018,-382,275,-1300,269,322,-1504,63,231,-611,-195,-116,1024,-53,-226,-2022,2034,-1489,-1304,-962,17,0,0,17,0,-1,16,-1287,1248,34,378,80,47,456,-203,58,510,589,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0,"a":0.682,"n":[0,651,630,4298,3979,769,21,1096,175,-452,-529,-337,3,-1830,548,1731,1137,1200,5,-1302,-1311,-238,-477,1480,6,2925,114,-2244,-2249,-3011,14,-345,-1181,54,1254,-810]},{"p":[16209,-19318,6153,2508,-7251,52],"d":0,"a":0.026,"n":[1,-249,-1226,5604,4964,-1771]},{"p":[16209,-19318,6153,-2507,7251,-51,1324,-2716,-545,1108,-3518,-432,1,0,-433,-1792,-146,-3118,1807,725,2561,-4773,2263,67,2259,-1365,35,81,640,87,1341,-456,3,1195,-918,-333,710,2,-272,38,-904,-11,748,-105,376,-133,-844,-309,1116,-735,-262,2792,-1736,378],"d":0.176,"a":0.171,"n":[4,373,1842,3759,2815,1371,2,1167,-1686,-664,-954,-1270,11,-345,-1181,54,1254,-810]},{"p":[69950,-64475,3516,1181,-44,159,-685,254,1043,365,-67,807,8237,-1581,-327,-7693,1721,1060,-784,288,123,-204,116,1050,-184,924,-152,-962,1040,-231,-3622,10185,-541,367,-1335,8,2250,-6207,-474,-3928,11532,6,4888,-14467,373,-20,-741,-234,-4225,10178,501,1943,-5711,-584,1959,-4264,267,-1039,623,-177,-65,-601,-27,-6,-793,-97,-894,-1036,-747,255,-1232,-445,941,-397,-323],"d":0,"a":0.372,"n":[24,-403,-1726,3545,2733,-1800]},{"p":[12211,11500,2882,338,2330,-44,282,-714,112,173,-310,514,1065,57,1261,60,-865,739,303,-760,758,-732,-349,311,413,-910,-93,19,-1009,-102,1594,-3935,-109,-1523,1470,-773,-455,1030,-199,752,-4537,213,190,-3200,166,-1659,7311,-474,-499,1575,68,1,-80,-597],"d":0,"a":0.224,"n":[0,-426,-998,2170,1729,-1974,17,-343,-632,1435,1051,-37]},{"p":[43231,-52139,6603,641,-879,419,-641,879,0,0,0,0],"d":0.598,"a":0.004,"r":-1,"n":[0,-661,1303,6224,5282,2040,1,1778,-2568,663,336,-2887,1,217,655,-442,0,418,1,-924,-878,152,0,-873]},{"p":[18930,-24867,5320,594,-4280,-90,-272,1384,-597],"d":0,"a":0.024,"n":[2,-769,-1630,3605,2780,-2011]},{"p":[18930,-24867,5320,-547,2927,316,-1932,8775,-166,190,-3200,-213,752,-4537,199,-455,1030,773,235,-1763,54,-1,1,55,-163,-703,102,19,-1009,93,413,-910,-311,-732,-349,-758,303,-760,-739,60,-865,-1261,1065,57,-514,173,-310,-112,282,-714,44],"d":0.174,"a":0.2,"n":[16,-426,-998,2170,1729,-1974]},{"p":[22789,-37132,6712,0,0,0,-1937,3866,-842,-1923,6566,-517,2234,-5186,349,323,-2139,263,476,226,-251,-377,1200,167,711,-2841,-561],"d":0,"a":0.114,"n":[0,-269,-2408,4847,3020,-1682,1,468,1109,1136,2350,263,7,607,2911,-2380,-2178,2526]},{"p":[20138,-19595,4860,1075,-1278,837,2682,-2096,678,4504,-2796,-165,-4308,3221,253,-2894,2040,-70,-776,605,-452],"d":0.264,"a":0.079,"n":[0,-596,1742,3682,2916,1901,6,1000,-2721,1406,1837,-3081]},{"p":[22300,-22700,0,16,3248,3781,-118,-2105,675,69,12,1978,6122,7289,-622,-3284,-5235,-88,-240,-1305,-273,-1665,-1486,-404,-329,-221,-649],"d":0.493,"a":0.083,"n":[3,-1950,-23,3899,2895,-3130,5,2908,57,218,623,3166]},{"p":[22300,-22700,0,16,3248,3781,-118,-2105,675,69,12,1978,6122,7289,-622,-3284,-5235,-88,-240,-1305,-273,-1665,-1486,-404,-329,-221,-649],"d":0.56,"a":0.083,"n":[3,-1950,-23,3899,2895,-3130,5,2908,57,218,623,3166]},{"p":[42093,-27445,6502,1056,-1310,-4,-101,-257,169],"d":0.474,"a":0.012,"n":[0,-1846,-621,3895,1950,-2817,2,1678,-920,2539,3384,1138]},{"p":[29593,-27445,6502,1056,-1310,-4,-101,-257,169],"d":0.359,"a":0.012,"n":[0,-1846,-621,3895,1950,-2817,2,1678,-920,2539,3384,1138]},{"p":[18093,-27445,6502,1056,-1310,-4,-101,-257,169],"d":0,"a":0.012,"n":[0,-1846,-621,3895,1950,-2817,2,1678,-920,2539,3384,1138]},{"p":[7388,-23618,4181,1434,-630,113,530,-270,813,603,-599,487,3167,-1309,419,8732,-3563,378,-10720,4314,-720,-2551,1401,-656],"d":0.474,"a":0.115,"n":[7,1230,-136,4982,4012,-110]},{"p":[9656,-24490,3836,2379,-1368,579,-1180,354,569,1578,-1238,533,8514,-5919,408,-8321,6277,298,904,-1143,-856,-2683,2394,-1190,-378,562,-354],"d":0.359,"a":0.108,"n":[0,-1298,201,2628,2302,2988]},{"p":[12921,-1842,6361,1485,-5302,102,3568,-9335,392,4600,-10515,-214,-7199,19197,159,782,1716,1571,-6025,3450,-7220,514,911,-1151,4550,-244,1151,514,911,7220,-2789,-789,0,2012,5024,-1761,-1840,-2139,-59,811,20574,-87,-391,-16553,-453,218,-2700,38,-150,-2264,103,-16,-484,0,722,440,474,-311,-1442,158,324,-95,2633],"d":0,"a":0.405,"n":[0,271,1278,5792,5089,1362,5,307,-4201,166,-66,-2738,4,0,0,0,0,0,1,885,2750,1174,1674,1258]},{"p":[26146,13009,4170,3027,1307,1234,116,-1401,305,-1116,-832,-452,-592,-348,-196,594,-1239,147,946,-2636,484,-6,-1403,-386,-1523,3298,192,-1364,2483,616,1005,-3585,1557,49,1873,-1217,223,522,-326,267,-766,429,-295,-87,-520,1913,-3792,15,-2286,4106,165,1722,-3982,-362,1712,-5895,-315,-3851,10183,422,1608,-4579,352,-1966,5837,-276,-219,182,-1117,-48,376,-229],"d":0.555,"a":0.296,"n":[23,-422,-1720,3542,2111,-1811]},{"p":[22780,-32516,5022,84,913,613,-357,1412,235,-3024,5990,242,2798,-2629,3011,-1749,-2011,-2169,1654,-2462,-2407,-1078,-1725,-3683,418,-390,-864,2508,1804,864,418,-390,3683,-988,-1908,2571,1297,-1787,1920,-1096,2200,-280,3430,-1476,-1639,4045,-3817,-1148,-5851,4524,325,-800,948,-302,616,-258,307,-914,968,387,-543,743,-1007,402,1468,-53,-1264,-98,-30,-2074,7476,396,-232,-852,-570,1474,-6393,-418,-594,3633,717,446,-3009,40,-1871,2621,-499,1138,-3242,-3,54,-1037,534,279,-718,52,-1739,-424,-595,1172,-717,-781],"d":0,"a":0.382,"n":[0,-565,-1848,3865,3013,-1868,6,1479,3192,-615,-285,2842,4,0,0,0,0,0]},{"p":[42955,-74691,4561,194,-232,328,3029,-3137,456,-473,747,179,-2101,1990,-382,1407,934,-3353],"d":0.698,"a":0.039,"r":-1,"n":[0,-28,1695,3390,2737,1587,4,230,-3222,-310,-423,-3026]},{"p":[41455,-74691,4561,194,-232,328,3029,-3137,456,-473,747,179,-2101,1990,-382,1407,934,-3353],"d":0.656,"a":0.039,"r":-1,"n":[0,-28,1695,3390,2737,1587,4,230,-3222,-310,-423,-3026]},{"p":[56865,-74812,4757,0,0,0,3334,-3480,553,52,226,1],"d":0.887,"a":0.032,"r":-1,"n":[0,-20,1763,3527,2141,1582,1,-107,-880,637,1665,132,2,335,-2410,-1083,-1416,-3150]},{"p":[55365,-74812,4757,0,0,0,3334,-3480,553,52,226,1],"d":0.845,"a":0.032,"r":-1,"n":[0,-20,1763,3527,2141,1582,1,-107,-880,637,1665,132,2,335,-2410,-1083,-1416,-3150]},{"p":[26165,-47212,4718,0,0,0,4317,-4443,742,-2355,2570,41,-1535,1455,-359,1629,720,-3353],"d":0.427,"a":0.039,"r":-1,"n":[0,-23,1763,3527,2123,1584,1,-216,-836,747,1651,239,3,441,-2454,-1194,-1460,-3262]},{"p":[27165,-47212,4718,0,0,0,4317,-4443,742,-2355,2570,41,-1535,1455,-359,1629,720,-3353],"d":0.47,"a":0.039,"r":-1,"n":[0,-23,1763,3527,2123,1584,1,-216,-836,747,1651,239,3,441,-2454,-1194,-1460,-3262]},{"p":[39965,-47212,4718,0,0,0,3081,-3239,559,558,-256,34],"d":0.616,"a":0.032,"r":-1,"n":[0,-20,1763,3527,2123,1582,1,-224,-856,712,1651,252,2,452,-2434,-1158,-1384,-3270]},{"p":[40965,-47212,4718,0,0,0,3081,-3239,559,558,-256,34],"d":0.659,"a":0.032,"r":-1,"n":[0,-20,1763,3527,2123,1582,1,-224,-856,712,1651,252,2,452,-2434,-1158,-1384,-3270]},{"p":[58000,-53283,10248,-1513,-1497,-3739,216,-807,207,-213,-131,-496,-782,-106,-123,-756,841,57,-493,1054,161,528,1087,517,264,1416,-433,713,46,-53,-1289,1821,174,-2223,3542,213,815,-261,-266,651,1073,-309,617,650,264,539,1328,387,2444,-5734,-265,457,-1751,245,21,-1351,-910,79,-582,-33,1831,4152,-225,-768,-3518,-631,451,26,-539,-211,-585,-40,368,-156,273,886,-256,705,3751,-1257,386,-1886,-761,-43,-2184,858,-758,-664,-46,-204,-2,249,-126,-135,792,29,816,1075,1680,104,676,-373,274,-834,-301,1460,-696,53,264,-487,247,-1935,-283,-38,700,-550,-460,2101,-1456,411,-2532,1576,-636,-1659,356,55],"d":0,"a":0.515,"n":[41,1689,183,3398,3187,108]},{"p":[41770,-3478,7033,55,-863,-599,159,-2930,35,1937,-5975,159,-1392,8133,-542,1461,-5097,1155,-1124,4655,-201,-110,-480,1,-312,814,631,1766,-4103,-1097,-1059,2908,-246,-3,609,269,-494,236,877,-316,146,5,130,-463,851,1108,-950,-498,1611,-740,-500,-1709,2735,-1183,59,614,-271,4160,-431,647,2406,627,-774,-4286,649,-337,-2410,73,-442,607,292,-1080,-1806,-369,-582],"d":0.665,"a":0.286,"n":[24,1001,656,2393,1490,580]},{"p":[52097,-34581,9765,1691,647,-2337,1075,-335,-563,7468,-2002,-938,-4461,626,-1094,-3159,965,-1799],"d":1.101,"a":0.078},{"p":[12386,-10629,5155,242,2500,233,993,-415,-431,627,-486,155,-980,-1254,131,991,-378,-295,609,-866,-321,-287,-566,-10,652,-1328,274,-260,-323,548,415,-2365,-25,-1451,1165,490,-698,-1053,100,-1104,2680,-46,-671,-370,-37,-547,1540,-78,-1050,453,145,2094,980,350,-2200,532,-390,-382,1225,-102,1050,236,-109,-145,670,229,-1164,3170,618,1682,-1862,187,666,-572,-425,563,-1285,-625,144,1760,-566],"d":0,"a":0.277},{"p":[36903,-23789,7452,1647,642,-3010,1573,375,85,-1703,-657,529,413,-292,232,1205,-569,185,-1012,-598,-211,-425,-195,-66,640,-1202,13,-1326,839,119,-463,-250,424,-1226,-463,-149,-835,622,-97,-248,830,-249,-190,648,-68,-463,401,431,-200,1092,-237,-327,1051,206,629,233,196,278,304,123,170,326,-198,792,311,327,305,2444,-417,944,-2562,-355,485,-1130,-194,604,-184,-105,-101,-909,40,182,-308,122,1706,-40,335,-472,-753,-387,-460,-846,-478,1273,-1450,-461,-1844,818,-100,-937,747,-90,-351,393,-530],"d":0.427,"a":0.294,"n":[34,1123,-353,2354,1538,-305]},{"p":[15282,-5851,3637,1410,2392,204,899,-84,724,-776,-1341,477,988,38,67,-1654,-490,991,968,-97,324,3527,-499,-15,-791,-749,420,-1092,-675,-122,-1478,635,416,138,-1261,-407,-1373,-612,-1169,-1008,629,-601,-1635,-1698,-408,-249,1467,-213,-1017,-302,-417,-3021,-760,679,610,-493,-5,1877,44,-102,1782,442,503,1534,309,600,1346,-1653,1045,902,1289,318,1789,-1745,-505,-584,1888,48,-1060,1734,400,-1352,962,-301,499,-481,83,675,-352,410,874,-43,-387,624,-732,291,4165,-1695,-1079,-494,2048,442,-3365,1923,-751,-1954,556,-539,-445,290,-179,-215,535,39,-607,128,208,-463,1134,721,-956,247,362,-1227,934,3,-629,-613,-546,1945,-2434,-441,-291,202,-1147,502,-94,-1308],"d":0,"a":0.514},{"p":[19627,-57464,4292,2445,-279,781,14378,-1653,784,-12993,1508,-343,2294,34,72,181,938,181,-4578,-153,220,134,418,669,-582,-492,-306],"d":0,"a":0.136,"n":[8,2145,839,4606,2858,373]},{"p":[44100,-58400,0,-1643,1312,2404,1508,-1134,508,-238,186,469,-177,12,167,-383,242,2025,521,289,480,-1193,3166,-137,-412,909,751,-3537,11970,-292,3539,-10846,-537,454,-1861,173,245,-168,-442,-2366,6722,-240,2805,-7297,-235,663,-2277,-607,2801,-141,-4487,-5338,-1240,2499,1939,206,1034,-1800,1561,354,827,296,1017,1574,-1174,347,731,936,-736,3642,3415,-40,-3324,-3597,-46,-440,647,40,-825,-356,211,-684,-352,-307,-752,-468,-326,455,-721,-2,-621,-362,62,-3830,-1318,316],"d":0.286,"a":0.35,"n":[5,-1109,-1346,3488,2508,-2260,10,1527,2952,-169,184,3576]},{"p":[31211,-51969,6196,-2431,4095,296,421,-504,-195,1023,-1150,243,225,-1036,-286,-4859,9150,-404,4737,-8775,-98,-2109,7862,633,1922,-2510,-653,984,-4584,-230,501,-1221,-565,-17,-235,15,739,424,210,1051,-260,660,1488,-1075,-73,-646,-519,-296,92,-545,-552,2047,-1927,-426,-4040,1876,-782,-2256,1868,782,-4040,1876,426,2047,-1927,552,3118,1563,-5453,-2748,-2602,2499,1939,206,1034,-1800,1561,354,616,1029,1364,2516,-971,-736,3642,3415,-40,-3324,-3597,-46,-440,647,40,-825,-356,211,-684,-352,-307,-752,-468,-326,455,-721,-2,-621,-362,62,-3830,-1318,316],"d":0,"a":0.405,"n":[0,1031,-400,5310,4957,-370,18,-491,-1013,-2285,-2741,-836]},{"p":[16656,-19212,3294,379,-27,465,2910,6,814,3349,-404,685,2147,121,-81,-6941,308,-247,-949,94,-464],"d":0.652,"a":0.073,"n":[0,-1120,-501,2454,1976,-2721,6,2206,919,2106,1597,3089]},{"p":[21776,-33635,4960,-675,1786,913,-1716,3197,426,-128,1452,74,1334,-2069,-298,610,231,-28,903,-2160,692,853,-943,-105,374,-341,422,-236,-1035,-907,-586,-282,-188,2517,-1106,-995,90,-1028,-373,-946,-316,-387,-602,1221,-117,-246,969,3273],"d":0,"a":0.156,"n":[0,73,-966,4418,3968,-1495]},{"p":[37789,-31408,7240,-969,5046,-765,-467,-1191,-233,-331,157,110,905,-1951,245,824,1881,-1567,91,-904,180,945,556,634,1170,-531,616],"d":0.306,"a":0.101,"n":[0,353,-1157,6038,5792,-1275]},{"p":[21089,-30204,4784,121,2630,724,-989,2324,402,-78,-2258,-257,-1,586,285,-718,840,-21,1040,-2616,-144,-277,321,-1125,691,-1171,-6,-74,61,-115,-92,24,744,46,547,259,-1127,1802,-137,33,-104,410,-590,1572,-263,-3094,6215,1197,4451,-8741,-181,442,-308,-1189],"d":0,"a":0.177,"n":[17,474,848,4626,4294,1061]},{"p":[26818,-44768,8721,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.327,"a":0.001,"r":-1,"n":[1,-907,1130,7259,6976,2247,1,-703,-810,384,0,698,1,2789,-1496,47,0,-3729,1,508,588,244,0,449]},{"p":[34818,-45368,8721,0,0,0,0,0,0,0,0,0,0,0,0],"d":0.444,"a":0.001,"r":-1,"n":[1,-907,1130,7259,6976,2247,1,-703,-810,384,0,698,1,2789,-1496,47,0,-3729,1,508,588,244,0,449]},{"p":[52333,-64864,6577,-651,1677,258,-10095,18089,-1991,4186,-7362,-60,5981,-10560,-352,75,-1031,-613,151,-227,85,-268,748,323,425,-1072,452,-224,489,329,-1146,2209,-4,-3963,8836,695,4423,-8828,-438,-196,-29,102,213,561,-493,604,993,-523],"d":0,"a":0.252,"n":[0,-46,-1491,6272,5261,-1601]},{"p":[43899,-45819,6588,-985,-1221,-294,-216,241,-61,-1011,-207,-171,662,1006,-45,-665,954,48,-793,1279,1025,-945,3176,-521,1135,348,-380,975,871,-704,1783,-4391,31,583,789,104,380,-1235,-59,145,-778,120,605,-384,136,1650,-330,680,-920,-691,-561,3051,-605,-225,-2933,-72,-1072,773,-467,-368,-1628,1136,-1132],"d":0.402,"a":0.207,"n":[0,-324,2207,4462,3953,1717]},{"p":[51660,-53927,7311,-109,-612,-423,-366,-1331,-323,-1075,-1635,-320,631,2713,-792,-705,-509,-94,323,781,-74,-1100,265,101,500,759,354,-300,577,546,-848,1520,-311,466,726,-120,-1044,3079,295,-517,3206,753,-145,3735,-515,3398,-9804,-303,-753,6701,196,593,-3688,796,130,-3926,430,-1313,-898,510,-2901,-975,-487,2310,-795,-871,1280,41,-1103,638,-13,-1792,907,83,0,907,83,1792,638,-13,1103,1993,28,1013,891,-729,266,-2263,630,-1083,90,279,-799,925,321,-79,2462,1002,-1104,96,815,726,-1660,-1803,291,-601,-1002,7,-968,-636,-435,-354,-603,-276,-1221,525,-59],"d":0,"a":0.463,"n":[0,-738,1219,6506,5848,2115,23,334,-614,-3169,-2837,45,1,0,0,0,0,0,14,1781,-1524,-26,65,-2749]},{"p":[9646,-31363,3625,255,9,322,2621,37,909,36,-191,469,15359,388,485,-12779,-362,-610,-4037,549,-1429,-1004,-46,-247],"d":0.613,"a":0.106,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[23856,-16753,6697,-627,-1032,-1584,-991,-825,-30,926,519,-54,447,-1168,-230,584,-249,361,-19,1844,-108,310,-1059,347,1233,-1024,-317,1233,-2668,604,-297,3465,-29,-878,1102,316,-392,604,-250,306,160,-400,1334,443,-260,-1924,-794,204,83,-935,272,-455,132,-426,721,-340,342,1659,-2958,-1093],"d":0,"a":0.164},{"p":[19266,-49744,2819,1354,2385,486,-798,-1451,1008,291,476,-101,2377,2097,-227,-2925,-3073,324,378,624,-40,293,211,2447],"d":0.314,"a":0.045,"n":[0,-130,-787,3004,2255,-1734]},{"p":[15283,-4861,4544,903,-1646,-152,-804,1083,1020,72,-70,359,509,-486,-404,378,-213,302,351,384,-1002,-74,-1063,247,-696,1135,-268,843,-605,335,-447,981,83,938,180,882,-6,583,-108,1777,-715,-919,711,-1661,457,-212,-1703,-233,-2368,1507,-72,438,-1813,47,-1378,965,210,-708,1090,212,-737,164,-707,97,631,-95,-363,-189,390,-521,326,-183,-624,-415,402,1102,751,1471],"d":0.509,"a":0.188,"n":[0,-695,576,4078,3635,2450]},{"p":[37354,-19231,5920,1080,1174,-3243,8,-96,214,-449,18,572,2072,2427,453,-160,-1284,402,-1769,-950,-658,-349,-349,-813],"d":0.847,"a":0.049},{"p":[24769,-66331,2770,-18,1673,1352,-102,835,1259,239,9763,976,1412,-2702,-208,-530,-6611,-237,538,-17,-140,499,-440,366,-740,-1754,820,-417,-241,1159,193,-887,-1586,1544,-1393,-639,-807,46,-252,10301,-11740,-358,-341,936,813,-11428,11698,-885,-164,56,-1856,-18,210,99,-106,92,-408],"d":0,"a":0.277,"n":[9,325,2584,5209,2435,1446]},{"p":[16646,-28363,3625,255,9,322,2621,37,909,36,-191,469,15358,388,485,-12827,-387,-611,-3487,983,-1675],"d":0.427,"a":0.106,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[35150,-29664,1458,-1689,-130,2332,1220,725,1251,-624,1176,1131,-2017,8136,836,1815,-4939,-417,-67,-1127,404,-221,2561,-695,293,-1432,50],"d":0.683,"a":0.12,"n":[1,-78,-1452,2908,1706,-1624,7,822,3519,1485,2104,2849]},{"p":[11846,-14163,3625,255,9,322,2621,37,909,206,-220,450,6340,-135,-424,3287,616,298,-11129,-183,-175,208,721,-1481],"d":0.953,"a":0.106,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[41072,-72987,5431,-32,503,704,-60,272,313,-458,1562,540,-5960,13515,-1100,151,-134,-332],"d":0,"a":0.126,"n":[0,-548,-832,4709,4345,-2153,5,1212,2402,-1301,-1011,3324]},{"p":[21550,-21462,5605,-4468,14341,391,1437,-3372,-2,2324,-6351,-491,985,-1729,-785],"d":0.276,"a":0.113,"n":[0,-874,-1655,3744,2522,-2057]},{"p":[23681,-23052,3843,326,327,294,1754,871,368,1616,-744,740,381,-1555,614,-1261,-935,762,-2456,-408,-1394,-721,1065,-310,-541,-71,336,-314,-613,-618,-891,-688,218,805,1161,-219,-842,-2650,385,1641,766,418,933,657,382,1360,-116,334,1744,-672,-260,516,568,172,-1111,1653,101,-1366,1283,-135,-87,254,183,-133,1009,-349,-691,578,-77,-951,-227,-34,-463,423,508,470,-38,-1104,187,-971,-1244],"d":0,"a":0.23,"n":[0,-908,-631,4133,3074,-2534,26,1393,1387,-378,58,3534]},{"p":[28800,-40500,0,-374,2293,2884,165,-1228,576,-34,216,2578,-2693,1498,109,1256,-801,-314,159,6,179,676,-31,-45,841,541,-536,604,418,-522,907,296,-206,2295,1735,-437,-3045,-3858,630,525,1240,-56,-782,-582,326,-438,-596,472,-588,287,1169,-2186,298,-848,-1090,-733,-693,1081,-949,-627,143,-894,-597,1622,182,-355,-408,-553,-1019],"d":0.38,"a":0.184,"n":[3,2010,480,4133,1811,234]},{"p":[18360,-28620,4883,329,-3419,-268,-50,743,838,1052,-1658,-15,17,1064,-56,305,257,217,81,907,99,822,168,-489,1171,-161,144,-379,681,446,-341,724,246,-474,679,166,860,855,-272,-244,935,-417,-732,278,-412,-626,310,145,-855,-700,-300,297,468,49,-602,-371,334,550,1192,-95,-923,-26,-52,-333,1598,688,-551,-1212,489,-660,-974,63,966,-1638,-1259,-147,165,-512,17,-594,216,-86,679,40,76,-88,545,-1859,1445,67,-948,264,159,-85,-721,-55,1138,-420,667,-1390,-380,-515,-609,-822,-752,1120,-779,-102,-492,-1238,386,652,-1159,159,992,-428,-508,1269,1314,373,-749,-3951,-457],"d":0,"a":0.41},{"p":[43308,-40449,4222,-1983,-1827,-247,435,1211,-21,-812,950,-90,458,694,253,164,1209,-17,-199,1206,86,535,931,625,934,-335,123,1118,-1819,-215,624,-1126,-304,510,-643,-31,1023,-809,-763,-728,-185,77,314,-251,662,-433,-735,-492,-1431,857,-539,-253,326,-806],"d":0.56,"a":0.138,"n":[0,-79,1599,3203,2533,1620,17,263,-2574,-1218,-1019,-3004]},{"p":[40025,-48562,8608,-1517,611,-2666,414,10,20,-1750,2861,12,-1621,1236,-405,2879,-3398,4,-600,158,22,110,-623,64,23,-965,410,1127,-745,-189,483,-245,-189,433,-146,-81,2078,-4469,-29,-309,2051,281,1659,-1957,-343,-3040,4716,523,1832,-1978,-204,1141,-484,-90,-2092,2636,46,269,381,55,-68,836,-588,-387,491,-221,295,579,76,-310,-135,440,-55,667,721,-1390,-617,35,-765,1500,776,1365,275,-941,137,-1741,-470,-73,-10,69,248,-28,-335,1546,2556,-826,-268,-2246,-94,580,-793,81],"d":0,"a":0.29,"n":[33,1002,-14,4290,3658,-14]},{"p":[39694,-42175,2862,-434,267,306,237,-255,392,-648,82,413,109,51,1270,-91,180,518,-3322,3414,-698,-7588,6444,448,8355,-6162,662,2994,-3365,214,-66,135,1002,671,426,-943,542,524,-298,2994,3664,257,852,-1464,-484,-3185,-2700,226,5339,2909,-299,-3291,-2567,-928,-1088,-631,-1800],"d":0,"a":0.211,"n":[10,-2108,-873,4563,2217,-2749]},{"p":[59694,-42175,2862,-434,267,306,237,-255,392,-648,82,413,109,51,1270,-91,180,518,-3322,3414,-698,-7572,6444,472,8323,-6162,638,3010,-3365,214,-66,135,1002,671,426,-943,542,524,-298,2994,3664,257,852,-1464,-484,-3185,-2700,226,5339,2909,-299,-3291,-2567,-928,-1088,-631,-1800],"d":0.361,"a":0.211,"n":[10,-2108,-873,4563,2217,-2749]},{"p":[14846,-27363,3625,255,9,322,2847,17,981,323,-237,516,5489,-136,334,3790,-62,-187,-11317,570,52,-633,171,706,-330,128,42,-125,1188,-558,142,6479,-403,-452,-6914,-200,-214,-177,-855],"d":0,"a":0.145,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[18359,-30065,4758,453,-2610,-103,-462,1444,618,231,58,207,966,-2745,-15,135,577,-85,316,216,204,220,760,114,463,519,-482,1639,-475,137,31,634,504,-1377,1109,200,815,693,130,-963,581,-283,2,614,-306,405,985,-488,-1083,3,145,126,915,-273,147,1950,261,-1800,-1268,49,-151,-2533,380,-431,1651,296,-184,-781,400,-646,-133,221,690,-1290,-1417,-9,-9,-512,-1523,1823,806,-2835,1436,217,1256,-2125,-51,1573,-665,663,-828,-403,-291,-321,-490,-670,-325,-588,-443,1562,-326,56,-1458,-1245,369,829,-707,167,303,-1258,-523,1459,1405,380,194,-581,-13,-239,0,-422,799,1119,-147],"d":0,"a":0.41},{"p":[28919,-23309,4043,543,-2624,-215,298,312,40,-652,1454,-260,909,-1990,1122,-456,147,-191,1290,-1967,-1392,-1443,3575,897,-175,-383,69,-296,1447,10,729,-1165,452,991,490,-1374,-345,885,-54,1153,657,125,-1504,-146,184,-203,473,139,-559,136,497,-381,148,155,-632,113,-552,-597,310,97,-1068,644,-231,-589,-109,278,2422,-1686,1456],"d":0.56,"a":0.149,"n":[9,-459,-1064,4380,4123,-1978]},{"p":[31614,-30312,5708,1024,477,-1389,646,149,-174,251,840,29,-721,-227,-534,638,513,-268,-233,-778,-475,-883,-653,194],"d":0.859,"a":0.041},{"p":[24136,-56390,6812,462,3781,-486,747,-411,-513,1087,-589,-413,474,-1675,-263,115,-1088,270,-1409,-505,255,322,-659,-49,537,-1075,-132,-147,-592,220,-379,-1164,587,-1440,848,178,-702,-838,28,-1007,713,-764,-429,1414,-589,-852,632,-270,1027,952,172,-1326,313,486,-519,1474,-335,1413,261,132,136,1374,469,598,769,724,919,-1174,293],"d":0,"a":0.231},{"p":[28773,-39360,5075,-4,682,373,151,2794,322,297,7473,-86,-82,-5293,-539,-322,-2739,-1097],"d":0,"a":0.079,"n":[0,1071,-1498,3683,3045,-950]},{"p":[27831,-67804,4810,379,-197,441,1433,-632,269,1372,-618,-100,-940,951,94,1724,946,-501,-2307,355,-550,-458,243,-344,-594,60,113,-474,-753,-16,9,304,604,-442,1402,763,-1709,1752,132,-218,-797,-612,-455,-337,431,-3031,3441,-661,-124,137,-13,5427,-5853,-156,-184,457,834,382,482,-41,303,-39,2067,1139,-881,-2183,1172,-428,-319,833,-928,58,907,25,-430,1903,540,-65,-3321,322,-549,-479,499,-480,-1468,-116,-628],"d":0,"a":0.255,"n":[0,-1676,-486,3490,2164,-2859,20,-872,1181,1791,1240,5734,8,3810,-64,-2459,-1623,-2411]},{"p":[23831,-57804,4810,379,-197,441,1433,-632,269,1372,-618,-100,-940,951,94,1724,946,-501,-2307,355,-550,-458,243,-344,-594,60,113,-474,-753,-16,9,304,604,-442,1402,763,-1709,1752,132,-218,-797,-612,-455,-337,431,-3031,3441,-661,-124,137,-13,5427,-5853,-156,-184,457,834,382,482,-41,303,-39,2067,1139,-881,-2183,1172,-428,-319,833,-928,58,907,25,-430,1903,540,-65,-3321,322,-549,-479,499,-480,-1468,-116,-628],"d":0,"a":0.255,"n":[0,-1676,-486,3490,2164,-2859,20,-872,1181,1791,1240,5734,8,3810,-64,-2459,-1623,-2411]},{"p":[27375,-71500,1975,2104,625,3464,-874,-1203,421,1172,-436,-174,1833,495,-386,-1864,308,-205,1674,741,-394,-2553,266,-78,-601,126,50,-339,315,258,-432,55,322,-367,-310,385,-939,826,-303,-69,-628,113,-5595,3521,-9,58,120,838,5874,-4447,-225,288,-56,-1180,630,-318,0,464,-227,997,201,4,475,3251,1420,-1271,-2784,-853,85,148,315,-489,1468,914,-447,-791,118,-194,-815,-274,173,-305,757,452,-771,140,353,-848,146,386,-1242,137,78,-571,-624,108,-1348,-259,-196,656,-954,-125,-358,-668,-309,1430,-566,-422,991,56,-572],"d":0,"a":0.3,"n":[2,-1251,597,5703,4688,-3587,15,-306,-1022,-2476,-1765,712,1,0,0,0,0,0]},{"p":[23375,-61500,1975,2104,625,3464,-874,-1203,421,1172,-436,-174,1833,495,-386,-1864,308,-205,1674,741,-394,-2553,266,-78,-601,126,50,-339,315,258,-432,55,322,-367,-310,385,-939,826,-303,-69,-628,113,-5595,3521,-9,58,120,838,5874,-4447,-225,288,-56,-1180,630,-318,0,464,-227,997,201,4,475,3251,1420,-1271,-2784,-853,85,148,315,-489,1468,914,-447,-791,118,-194,-815,-274,173,-305,757,452,-771,140,353,-848,146,386,-1242,137,78,-571,-624,108,-1348,-259,-196,656,-954,-125,-358,-668,-309,1430,-566,-422,991,56,-572],"d":0,"a":0.3,"n":[2,-1251,597,5703,4688,-3587,15,-306,-1022,-2476,-1765,712,1,0,0,0,0,0]},{"p":[60775,-36500,1975,2104,625,3464,-874,-1203,421,1172,-436,-174,1833,495,-386,-1864,308,-205,1674,741,-394,-2553,266,-78,-601,126,50,-339,315,258,-432,55,322,-367,-310,385,-939,826,-303,-69,-628,113,-5595,3521,-9,58,120,838,5874,-4447,-225,288,-56,-1180,630,-318,0,464,-227,997,201,4,475,3251,1420,-1271,-2784,-853,85,148,315,-489,1468,914,-447,-791,118,-194,-815,-274,173,-305,757,452,-771,140,353,-848,146,386,-1242,137,78,-571,-624,108,-1348,-259,-196,656,-954,-125,-358,-668,-309,1430,-566,-422,991,56,-572],"d":0.801,"a":0.3,"n":[2,-1251,597,5703,4688,-3587,15,-306,-1022,-2476,-1765,712,1,0,0,0,0,0]},{"p":[60775,-36500,1975,2104,625,3464,-874,-1203,421,1172,-436,-174,1833,495,-386,-1864,308,-205,1674,741,-394,-2553,266,-78,-601,126,50,-339,315,258,-432,55,322,-367,-310,385,-939,826,-303,-69,-628,113,-5595,3521,-9,58,120,838,5874,-4447,-225,288,-56,-1180,630,-318,0,464,-227,997,201,4,475,3251,1420,-1271,-2784,-853,85,148,315,-489,1468,914,-447,-791,118,-194,-815,-274,173,-305,757,452,-771,140,353,-848,146,386,-1242,137,78,-571,-624,108,-1348,-259,-196,656,-954,-125,-358,-668,-309,1430,-566,-422,991,56,-572],"d":0.829,"a":0.3,"n":[2,-1251,597,5703,4688,-3587,15,-306,-1022,-2476,-1765,712,1,0,0,0,0,0]},{"p":[21769,-33635,4973,-327,917,674,-399,831,400,-1279,2358,256,-534,2423,37,1240,-1921,-151,464,299,497,-905,-860,-1310,72,1717,136,-2281,6338,-303,3332,-10010,-350,544,-1375,-792],"d":0,"a":0.167,"n":[0,75,-963,4418,3978,-1493,11,379,2661,-902,-2148,2802]},{"p":[39494,-34994,998,-621,301,243,390,182,773,156,98,1604,109,-153,675,-198,75,802,-95,0,368,-151,309,1746,-526,4182,-725,-512,-1112,-242,-329,118,136,908,-1974,276,852,1991,-1624,70,-778,202,681,-462,501,130,-1087,260,700,271,467],"d":0.317,"a":0.115,"n":[7,360,-1174,6059,5767,-1273]},{"p":[14221,-8434,8273,1181,648,-1680,874,728,441,-468,-1249,-1044,-946,-306,-144,1660,-620,-842,571,-893,-359,-321,-567,-111,-1324,665,-253,409,380,-70,-64,749,3227],"d":0.582,"a":0.07},{"p":[19357,2013,5417,4137,-11295,82,-2023,5563,-1041,-735,2255,745,924,-1412,-452,283,-2582,729,-2837,6358,1202,-483,-18,2232,-864,-542,2505,0,65,2892,668,105,3019,1228,136,2722,1303,-2766,1244,-803,2624,-594,2497,-2192,-2994,-566,637,-2479,-180,473,-2929,-1797,2176,-146,446,-568,-1914,-1867,-704,-3366,-663,-2,-6588,-146,397,-286,3023,2556,286,78,306,6333,-434,-538,2203,-649,-822,398,1956,-1988,-3172,476,936,-1179,-875,903,-320,1230,465,-51,-1494,510,331,-1509,-426,1522,-129,131,374,-2210,4589,-1317,-1710,2411,193,2165,-3330,-428,-37,-909,64,1481,-2969,-248,-1079,2007,344,383,-887,-206,127,255,298,-149,844,-481,159,-1494,197,-490,1692,-332,-813,1658,269,898,-1161,-136,61,-1349,365,106,754,-388,-966,765,428,1491,-1978,-190,340,-1373,-475],"d":0,"a":0.506,"n":[11,-2386,1989,16239,16042,2447,3,4375,-876,-2827,-5417,-1937,36,-1062,118,-10330,-7816,416]},{"p":[32131,-32329,6114,4472,-2633,-6072],"d":0.656,"a":0.017},{"p":[26061,-58943,5569,6205,-4838,-288,937,-757,365,-1415,2407,973,-4923,2288,-910,-326,443,-1141,-478,457,0,-649,640,1430,-185,502,489,262,2738,-923,-5040,15446,-495,3610,-13081,413,544,-150,-164,792,-3418,-487,617,-1967,-866],"d":0,"a":0.227,"n":[5,-255,-821,4004,3654,-1872,1,0,0,0,0,0,8,699,2062,-1369,-1275,3099]},{"p":[21624,-39366,5576,334,2387,-186,412,-995,-249,233,-400,-38,163,-373,154,-222,-556,-359,572,-327,-104,391,-603,-55,1969,-2326,257,-1553,647,503,-35,-851,89,-330,-745,243,-1028,1003,20,-620,-781,109,-745,996,-203,-448,1729,-248,-361,379,37,-173,248,531,-490,903,-382,-164,591,-65,-877,1642,212,499,590,293,841,-453,296,-979,3155,-96,2231,-4718,-185,330,-362,-674,-768,3264,100],"d":0,"a":0.236},{"p":[19769,-43150,2753,2057,906,1775,-248,-207,909,-431,-65,287,4609,2703,453,-4253,-2072,-81,-312,-30,-242,3048,2588,672,-763,1440,-404,-3090,-4072,30,-275,86,476,-168,-494,762,-701,55,-1022,-256,350,-375,-2377,2402,-416,-7948,6087,-513,6523,-5555,687,3751,-3850,-608,47,-208,-1345,-551,366,-896],"d":0,"a":0.212,"n":[11,2083,855,4503,2217,389]},{"p":[39769,-43150,2753,2057,906,1775,-248,-207,909,-431,-65,287,4609,2703,453,-4253,-2072,-81,-312,-30,-242,3048,2588,672,-763,1440,-404,-3090,-4072,30,-275,86,476,-168,-494,762,-701,55,-1022,-256,350,-375,-2377,2402,-416,-7948,6087,-513,6523,-5555,687,3751,-3850,-608,47,-208,-1345,-551,366,-896],"d":0.362,"a":0.212,"n":[11,2083,855,4503,2217,389]},{"p":[22061,-48943,5569,5325,-4107,-301,2739,-2270,429,-6127,5067,105,1811,-517,817,-2944,927,-910,-326,443,-1141,-478,457,0,-649,640,1430,-185,502,489,262,2738,-923,-5040,15446,-495,3610,-13081,413,544,-150,-164,792,-3418,-487,617,-1967,-866],"d":0,"a":0.227,"n":[6,-255,-821,4004,3654,-1872,1,0,0,0,0,0,8,699,2062,-1369,-1275,3099]},{"p":[26435,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.377,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[23335,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.377,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[27835,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.45,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[24135,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.377,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[23035,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.405,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[23835,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.377,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[26135,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.45,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[24335,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.393,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[23535,-1298,4448,693,-2324,753,1717,-1632,533,-282,1481,-425,-328,-17,185,5429,-6171,-528,-2695,3415,-251,-2204,2770,244,-1330,1254,-727,-181,101,-193,244,143,1241,32,80,-488,-295,79,15,1376,-1815,765,2448,-2099,-361,-3426,3718,262,11209,-11373,354,-6933,7024,575,-3913,3345,-413,-1156,1434,-572],"d":0.363,"a":0.274,"n":[19,150,-1004,4738,4334,-1422]},{"p":[71833,-38651,4721,-1020,1698,450,-417,216,-317,-3081,5526,306,2629,-3395,-421,492,101,336,1331,-2987,-434,395,-136,-165,278,-177,33,1392,-24,495,2311,-1323,224,150,-512,-277,-3204,1220,2013],"d":0.801,"a":0.125,"n":[0,801,-1466,3342,2833,-1071]},{"p":[71833,-38651,4721,-1020,1698,450,-417,216,-317,-3081,5526,306,2629,-3395,-421,492,101,336,1331,-2987,-434,395,-136,-165,278,-177,33,1392,-24,495,2311,-1323,224,150,-512,-277,-3204,1220,2013],"d":0.874,"a":0.125,"n":[0,801,-1466,3342,2833,-1071]},{"p":[83352,-35539,4411,-5108,12201,388,3595,-7955,-552,1058,-3722,591,-2595,7613,27,1017,30,-588,1747,-5994,136,363,-670,566],"d":1.076,"a":0.131,"n":[0,34,-1036,4278,3529,-1538,7,-386,2191,626,454,3405]},{"p":[83352,-35539,4411,-5108,12201,388,3595,-7955,-552,1058,-3722,591,-2595,7613,27,1017,30,-588,1747,-5994,136,363,-670,566],"d":1.149,"a":0.131,"n":[0,34,-1036,4278,3529,-1538,7,-386,2191,626,454,3405]},{"p":[59231,-32804,4810,379,-197,441,1433,-632,269,1372,-618,-100,-940,951,94,1724,946,-501,-2307,355,-550,-458,243,-344,-594,60,113,-474,-753,-16,9,304,604,-442,1402,763,-1709,1752,132,-218,-797,-612,-455,-337,431,-3031,3441,-661,-124,137,-13,5427,-5848,-156,-158,422,837,395,433,-47,207,152,2069,1208,-998,-2163,1172,-426,-323,793,-925,45,931,25,-432,1907,540,-65,-3321,322,-549,-479,499,-480,-1468,-116,-628],"d":0.801,"a":0.254,"n":[0,-1676,-486,3490,2164,-2859,20,-876,1177,1797,1239,5736,8,3814,-60,-2465,-1622,-2413]},{"p":[30471,-28100,5871,-705,2533,854,-901,986,207,-1939,1382,-551,1633,-2977,-185,-825,128,-143,2024,-1306,401,-1615,1163,-581,-1435,1232,-342,676,314,391,917,780,147,478,1480,410,1032,-2190,-9,530,323,155,586,-1359,-247,1306,-646,-1269,399,-762,-272,1191,-763,-451,-2746,-214,385,1506,-344,277,-798,-75,313,998,-786,-82,1484,-1243,610,-1336,-203,54,-1038,475,5,-52,-703,150,-792,-119,79,-937,1687,-696,-435,512,-1697,-355,-222,-1326],"d":0,"a":0.294},{"p":[16320,-34351,3511,895,2057,1747,2962,1589,510,7656,7299,-53,-4950,-4917,-520,-3671,-3214,-1139,-2578,-2481,-522],"d":0,"a":0.123,"n":[6,434,1187,2528,2121,1220]},{"p":[16828,-7805,3633,336,-321,461,2475,-2505,1101,3217,-3737,520,4917,-4950,53,-7299,7656,-510,-1589,2961,-1731],"d":0.273,"a":0.123,"n":[0,-1187,449,2539,2180,2780]},{"p":[13146,-20363,3625,255,9,322,4272,-49,1239,6748,-375,486,10020,31,109,-15841,248,-581,-3999,566,-1429,-1004,-46,-247],"d":0,"a":0.15,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[28032,-65826,3204,-1352,1101,1224,-1641,3334,754,1072,78,-323,1129,-1703,293,1343,-1428,103,-549,-1375,0,1017,1788,4423],"d":0,"a":0.062,"n":[5,-1155,1337,6161,5255,2283,2,3091,-1837,2678,2487,-2536]},{"p":[28932,-65826,3204,-1352,1101,1224,-1641,3334,754,1072,78,-323,1129,-1703,293,1343,-1428,103,-549,-1375,0,1017,1788,4423],"d":0,"a":0.062,"n":[5,-1155,1337,6161,5255,2283,2,3091,-1837,2678,2487,-2536]},{"p":[43932,-65826,3204,-1352,1101,1224,-1641,3334,754,1072,78,-323,1129,-1703,293,1343,-1428,103,-549,-1375,0,1017,1788,4423],"d":0.212,"a":0.062,"n":[5,-1155,1337,6161,5255,2283,2,3091,-1837,2678,2487,-2536]},{"p":[26554,-62118,9680,877,1546,-3809,-735,-1296,-616,411,1139,-103,-1345,1421,-293,-1129,1636,300,-1215,222,-797,1930,-3749,-1137],"d":0,"a":0.062,"n":[0,-1936,500,8839,7744,2889,1,3025,-1771,-2555,-1873,-3751]},{"p":[27054,-62418,9680,877,1546,-3809,-735,-1296,-616,411,1139,-103,-1345,1421,-293,-1129,1636,300,-1215,222,-797,1930,-3749,-1137],"d":0,"a":0.062,"n":[0,-1936,500,8839,7744,2889,1,3025,-1771,-2555,-1873,-3751]},{"p":[42054,-62418,9680,877,1546,-3809,-735,-1296,-616,411,1139,-103,-1345,1421,-293,-1129,1636,300,-1215,222,-797,1930,-3749,-1137],"d":0.212,"a":0.062,"n":[0,-1936,500,8839,7744,2889,1,3025,-1771,-2555,-1873,-3751]},{"p":[9154,-7418,9680,877,1546,-3809,-735,-1296,-616,411,1140,-103,-1345,1419,-293,-1129,1637,300,-1215,222,-797,1930,-3749,-1137],"d":0,"a":0.062,"n":[0,-1936,500,8839,7744,2889,1,3025,-1771,-2555,-1873,-3751]},{"p":[10154,-7418,9680,877,1546,-3809,-735,-1296,-616,411,1140,-103,-1345,1419,-293,-1129,1637,300,-1215,222,-797,1930,-3749,-1137],"d":0,"a":0.062,"n":[0,-1936,500,8839,7744,2889,1,3025,-1771,-2555,-1873,-3751]},{"p":[25154,-7418,9680,877,1546,-3809,-735,-1296,-616,411,1140,-103,-1345,1419,-293,-1129,1637,300,-1215,222,-797,1930,-3749,-1137],"d":0.212,"a":0.062,"n":[0,-1936,500,8839,7744,2889,1,3025,-1771,-2555,-1873,-3751]},{"p":[43122,-59050,5272,-61,655,845,-486,2322,675,-4119,8661,-1138,3357,-7993,178,-1165,2092,-176,1726,-3436,-454,-140,-174,173,690,-1208,-90,-71,-238,-572,-5,231,91,-781,1913,895,-3800,13829,95,4198,-11675,-331,951,-2277,-732],"d":0,"a":0.206,"n":[0,-569,-823,4638,4218,-2176]},{"p":[17546,-38663,3625,255,9,322,2152,36,765,120,-165,537,5999,-240,463,8004,-41,67,-10969,262,-579,-4106,569,-1429,-1004,-46,-247],"d":0.356,"a":0.126,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[18546,-42663,3625,255,9,322,2152,36,765,120,-165,537,5999,-240,463,8004,-41,67,-10969,262,-579,-4106,569,-1429,-1004,-46,-247],"d":0.356,"a":0.126,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[11044,-14093,3393,1943,-857,1807,5734,711,516,15377,-351,-333,-18501,244,-1176,-4070,233,-697],"d":0.632,"a":0.126,"n":[5,1135,-625,2591,2106,-503]},{"p":[20061,-27980,10223,0,0,0,766,-1360,392,-766,1360,0,0,0,0],"d":0,"a":0.005,"n":[0,-91,1546,8209,8179,1630,1,-1269,-181,757,-2045,724,1,2235,-3563,1073,2358,-3546,1,-612,-54,-197,0,-262,1,1120,395,96,0,523]},{"p":[22763,-37567,4890,1056,2298,-99,678,-866,259,-119,-1301,-380,674,-742,-449,162,-797,-81,-197,-332,281,-42,-512,322,-5,-767,67,125,-1699,279,-1657,1056,-60,-915,93,-1,-1014,1854,-409,165,1224,-74,103,-33,513,-1193,700,-426,-51,684,-67,-809,1498,199,381,647,235,-111,1534,347,1284,-1230,-220,1025,-1348,-539,119,-305,9,246,328,294],"d":0,"a":0.218},{"p":[36675,-967,4682,152,-1896,-183,323,-219,23,-335,1323,386,1260,-2461,317,843,-656,-257,112,845,-261,1002,122,-240,-853,1721,20,186,919,497,-1466,911,-505,-258,-84,162,5,622,433,-554,1934,72,-688,-124,-17,-251,-1082,94,-1020,1432,-184,-568,-90,-160,-1331,373,-384,669,-1591,-238,260,-840,275,-384,-1051,543,1320,-1350,-304,718,-64,39,464,-226,-128],"d":0.792,"a":0.218},{"p":[64696,-1240,4612,77,864,239,425,452,-32,317,-211,-29,1006,65,329,655,-1380,-587,-511,-634,-260,1346,-1470,223,287,-1492,392,-869,-719,253,-1659,1781,21,-685,494,-31,-345,-703,-2,-589,850,-151,-781,983,-458,-724,256,374,-17,1160,-396,90,497,-70,-1062,1565,196,714,196,190,-643,2194,392,1349,-1197,-205,1312,-2311,-478,3,16,-56,2,1226,146],"d":1.16,"a":0.218},{"p":[17909,-45312,2825,756,-558,928,466,-550,1013,3243,-6426,307,-1530,-18,1905,-633,6657,-4029],"d":0,"a":0.073,"n":[4,-925,-1881,4193,4187,-2028]},{"p":[32909,-45312,2825,756,-558,928,466,-550,1013,3243,-6426,307,-1530,-18,1905,-633,6657,-4029],"d":0.223,"a":0.073,"n":[4,-925,-1881,4193,4187,-2028]},{"p":[-3771,4165,4708,215,-1497,544,949,-1454,513,2996,-4023,316,10283,-13415,-433,-13807,19715,-611,-56,-169,-224,343,-476,-181,-411,711,685,1237,-1624,-122,671,-987,603,5482,-6158,-176,2157,-2447,672,-4546,5440,682,-3805,3566,-709,-1421,2140,-1017],"d":0,"a":0.298,"n":[15,-297,-965,4644,4200,-1869]},{"p":[50994,-46412,1397,1123,-37,835,32,-228,3247,-417,-74,1481,-306,-464,417,27,-3095,-961,-1034,-298,-639,-532,1853,-566,-1165,201,-700,299,1243,42,-415,715,677,-564,748,932,-1712,2446,-250,-995,2412,66,-2710,5032,268,3546,-2001,-294,2138,-2266,205,-314,2585,617,2051,-4655,19,773,-970,-676,169,-1822,390,12,-144,-825,197,-261,-41,1402,2635,-142,-148,-2050,-877,690,39,-680,-648,-985,48,2513,-107,982,804,-1118,303,322,-995,-28,-2805,876,-681,1108,-911,-151,-1660,910,290,147,-338,-617,1754,-881,-1955,-1836,779,-2133],"d":0,"a":0.434,"n":[4,-694,1158,6388,5902,2111]},{"p":[10646,-35363,3625,255,9,322,2621,37,909,243,-195,492,14902,396,463,-12536,-391,-612,-3529,983,-1675],"d":0.584,"a":0.106,"n":[0,-1135,-526,2503,2175,-2708]},{"p":[5846,-21163,3625,255,9,322,3282,1,1099,176,-200,272,4417,-67,-436,4797,575,296,-11135,-70,-536],"d":0.84,"a":0.101,"n":[0,-1135,-526,2503,2175,-2708,6,2161,1032,2106,1538,3166]},{"p":[19166,-63905,2906,1859,-170,634,3451,-442,388,229,-118,38,-737,414,-97,-2086,599,191,-597,311,579,-843,-280,-253,-94,-78,-935],"d":0,"a":0.084},{"p":[30118,-63930,1528,551,606,187,183,401,3175,-2792,4065,246,1737,-3852,345,-718,1876,-49,-1956,6259,-582,1715,-5797,142,-331,882,-451,231,1016,-131],"d":0.234,"a":0.12,"n":[2,1463,-1126,3693,2200,-656]},{"p":[37046,-30967,4607,2018,-4000,407,-855,2081,-280,-483,356,219,7670,-14157,-418,-6831,13351,154,2011,-374,3310,-2275,-536,-1803,-940,1239,-312,-315,2040,0,-315,2040,312,-880,1261,1803,1212,1487,-2605,-1856,4145,-190,754,-2143,58,1090,-3453,86,1042,-1680,534,-471,-1467,-113,107,-160,-819,818,-828,-353,-907,145,-34,6096,-9624,264,1745,-4952,-499,-7131,13196,224,-151,1443,20,487,45,3480,-922,1872,-2844,-641,1630,-90,-4007,13208,-462,2626,-8895,303,908,-3335,330,318,-1552,-465],"d":0.504,"a":0.482,"n":[0,-453,1070,4627,4607,1971,8,283,-2157,516,101,-3697,1,0,0,0,0,0,16,634,-1863,829,123,311]},{"p":[10129,-3169,6289,215,-423,922,-14,12,64,2496,-4180,-124,-784,476,116,388,-632,-501,-1268,3208,-432,297,-541,-20,-526,232,676,-286,674,-76,828,-1879,-196,-537,1221,224,509,-1660,-703,475,-51,-281,-108,768,-233,-44,-398,457,1777,-2821,-162,223,972,-132,-1636,2429,90,407,-503,764,-776,1799,432,-694,1066,897,-89,197,111,682,1067,-1061,-778,573,-537,-178,2805,-39,-281,1282,599,-436,-3789,-288,307,7246,-25,-150,-4016,-510,-207,-1479,490,64,2169,-142,275,-3240,-461,-296,3950,122,16,-4429,348,227,4978,-35,-79,-1309,-360,-47,-3704,-576],"d":0,"a":0.445,"n":[0,467,965,5288,5031,1120,9,-2810,-2343,148,-882,-3730]},{"p":[22879,-25992,8540,1665,843,-2781,1124,-111,-402,6172,-830,838,-206,-242,-293,-7048,253,2505],"d":0.595,"a":0.081},{"p":[42197,-32355,8720,1207,1254,-2623,218,-139,133,661,1118,-483,-468,499,-194,-971,-904,-158,-148,1730,-138,-650,-1642,88,-472,445,276,-930,492,260,-443,-188,-176,-1370,790,-185,-465,-548,14,-535,-528,122,43,-1059,-139,-150,-769,154,-954,-1354,-128,2102,-708,-75,2246,373,-687,-56,-107,36,76,113,1046,496,-408,546,1269,-3213,397,-248,2189,-731,1030,-2256,-485,-113,1522,185,1095,-740,1514,-828,-170,-186,-1303,2455,-686,797,-1521,-303,4473,-11154,60,-4594,9849,25,-958,1648,793,272,2143,645,833,-543,-487,844,186,-341,4088,-725,390,-1707,1608,-174,-320,870,-434,-1914,114,-279,-1444,-211,-689,1299,583,368,-1097,-206,-21,111,1244,-453,-998,-1468,-257,176,1776,310,-207,1265,900,-1462,614,76,-1092,-416,-512,-302,-418,-98,964,-1658,-133,796,-588,530,-1361,1108,308,15,-1196,18,-1182,-83,-807,-5246,1476,-260,7388,-2060,-31,-1212,-471,444,1106,-630,2951],"d":0,"a":0.66},{"p":[57631,-59791,2805,-669,854,1929,173,-285,723,-2098,3143,1808,1132,551,-594,263,59,-84,1027,-3364,-124,151,-694,-458,21,-264,0,21,-264,458,151,-694,124,1839,-5847,360,-1648,5898,482,-187,-1149,-684,-950,-110,-977,-102,1262,-838,34,-577,385,-1167,-298,56,-1053,838,420,729,922,598,-578,1538,-110,-435,1291,147,-1708,2401,523,-891,2636,-261,1674,-901,-102,1312,-788,273,1658,-2128,-204,321,41,-219,90,1926,-34,857,1663,130,1289,-1660,-32,657,-3278,-372,-56,-1156,-749,-530,-885,-293,3471,29,336,-725,-744,324,-1183,-419,-22,38,-540,-242,155,-648,29,-2542,974,-518,1513,-1252,320,578,-1817,-543],"d":0,"a":0.478,"n":[0,210,-1311,2655,2244,-1412,7,660,2421,3168,458,2318,1,0,0,0,0,0]},{"p":[31568,-51206,6084,-1528,4531,382,-2407,6029,17,1884,-5107,-407,-1914,6690,-107,2301,-6375,514,795,-1021,15,290,-1583,10,121,-1735,1292,947,225,-270],"d":0,"a":0.173},{"p":[31568,-51206,6084,2950,-7394,-848,-3082,6296,491,-116,-922,3756,1244,1412,-1420,259,-54,-713,2133,265,-834,-234,368,-292,383,354,-40,21,720,-66,-1084,164,-27,-646,219,-147,-237,-7,311,82,855,63,-264,216,308,-572,-315,308,-227,1343,-82,-496,-68,-127,-363,483,-41,-1206,3471,-152,-1698,811,-370,2532,-7334,-657,78,-76,-80,-1930,4244,645,-2077,1158,353,2172,-3558,-206,-1205,530,24,-1664,-28,-205,1822,-1763,-143,1609,-794,-67,-1,1,-66,-43,-470,62,-3719,255,188,3000,-1038,326,1586,278,193,-240,-861,1001],"d":0.323,"a":0.401,"n":[3,-2056,-500,8973,5690,-2903]},{"p":[24702,-30929,6832,-1450,3443,377,-439,2464,-1131,1398,-4684,-5,-40,-157,472,-1832,9319,-24,2200,-7730,-68,405,-1021,-45,490,-30,-86,338,-385,-116],"d":0,"a":0.103},{"p":[34111,-50678,6459,2606,-5328,940,-1064,2935,18,-458,1506,-662,0,1,-662,652,240,-201,5926,-646,298,-3555,934,-346,2040,385,-402,-4458,119,-420,609,341,-1083,-1820,-412,-639],"d":0.253,"a":0.12,"n":[11,1028,666,2449,1485,575]},{"p":[24702,-30929,6832,450,-1427,-81,112,49,537,3261,-6956,-953,-1020,3651,497,-2482,3824,-327,1129,-2209,-46,-7534,17712,2902,7516,-13956,-1748,-324,-116,81,-106,-392,-820,-17,-208,-9,9249,-1662,-938,-4461,626,-1094,-3159,965,-1799],"d":0.523,"a":0.205},{"p":[19859,-1793,6206,3454,2056,-454,-1628,-1680,-90,3381,-125,122,-1727,-486,222,-1128,-266,-193,98,-274,-332,2846,-1644,411,-2532,1576,-636,-1659,356,55],"d":0.878,"a":0.098,"n":[9,1689,183,3398,3187,108]},{"p":[33082,-61140,7457,194,1319,-1516,-293,1392,7,-235,-839,570,-687,1906,-379,47,-876,-262,-2031,5032,388,1388,-3552,-718,1456,-2626,342,-2935,6579,201,2658,-6510,-444,188,722,18,-657,14,364,-622,3758,-299,610,301,259,1296,-5511,446,119,183,2188,-838,-500,-625,-284,849,-467,485,-1098,-654],"d":0,"a":0.209,"n":[16,2656,-761,5526,3880,-279,3,-2348,1924,318,1621,1591]},{"p":[23506,-60056,3238,336,-92,622,747,-426,183,-155,243,835,115,61,401,4936,-651,371,-3645,416,512,976,-856,85,-564,872,-409,-361,226,674,5017,-240,-412,-2546,668,79,-3326,-244,312,3655,751,-373,-3960,-383,-586,560,1350,-3128,-1663,-1332,13,568,575,-1389,165,-44,-1028],"d":0.359,"a":0.154,"n":[0,-859,-834,2395,1943,-2371]},{"p":[19002,-29092,4323,1838,-772,23,5846,-420,2160,-6901,1049,-260,2226,-606,73,226,625,195,-2539,-47,381,3288,-858,-367,-1721,739,255,-1608,-89,-150,249,-705,-1865,643,-991,-4768],"d":0.663,"a":0.096,"n":[8,1140,-914,6315,5426,-676]},{"p":[55078,-60535,5393,-1975,-2073,872,-854,946,-244,0,-1,-244,1317,1059,76,0,0,76,-1660,377,79,1511,69,3,171,369,29,1,-1,28,-902,1434,64,-1151,2181,135,1612,-1656,61,-1945,5012,-116,1501,-2503,-149,453,39,0,-692,4507,271,1344,-2207,-152,664,-1047,-210,799,-1967,-136,96,-1539,-79,808,-542,-228,-27,-1043,-35,251,-295,77,1551,39,167,-576,-1171,-77,3633,-1672,-192,-4118,1063,-69,952,-1132,-103,44,-407,-9,-1381,877,41,977,-1176,170,528,-1066,384],"d":0,"a":0.402,"n":[0,63,1157,5014,4314,1517]},{"p":[37444,-30181,5048,2634,-169,588,4351,380,-70,-4995,561,283,-789,500,591,-733,1229,-197,-816,701,205,-2180,3071,-274,-7,-1559,-291],"d":0.552,"a":0.105},{"p":[33333,-65780,6293,-5694,12989,-253,1530,-825,442,2183,-6513,-286,233,1216,-290,-2032,6570,21,410,2218,62,2481,-11022,-433],"d":0,"a":0.249,"n":[0,-579,-1985,4135,3776,-1855,7,1624,3775,10,-2109,2897]},{"p":[65976,-62942,7069,-2153,5322,-738,-501,3137,-414,2298,-6624,255,-529,429,-585,-572,2093,-284,966,-2125,337,-92,-684,-236,-215,1567,133,-570,1008,658,-1919,8593,-753,1101,-4013,-163,1144,-3511,270,194,-2077,478,1085,-1715,-1752],"d":0.399,"a":0.224,"n":[14,1005,1310,3302,1924,916]},{"p":[21235,-31671,7520,1556,416,-2225,113,-202,13,2958,-538,351,2499,-248,-510,-487,215,-85,140,8,483,-2671,454,540,-2844,299,1760],"d":0.773,"a":0.113},{"p":[36503,-59121,8721,-49,1683,-2266,-90,637,224,-924,2359,-284,-4058,12899,-722,1678,-5339,624,-2256,7317,-149,5722,-18238,1880],"d":0,"a":0.205},{"p":[21599,-57092,4278,3781,-1210,588,6759,-738,1349,-7707,1325,1264,-1460,-122,-63,-90,607,-725,2279,-179,-668,6765,-617,-314,-9662,932,-389,-198,-76,-926],"d":0.355,"a":0.118,"n":[9,804,1243,2961,2637,997]},{"p":[6746,1969,4507,2124,-205,797,2932,-97,216,-1632,443,472,-1246,-340,-212,1557,-141,-363,8750,-1016,593,-10070,1153,-283],"d":0.623,"a":0.105,"n":[0,-875,-102,4015,3606,3258,4,882,1498,1668,1018,-1692,3,1788,-648,-1795,-1188,-1171]},{"p":[25957,-63354,5825,2474,-113,-271,1201,-399,973,-1246,225,-668,-648,-4,250,-280,432,-68,-328,185,1735,-834,507,-1196,-316,2357,-723,-452,-937,19,-1631,4481,-316,898,-2067,504,-3305,9267,-150,4123,-13162,-295,-743,2384,-46,465,-1940,-472,-70,1000,10,-392,1874,442,-2880,6978,-472,1290,-4504,425,-3428,6737,-173,4106,-9684,167,872,-2174,65,-115,-414,154,-227,-565,105,-35,-668,-85,-1570,-1243,-149,576,-545,-20,348,-724,-317,523,-1318,-524,652,-1624,-1846],"d":0,"a":0.408,"n":[0,-1728,-1216,4225,2621,-2528,6,2451,-951,343,-288,1279]},{"p":[34113,-64662,6933,-2448,6722,-413,-1213,3475,-82,2172,-6871,15,-1088,2614,168,-216,2171,540,573,-2022,-793,-3048,10806,158,4285,-14506,-408,-317,2432,360,1372,-2899,-1061,59,-529,-1703],"d":0,"a":0.239,"n":[11,636,1103,2548,2228,1048]},{"p":[59818,-55639,6255,-3035,1678,386,-9723,7473,333,2879,-558,-203,3326,-2683,627,4817,-4887,3111],"d":0.389,"a":0.144,"n":[0,2241,-130,4489,3753,-58]},{"p":[25857,-29284,10509,864,2262,-4079,-376,-1044,-287,3475,3334,-281,-915,-546,67,2440,1891,466,465,982,-577,-3498,-3959,333,614,-308,-1489,-1346,-1334,-1566],"d":0.683,"a":0.14},{"p":[40588,-64496,2369,-2500,42,3834,2343,172,522,-1006,1333,207,-1785,2857,-714,-4650,10693,176,3885,-6271,-345,1318,-1601,123,1096,-3892,-261,150,106,260,-884,1678,-644,1626,-3190,-63,443,-1356,619,-580,2739,-344,522,-126,110,360,-554,312,934,-446,-482],"d":0,"a":0.237,"n":[1,-171,-1872,3759,3722,-1662,11,1967,1569,-117,-1897,1495]},{"p":[16306,-1446,5679,2286,1518,-87,88,-997,223,5300,-1190,132,1187,-1310,-271,-6589,1692,-938,-1740,245,-633],"d":0.387,"a":0.083,"n":[6,1242,589,2749,2463,443]},{"p":[12478,-4281,6911,582,-1043,-353,1814,-3534,-22,-264,-939,209,-458,2463,-405,-185,-957,299,200,-535,-789,-269,1277,308,-451,1550,-266,1090,-3186,584,58,1106,-554,-990,1455,93,2776,-4033,-28,-3615,5751,-287,1517,-2544,-87,3009,-715,4172,-3648,744,-1264,-839,2197,-1791,1972,1376,-5514,-645,546,-1216,-3308,-1958,1216,-645,546,5514,1972,1376,1791,-790,2213,1264,1173,2384,-2590,-1228,6467,-1116,634,-7664,101,84,-2185,351,-372,3578,-1231,1072,-3270,460,77,2188,125,-395,-4227,-261,-462,456,-1331,-307,307,-4215,176,-106,-78,1359,-2110,78,274,549,4109,-1533,1665,-4063,24,27,-124,1123,-2379,124,330,44,4748,-90,573,1875,-359,584,873,583,308,776,320,-653,-817,-503,-236,-200,3698,-5095,-853,-1727,1318,5,1502,-3559,-938,-2933,5298,484,5806,-7993,-636,-3367,5885,488,1206,1401,3851,-4574,2591,-505,-40,-163,-1819,-2113,-494,-3696,-780,529,-3760,4918,1652,3760,-780,529,3696,-2113,-494,1819,-4,-129,505,-186,5435,-2484,-822,-456,-536,606,379,-564,225,-3675,-723,313,-1273,-3,95,2598,1052,-1461,8251,130,1184,-3373,-191,789,-2684,498,133,-4042,299,193,-440,734],"d":0,"a":0.834,"n":[0,411,2429,4927,4147,1403,17,-1078,-4782,-36,-1118,-3250,4,0,0,0,0,0,33,2871,3060,-262,1445,2158,4,0,0,0,0,0,13,-1665,1068,3077,1919,965]},{"p":[12238,1841,4299,14,-700,1120,170,-802,686,2081,-7500,-353,377,558,-250,2108,-3444,622,-1108,3757,-621,-1179,3465,146,-1408,2097,293,1241,-1668,465,210,400,904,1329,-354,2677,-3086,2407,-756,-326,690,-2098,-2658,-165,-5799,265,873,-1335,3940,772,1335,265,873,5799,-2658,-165,2098,-278,710,756,1795,4439,-3675,-1209,-208,-379,-51,1958,476,160,-5588,291,851,7414,-206,1132,2324,687,-1175,-10501,391,757,-714,455,-360,37,-2681,-413,405,-5294,-599,-107,-53,-230,-2563,53,-101,-190,4370,111,440,1402,170,652,265,1141,-1210,-153,238,-885,219,202,-885,-99,3859,-8767,719,-2915,6579,-330,10,-1646,203,-913,1126,-275,-936,4021,-503,-438,-1162,-299,1079,-1934,393,-869,3713,-513],"d":0,"a":0.642,"n":[0,106,1704,3415,1935,1509,13,2008,-2767,1317,1275,-1975,4,0,0,0,0,0]},{"p":[39941,-58352,6431,-1577,1169,609,983,-593,728,-2151,654,-1284,781,444,117,-781,2151,527,750,-1526,-599,38,328,-87,-403,1725,532,1143,-1514,-598,-1093,1595,72,1330,-1788,212,-359,2521,-149,16,358,-288,1021,1849,194,1131,-3043,-608,211,-2334,-311,158,-706,-70,708,-120,149,1065,-481,707,-871,-860,221,566,-830,-588,2008,-1103,-146,-1960,370,-77,1472,-1534,154,-3530,2329,-501,679,-190,95,280,-818,1165,-196,-212,324,1818,-3552,-401,-1818,2613,-59,-669,854,-411,-132,794,136,478,-2102,-258,-414,158,47,103,-372,-562,-307,-2772,313,-1075,-1334,-680,-80,5503,-215,-52,1062,127,-601,-64,489,-943,697,984,862,714,125,-1442,488,-415,558,192,51,-506,584,229],"d":0,"a":0.505,"n":[2,1118,1927,4456,3496,1045]},{"p":[14770,-184,4721,168,-670,1073,25,-668,419,-177,261,988,798,-2344,694,-885,2771,-500,303,-2483,-1149,-80,1593,4,2445,-7767,-682,-1391,5266,333,533,-2225,-184,4504,-12695,504,-5071,14112,-50,-802,2758,446,-113,1534,329,318,-693,737,4068,-636,-229,-863,829,176,-547,790,-597,129,757,-813,895,1189,-1061,-2072,156,-635,-1080,-279,-113,-340,239,170,-333,826,1021,-634,1172,1039,-1186,284,232,-1114,346,-431,93,-1332,-314,-865,181,-155,-1934,556,-123,-737,-1573,-529,1712,-1768,-860,3776,-490,-576],"d":0,"a":0.434,"n":[0,346,800,4103,3777,1162,14,-1562,-1660,2348,1780,-3688,19,65,-134,-3410,-3226,97]},{"p":[38648,-60233,6913,-2063,1539,-203,-2523,3053,-47,709,592,-5,-1165,3641,-445,610,-312,313,1178,532,188,1221,-216,-317,1768,-4740,-351,715,-921,-41,185,-1415,-104,1573,1536,-315,-791,-1935,-24,459,-75,97,-51,-545,-134,-219,-308,476,102,-399,961,2133,-1977,-399,1012,-1584,-133,-2809,1572,-786,-1139,1135,-110,2958,-3151,667,1696,-3390,-650,-2732,2948,-22,-2315,3359,-457,268,-494,-141,-128,15,86,543,-1775,856,-962,623,1498,-507,1231,1223,274,1461,0,895,-6386,-2491,-533,4360,-450,252,-345,-41,-491,788,-379,254,-3110,-109,-687,1729,-249,-904,-647,-214,127,1903,-11,-683,115,320,-619,489,782,-484,520,187,517,785,89,820,327,820,-463,383,65],"d":0,"a":0.545,"n":[29,-1315,16,6926,6875,3130]},{"p":[35438,-12730,3361,532,1544,660,-20,25,17,37,-576,437,2721,2212,1316,-1392,-1650,-307,672,364,663,546,-15,158,-2211,-1285,-320,-256,-13,-965],"d":0.695,"a":0.067,"n":[0,-565,-854,3728,1513,-2155,9,1984,2071,10,746,2864]},{"p":[12302,-979,4947,45,-555,533,163,-942,429,416,-1007,67,73,-976,-536,424,367,305,1098,-3710,-216,-1821,5313,311,1646,-2954,-229,-1847,3751,-276,312,-2423,989,1051,-1716,200,3424,-9134,72,-3440,10541,-676,-536,1611,227,-8,-793,-402,-1011,820,528,-39,361,2678,151,1025,273,184,-778,778,441,587,-461,497,-64,-117,-311,418,-765,1049,84,-636,282,231,-93,-1155,80,-73,139,444,-911,909,5,-393,782,144,297,-128,328,-140,569,731,-120,-1801,-471,-746,-211,521,-695,-637,-26,-197,-455,1066,516,-748,950,1025,222,-1408,-623,-1049,-136,20,-1059,1184,67,-1187,823,37,-3128,1799,-230,-669,-928,-460,6161,-4356,736,262,44,0,-43,373,2720],"d":0,"a":0.449,"n":[0,985,1487,3568,2226,986,18,-2777,-1630,4639,5153,-4048]},{"p":[19729,-22211,9153,1159,449,-1183,-499,-186,-186,1266,722,0,-244,-298,960,-940,-496,-723,189,-40,-372,2472,1618,-665,-1035,736,-811,-505,-445,-212,3978,3961,508,-3442,-3958,27,463,-127,-377,-1013,-1042,-310,-1351,-704,324,305,-441,-965,376,-253,-601],"d":0.599,"a":0.125,"n":[14,356,1929,3923,2760,1388]},{"p":[49381,-55181,1224,387,-5,6,2574,-1137,2811,-2236,956,152,-31,-370,960,969,-2111,1492,-2045,525,-60,-476,1038,-170,-36,539,-40,-642,54,119,-961,385,198,-667,679,-568,-1178,632,-136,732,610,110,1611,-145,-127,-621,1193,131,400,-243,-423,447,160,17,604,403,107,901,-420,152,628,-959,400,1107,1574,-252,-630,-1852,283,1179,1114,-234,573,1513,785,-559,-1611,-276,-1656,-1775,-597,423,382,16,2174,5055,-87,-1996,-2789,-29,-550,2625,359,-933,-3838,-428,-346,-616,-142,-1419,1388,-413,-330,-769,-103,-3866,1621,433,2767,-2865,502,-2722,-187,31,3200,-899,110,1776,-160,-16,-589,-732,-802,72,-370,-350,677,-555,-89,938,195,81,404,1068,-74,61,350,-432,314,-457,-318,454,-412,-1243],"d":0,"a":0.438},{"p":[17727,-59852,4567,534,54,832,1222,89,525,9269,81,437,-4676,-144,-239,614,-173,-1085,-6680,215,270,-84,-11,-380,716,-162,154,1114,-238,406,8314,-447,-442,-8019,409,302,2867,300,-859],"d":0,"a":0.16,"n":[0,-1110,-927,2893,2740,-2446,12,2498,1467,85,-47,2817]},{"p":[41344,-64512,4429,135,463,866,-22,985,824,-250,659,80,-1461,2668,256,1141,-2416,-547,-1407,4670,-129,793,-3852,-350,865,-2006,30,195,-388,503,-1088,3397,-541,-9,-334,374,27,2509,-47,474,-4459,-827,301,-882,-40,-844,4739,625,-50,-965,-84,1097,-3867,421,-492,1719,167,-1321,3965,-252,885,-3762,84],"d":0.31,"a":0.221,"n":[0,-102,-1426,2860,2657,-1642,20,806,3082,740,848,2811]},{"p":[29982,-61981,7170,-2342,3465,-421,-2321,7096,-720,386,5244,445,2231,-1656,-344,1819,-7524,-566,692,-1983,-821,1154,-1566,193,-15,-1419,87,435,-582,471,834,-424,966,-1376,-836,53,1239,-839,-303,1609,-1869,-588,-3314,1989,-92,407,-949,506,761,-535,-207,911,-1761,-80,-753,114,-432,-1155,2801,952,-187,-1171,-303,1197,-978,-35,-1847,2848,318,4215,-9687,-842,-2535,3696,644,-354,396,146,1036,-6255,-545,-2544,11221,-113,-152,974,-367],"d":0,"a":0.476,"n":[0,129,-1219,6037,5736,-1466,28,-1055,-358,-2379,-3408,-636]},{"p":[20559,-60731,3192,2198,1623,2131,-1018,1245,991,-807,6142,-493,-528,-2571,-276,155,7153,648,-247,-10182,-209,137,9759,288,-5,-8760,701,589,-3192,76,329,187,2743,-196,-1107,37,1343,-989,-4463,-621,-10,-89,-629,-588,-189,2730,-5795,793,-862,2078,107,-642,1221,889,-448,1633,-367,-152,-532,-282,-903,1836,-448,4655,-7772,763,-2272,3102,-320,2522,-2822,656,-4279,6970,-405,2566,-4909,287,782,498,390,-2592,5701,-4500,-653,97,-97],"d":0,"a":0.447,"n":[10,-1167,1113,8122,5875,2380,1,1594,832,775,22,-1025,15,-462,-4116,-4554,-2679,-2942]},{"p":[34086,-60680,6471,-3340,6638,81,-759,2625,-431,795,-43,191,1754,-4051,212,-191,3218,-457,550,-1022,64,914,-2086,-409,514,331,-451,65,-4196,99,409,201,528,-389,-1009,174,433,91,904,1574,8,405,358,-1709,-895,-547,-617,-570,210,-717,-44,-327,-302,175,861,-2204,-415,-1709,2396,-70,-1150,1997,-343,-314,-545,-1365,-209,-363,-3790,130,141,-64,759,2395,64,413,-73,4140,683,-808,1461,713,-943,4692],"d":0,"a":0.327,"n":[0,482,-2210,4524,3883,-1356]},{"p":[48910,-43585,3600,-54,959,1697,86,1578,1729,-1708,2328,-85,-67,-38,322,-206,607,730,-220,823,1366,2640,-583,-3079,-1521,1569,229,1118,-4623,453,948,-23,928,493,-1637,414,-1509,-960,0,1072,195,-960,-1044,-190,-25,1158,-182,-248,69,-287,-782,1320,-1444,-192,1901,-2406,131,-1639,934,94,2650,-4388,-817,-4276,5826,-127,1166,-2410,482,239,435,-470,-633,119,150,-171,-1032,-619,-489,1859,141,-439,1472,596,528,-2024,204,438,-3167,-443,-1321,1018,-555,-703,2343,-1084,-89,1071,-1534],"d":0.477,"a":0.406,"n":[0,601,-491,3352,2880,-685,11,-1281,1716,3602,3763,2763,2,127,277,-81,-768,-154]},{"p":[25065,-60552,6396,1869,3072,381,2418,7103,-280,-1916,-4584,287,-94,1139,-698,-607,-1763,138,-539,-2884,-493,-243,655,563,2278,5252,-796,709,1903,-105,-332,15,732,-4925,-8903,-4528,642,-441,-168,558,391,-928],"d":0,"a":0.239,"n":[0,-832,-1028,5842,5117,-2251,10,1697,2123,12,-217,3153]},{"p":[56036,-57698,6547,-3492,2612,-51,1840,-979,-476,-2552,2276,282,-5952,7368,-181,3069,-2359,-353,4043,-5129,320,-335,1384,-340,828,-1869,175,760,-1175,-338,-1638,3691,347,1860,-2817,435,215,-819,-102,874,-1171,-624],"d":0.389,"a":0.236,"n":[13,327,1990,4034,3384,1408]},{"p":[24600,-64916,5261,97,495,888,269,2661,112,32,-1579,268,1437,3861,-509,-289,-1995,272,-876,-902,-364,1422,1299,634,-1261,-1802,-196,112,-558,487,2644,6331,-252,-2331,-6335,173,25,-325,1901],"d":0,"a":0.127,"n":[0,721,-723,4674,4209,-787]},{"p":[60017,-58535,6901,0,0,0,-5403,7367,-78,-543,1507,283,4950,-7977,-997,116,169,-22,-207,1055,310,118,-795,-408,192,59,15,-261,610,318,-62,-337,486,121,-369,-172,-1070,1326,352,-785,3275,-310,498,-2387,-318,1235,-552,-215,420,-1735,492,-3207,8030,1114,2960,-6321,6,-877,1015,-709],"d":0.277,"a":0.234,"n":[0,1241,-2132,4934,4140,-1044,1,-1162,20,-708,0,-489,18,545,3175,1763,89,2573]},{"p":[20054,-56727,5641,5194,-1407,564,-1129,170,-339,-910,839,-30,11836,418,-285,-8978,273,44,-4893,-1115,-1701,-187,-182,-3813,-60,179,-81,-1700,1657,81,131,201,3874,510,-298,1476,528,-463,448,3916,985,1113,-2809,-1490,-1031,-635,67,-1277,-814,166,0,-1235,210,1650,-226,214,632,-3427,3504,-447,1939,-1885,238,-1584,1622,-155,407,219,-416,935,-317,-220,263,-904,-1678,1449,-434,306,-20,-29,987,-1785,1016,-497,1366,-537,425,-507,134,-306,1047,-1101,98,-822,497,977,-683,2120,-453,-793,1050,-100,2281,-2981,276,-782,3543,1581,1493,-5104,-974,684,-837,0,713,-795,974,23,215,-196,5493,-1212,-1018,207,-397,-196,-1615,1101,-647,423,626,-53,5946,283,-405,-4501,766,-176],"d":0,"a":0.562,"n":[15,1291,813,3051,2108,562,1,0,0,0,0,0,20,-2435,-898,2547,1857,-3629,1,0,0,0,0,0,8,2118,1459,-2228,-1030,4021]},{"p":[10683,1975,5404,1693,-3384,691,875,-1514,-558,-1789,2549,382,1857,-3335,-194,-1159,1622,38,123,1696,650,1191,-6264,-934,-2333,7253,426,2065,-3816,189,-1660,2762,237,1165,-1868,-421,945,-3458,473,-289,1669,-339,-1305,3161,462,159,548,487,-396,1215,225,1598,324,-550,-615,1144,-306,-661,487,-164,-396,241,-177,-319,252,-24,-219,584,235,-298,1041,308,-1406,16789,-27,589,-11889,-405,-119,-4264,542,-221,4772,-205,297,489,-91,-517,1227,295,704,-6280,-375,373,-3128,-971],"d":0,"a":0.496,"n":[31,628,1045,5090,2386,1029]},{"p":[23247,-22547,8460,1572,475,-2554,1481,-166,-396,2170,-598,713,-765,131,120,1572,-537,212,-4541,776,1993],"d":0.646,"a":0.073},{"p":[20323,-22838,9103,1274,379,-1274,541,83,285,963,-930,53,-1890,33,-380,5506,-2480,-165,-3577,1505,271,-554,-309,-572,2675,-3081,-1061,-2416,2133,-168,-769,-66,404,998,-1109,-462,-1591,1845,260,934,-2688,-747,-751,-206,-352,-1126,3639,437,-755,-1776,180,-841,1069,-127,-1151,368,68,1340,1343,69,-613,435,-238,-2658,509,633,1111,344,-136,-516,540,29,1875,-436,468,356,250,536,1624,-11,-1760,0,-599,-172,114,534,56,31,-212,889,-260,-866,491,-1000,1636,257,-1499,3768,-693,-1500,1952,320,904,-532,-438,2028,-4226,26,-847,3013,676,1419,-4704,-428,-1590,4110,-538,-1049,4029,357,2724,-7551,-310,408,-1257,-770],"d":0,"a":0.462,"n":[25,-2093,-552,4329,3201,-2884,4,3135,229,917,-444,2584,12,-504,2182,-1376,289,1589]},{"p":[38866,-28232,9126,1606,1244,-3679,-303,-482,163,1816,258,-58,-386,959,-378,-357,1194,68,-1617,-1208,144,-326,-644,446,-471,542,181,-581,685,154,-927,611,-102,240,-1322,80,-1387,824,381,1764,-2175,-501,-1916,911,-382,592,31,534,1019,-901,-67,-2317,946,319,1760,-991,-147,-4747,718,-4,1809,-951,109,1863,-334,-766,866,-263,-1226,372,37,-1658],"d":0.612,"a":0.212},{"p":[53905,-48714,6995,207,-617,513,209,-1120,-190,-203,-1419,-799,-460,424,-414,-962,-1254,-580,115,2484,-449,-223,326,-169,-851,31,98,-259,913,709,534,461,794,818,221,173,-3721,2895,-334,2551,-1236,-110,-1427,1939,60,-4655,7237,159,3397,-2012,-342,2056,-2059,197,-26,1956,577,1863,-4375,7,869,-1511,-671,141,-1583,427,15,-792,-767,166,-30,-49,1736,3536,-158,-804,-3143,-642,623,144,-599,509,-421,48,1601,-426,954,367,-1109,260,-381,-499,-30,-1359,-17,12,-59,184,-748,2698,-1678,87,-2231,762,-942,219,-23,-1776,-1208,506,-2301],"d":0,"a":0.451,"n":[0,-2002,707,4246,2098,2802]},{"p":[32854,-63012,7586,9,1211,-1175,-315,1491,-105,-1754,2184,141,392,-1760,-754,-7198,19753,635,7002,-19089,-1220,1219,-1716,507,-3845,14927,-50,3374,-12852,-501,1447,-2425,245,576,-857,-160],"d":0,"a":0.229},{"p":[18763,-61005,1693,1656,-1456,1965,-899,963,584,463,50,273,2230,-227,215,1266,733,862,-1289,-269,-469,-234,392,-16,-1519,95,33,3103,679,45,-3351,-564,-20,922,722,420,941,212,-508,-2001,-424,55,1288,908,109,1768,3487,292,-2570,-2637,-106,-1110,-1054,-26,285,1315,34,-662,306,53,-283,601,-18,-1295,3712,-357,-664,-3250,289,-2373,2887,-110,147,-2654,752,258,-780,-50,1270,-1645,-441,-9387,3724,-196,8600,-4162,-56,79,-564,757,1614,-633,-317,-2083,664,225,1781,-942,-143,-1206,-259,210,2382,-206,-297,303,-97,-587],"d":0.379,"a":0.431},{"p":[23790,-31222,6965,-1449,3017,-203,579,-106,-174,-899,3698,171,1140,-2860,83,63,2181,-32,877,-4339,-801,-51,-105,-27,247,-334,-523,-7,-56,87,255,-410,-190],"d":0,"a":0.099},{"p":[35064,-50535,6260,731,-879,-238,1236,-1973,351,-1153,1345,551,-140,530,933,145,139,112,1722,-308,-756,1926,-408,-808,7992,-153,-1013,-9307,1833,-1883,-1299,-85,-1494],"d":0.249,"a":0.113,"n":[4,-900,-881,6447,6286,-2367]},{"p":[23790,-31222,6965,1494,-2208,806,3528,-7659,-1028,-264,2629,-483,-11960,21813,3804,9205,-13832,-4104,-223,-468,42,382,-494,-770,-498,6,-189,9237,-1556,781,-5391,266,-543,-2903,776,-1260],"d":0.512,"a":0.22},{"p":[20840,-2995,5356,2105,1445,-197,1474,-318,569,-1564,-944,231,1386,-459,-109,1035,-884,-154,-1498,71,59,2897,-1722,439],"d":0.882,"a":0.086},{"p":[58923,-61487,3975,-661,-131,1159,-1888,-67,499,-602,529,-253,-8164,1071,279,9173,-840,-575,-116,-96,47,1109,-431,221,-22,119,1470,1171,-154,0,-1359,640,529,-464,2754,-505,-916,3409,-249,-639,2327,739,629,-3500,-529,2075,-3334,202,-95,812,-867,108,-1373,9,215,-869,571,-42,877,-200,-1358,2703,329,-2093,8569,-688,2862,-10260,378],"d":0,"a":0.283,"n":[0,1004,1217,3155,1789,881,8,-1369,-2577,3072,3669,-2714,14,1051,3213,-2276,-1533,3049]},{"p":[24643,-36370,8474,1787,861,-3195,-405,-336,79,1352,-591,-237,13078,-1416,500,-12110,1283,-821],"d":0.433,"a":0.086},{"p":[60344,-59598,3445,-866,-941,1242,-206,-112,743,280,612,919,-1421,91,-62,-2304,322,623,-1064,2120,-481,-492,1385,274,-65,2273,19,1670,-1355,403,2379,-1918,-289,-361,1059,-890,-3009,5460,200,3132,-4422,318,33,1199,-12,1241,-2133,-254,444,946,81,534,1117,393,527,-2474,-89,-25,-2382,-148,628,706,466,1669,-38,-117,638,-1614,-722,884,-1285,-452,744,-1331,-174,-2203,1120,462,3234,-3052,-249,-2275,2271,827,-2115,1816,-111,402,293,3847,-5138,13459,-3959,3572,-13707,-618,221,-690,-33,26,-1090,421,1539,-3887,159,-1626,697,2648,2062,785,-1971,-806,559,-450,-868,56,950,-793,2690,431,-758,-65,-165],"d":0,"a":0.569,"n":[28,-230,-2260,4544,3819,-1672,2,299,4544,26,-67,3213]},{"p":[40865,-33925,3793,653,-161,1082,512,99,775,1914,10,901,-146,238,375,-1466,-93,187,526,950,782,-1489,-347,-270],"d":0.719,"a":0.041,"n":[0,-1139,829,2817,2276,2512,6,1916,-1732,3514,4040,-3372]},{"p":[35880,-65448,6916,-1105,1758,-150,-293,310,336,-1362,4144,-90,636,-2198,-764,-1754,5069,-226,1838,-3977,-142,364,924,589,-1627,4449,-328,2357,-7921,264,-833,4818,-382,334,-293,296,211,-2157,-164,925,-3280,-236,267,-944,-524],"d":0,"a":0.245,"n":[0,-449,-2086,4267,4149,-1783,14,972,3895,-501,-1721,3072]},{"p":[67778,-65499,4421,-233,997,1876,-808,2980,723,-885,2983,-632,-1172,812,1,-490,3283,-863,2085,-7551,-57,1365,-1993,-177,-1300,1927,423,308,-737,333,58,1833,-668,30,-1407,-83,-1570,6166,92,394,909,545],"d":0.395,"a":0.241,"n":[0,-541,-935,4370,1989,-2095,8,3427,1886,1708,2583,2413,5,-2065,1119,-1625,-1902,875]},{"p":[22093,-33371,7418,1656,345,-2309,430,207,-10,-1273,-202,635,1549,-117,-186,13934,2071,692,-11907,-1229,-176,-1159,-115,505,-1521,-234,2645],"d":0.786,"a":0.111},{"p":[37434,-56856,8209,115,1522,-2567,-545,355,122,-205,-453,-223,-1082,2747,527,231,171,-75,93,156,676,-133,-668,61,-266,1899,89,1026,-2819,-528,-2026,5286,228,1293,-4532,-321,72,1231,730,948,-2223,607,356,-1216,1474],"d":0,"a":0.179},{"p":[21633,-57710,3560,843,47,1197,1885,163,950,6427,-76,500,-4495,-868,-138,-2807,58,-597,2801,-639,-139,1011,198,-42,-1804,672,-206,-3222,417,-511],"d":0.329,"a":0.115,"n":[0,-1283,301,2636,2136,2911,9,2381,697,331,608,-2173]},{"p":[4569,-3314,4817,1258,293,523,-234,-62,1045,5903,-150,1425,-2343,-539,1215,-3785,331,530,338,-33,-1967,-20,-149,-1435,-8,-71,-837,550,-82,-487,-177,127,273,627,176,-301,7758,-118,634,-4369,455,-408],"d":0.594,"a":0.13,"n":[0,-1384,-843,3242,2890,-2595,5,3053,3189,2516,-24,3548,8,-89,-1722,-2361,-604,-577]},{"p":[40420,-62100,9250,-23,1459,-2096,-974,2022,-449,-2340,4725,-583,2069,-4639,-604,-396,898,629,-352,1988,414,-1719,4535,-1064,-2698,4821,302,4860,-11256,569,-1717,3618,212,-8,-2737,-46,1267,-2492,467,-657,-233,-183,769,-1325,-201,756,-822,-168,-1086,-237,-429,-218,-737,-921,-36,-962,-397,912,-802,-55,1042,357,-61,432,-155,-389],"d":0,"a":0.344,"n":[0,1445,-754,7885,7400,-481,21,-850,-791,-4573,-5512,-722]},{"p":[22367,-62896,5461,2836,207,91,1994,-120,-442,1392,-599,357,-4791,391,492,-203,541,157,278,295,3134],"d":0.494,"a":0.061,"n":[0,-1075,56,4883,4368,3089]},{"p":[32621,-63296,5757,-418,747,475,-1561,3330,329,126,806,-477,-3378,7798,98,3882,-9029,-412,-1231,3147,353,2217,-5867,-437,-491,1713,-438,346,-287,438,-957,1448,-234,-1545,5603,700,538,-59,-415],"d":0,"a":0.218,"n":[0,-649,-1619,3489,3454,-1952,12,732,2877,1901,1135,3457]},{"p":[59036,-57803,6801,-4379,2617,-173,1066,456,52,855,-1515,-195,888,-147,-581,-4586,4056,395,654,-452,-275,-930,1487,-10,5634,-5110,150,323,-126,1300,2141,436,-1939,-653,-37,-284,-264,-57,32,2161,2827,831,1357,797,252,1858,406,-38,-1589,-3173,99],"d":0.368,"a":0.247,"n":[0,878,-842,5833,5441,-765,9,-2082,359,493,-962,-1995,7,3199,773,-2295,-629,2905]},{"p":[40500,-61650,996,-260,487,397,-655,-318,156,-367,-280,3258,744,630,1016,-839,1011,281,0,-142,-411,-320,980,-14,-1396,3125,575,1812,-3486,-251,-1361,3220,238,1774,-3770,-271,-235,1340,477,-968,1682,-184,-1428,5543,-196,2915,-8351,-32,-277,2282,353,-65,-474,-555,599,-2660,-566,-59,725,-265,90,1578,442,170,-1430,408,883,1959,-775,244,-2038,116],"d":0,"a":0.225,"n":[3,853,-1464,3389,2163,-1043]},{"p":[16749,-2274,5193,2028,1585,481,846,-938,626,4855,-1112,-388,-4177,142,-612,4006,-913,-975],"d":0.375,"a":0.082},{"p":[10425,1575,6726,3234,-6492,74,-395,355,-937,188,-1781,470,-280,267,-434,1431,-3107,248,-3385,8085,-385,2014,-2073,1184,-3304,3290,-2283,-203,3,-4532,147,162,-131,1134,2524,131,254,-50,4354,-98,-690,1772,120,-1203,868,22,-153,1090,1660,-2254,1804,-1478,-992,-253,-269,2319,-744,354,-1740,-521,-577,908,-1243,-409,2194,-842,1757,156,-4858,-520,341,-223,-554,432,-1335,-1686,-1002,1335,-554,432,223,-520,341,4858,1757,156,842,-409,2194,1243,-577,908,521,354,-1740,744,-230,2324,253,895,-1405,-1362,458,-378,-2187,-188,-1164,-507,-47,300,509,-8,-660,-407,-293,2043,-439,34,2247,100,314,-2775,-253,506,3480,-543,-165,-2373,247,147,-822,440,373,-1759,112,-1004,-848,0,1427,362,1922,-1427,-362,0,2102,-494,-225,-104,-1935,-438,-814,477,-444,2516,-4501,-284,4604,-5744,-159,-3611,6252,-850,-3899,4599,165,-352,303,836,224,63,167,2062,-2749,244,-1216,2994,-18,670,7,4452,-572,2612,-3849,-1348,-695,-1059,644,-1311,-1734,494,-407,-4353,-180,-126,-102,-2450,1353,102,-215,28,4370,170,148,2207,-715,10198,-147,1625,-7304,-827,-632,2202,298,442,-3244,509,373,-45,-294,-158,-813,253,203,1959,-684,-541,1154,-82,108,5722,195,793,-5342,315,73,-3059,-221],"d":0,"a":0.837,"n":[0,583,1947,4065,4036,1280,7,-2087,-3309,-7,-1952,-3686,14,970,286,1553,3049,375,6,0,0,0,0,0,18,391,3194,1500,596,3669,2,268,-148,663,1922,-130,12,704,-4258,2642,1226,-2731,1,1282,901,-5364,-6702,642,18,-1315,2193,211,2620,1372]},{"p":[15267,-3029,6285,544,-2669,877,510,-354,-285,555,-4459,-251,302,1384,46,-556,981,-665,832,-456,730,2306,-8504,-423,-2004,7990,33,-797,3114,1284,-1209,1117,368,-483,1856,0,466,1878,-336,1978,1495,-1327,-1516,-3599,-1793,330,-618,-4481,-244,-156,-62,-1014,1000,0,0,0,0,-1006,1068,62,-207,95,4288,404,-285,1549,569,16,656,1309,11059,280,-736,-5699,-384,282,3579,535,1003,-1817,-466,-95,-4527,93,-81,-2097,272,-710,-1265,647,-97,-17,562,708,-278,-844,-1343,168,0,1212,-1055,-64,634,-1936,-415,1037,-4250,236,-1718,3981,-1003,2960,-9102,-181,-1982,6033,192,-574,2842,856,-958,1576,-244,1820,-4045,-1054,-831,2522,-173,-763,763,-370,-335,1777,-969,964,-1561,-660],"d":0,"a":0.59,"n":[0,278,1452,6099,5028,1382,10,-80,-2878,781,1371,-2815,1,0,0,0,0,0,6,-1269,-607,-2284,-5937,-622,1,-627,1160,-778,1078,-612,11,1995,2864,3975,5992,4090,3,139,-414,-896,-1732,-122]},{"p":[37646,-57992,7333,-5079,5221,-507,3643,-2834,518,812,-1730,-440,-1026,1695,0,-1004,908,-1108,426,690,41,866,-820,-229,-1084,2737,-343,1429,-4343,394,238,-756,1144,-22,2316,-640,-74,-1230,69,333,-1110,775,-282,1130,279,-48,1589,-539,-365,1285,120,1031,-2049,-875,801,474,-950,662,-821,-282,777,-708,90,1227,-77,344,-200,-1062,534,725,-747,348,-431,-531,202,-1680,157,110,2304,-2118,-663,91,-1193,-413,-3047,3270,700,836,-1805,582,-897,1295,-189,33,-650,337,1194,-854,-1094,-310,-1807,708,-751,2102,-203,516,-2310,102,-235,-324,466,-570,3151,-741,-552,901,-27,105,-2011,531,243,860,-484,-596,725,307,56,-1066,8,-414,-1982,291,-949,95,-1040,312,2208,-410,-211,597,261,-652,346,89,481,590,473,-1723,224,826,-803,984,1044,-160,1882,-516],"d":0,"a":0.53,"n":[41,-1109,26,5371,1892,3118]},{"p":[11575,1935,6529,1893,-6608,87,-1333,5540,-598,26,-298,-76,49,-1341,520,300,206,-216,325,-2702,809,707,-501,12,2316,-5469,-720,-3328,8163,306,13,642,-44,-322,1268,-421,1527,-4421,373,1005,-894,-367,-884,1066,696,-2092,4541,764,207,338,-295,796,-1021,-63,210,640,-658,4281,-717,-1036,-2709,1200,-104,-294,536,-80,719,896,287,-922,1157,288,-1236,345,727,-961,-950,397,-367,-235,-66,-414,1364,-346,-889,1959,-291,170,-2125,56,-687,109,-83,1068,-1473,326,-670,415,-231,513,-816,-563,-1132,1830,388,242,-1065,-638,-455,326,-215,2436,-956,-1585,237,25,-3264,-131,-274,-42,-384,172,-563,340,-1744,563,-422,189,42,-272,-204,3118,-15,406,1195,201,472,194,-2567,2007,-5,102,-611,105,-2174,8,280,3629,-1129,334,-1435,-308,-250,1047,-495,2,-22,-195,2572],"d":0,"a":0.495,"n":[0,865,1888,4154,2938,1141,15,-2945,-3042,603,507,-3776]},{"p":[44138,-59268,4845,-6161,1844,879,3232,-368,367,-942,1606,-49,650,390,51,1042,-552,94,-2514,5392,-120,2050,-2033,36,-942,4591,-92,2484,-7170,269,686,43,-345,986,2221,301,-142,-4935,-465,273,808,40,741,249,-296,1456,485,-24,-817,-1480,119,1185,-132,207,-557,-906,393,914,-624,565,2829,-1696,-395,-3704,602,-152,-1724,1052,373,1531,-1339,-135,739,-1786,-172,516,-1952,-144,-832,-92,-76,168,-2784,99,-443,-1614,127,-1758,2853,-264,-859,531,614,-658,3260,71,-465,681,-131,-1023,286,-387,173,1236,-24,228,1204,-398,228,587,-40,-1266,1637,431,867,-963,-291,426,-432,260,423,-831,-1238,-153,158,-58],"d":0,"a":0.591,"n":[39,-246,1204,5528,2763,1773]},{"p":[39386,-15870,3365,243,423,905,1074,1546,973,641,1460,-542,1175,3804,1825,-1802,-5415,-813,488,587,-133,2015,502,-434,-1281,-1589,-139,113,-484,-107,-937,-590,142,210,-380,617],"d":0.741,"a":0.114,"n":[0,232,-1140,2327,2019,-1370]},{"p":[11944,-271,5787,826,-1631,312,-41,-3062,-29,1213,-751,-567,482,-453,-103,-1505,2830,533,-469,1870,635,186,644,963,105,-51,-139,-797,604,0,738,-560,-128,5647,206,-670,-4519,-335,-132,-1310,215,-403,586,-184,68,1153,-88,500,741,-768,-109,641,-1024,-154,-2962,2146,165,112,71,738,1246,-1420,-457,2307,-3257,-609,-1729,449,-132,-1775,1662,-589,-754,-1046,-147,-618,1911,299,-399,142,17,-643,-235,203,-386,343,318,-1256,-76,746,-586,745,100,-1821,898,546,3476,622,-606,-1428,1022,-1771,3515,310,-4247,63,-811,-23,153,-262,-915,-384,-1352,915,153,-262,23,63,-811,4247,1771,2308,-747,-611,968,-748,-1034,-566,-128,-127,2433,1451,-402,-1660,905,-1728,3492,301,-175,-251,446,-1811,5107,-114,3499,-7831,115,574,-1959,285,158,1089,-36,4863,4039,-479,-3777,-1152,-419,3115,2963,124,-2722,-5250,-57,-666,-1177,89,-246,-365,544,1204,1126,67,1519,212,223,-960,-1296,-80,-1612,-733,-372,-238,-136,-1266,37,-310,-406],"d":0,"a":0.592,"n":[0,-40,1154,5203,4629,1606,6,-1516,-2553,-1017,-2658,-4015,2,4370,1681,5166,5421,2509,1,-2276,-2192,-1688,0,-1396,24,-2288,1361,-3996,-5059,-1542,6,0,0,0,0,0,23,2871,-767,-210,-136,1973]},{"p":[49125,-51450,991,713,-250,111,-1,490,1457,-103,-614,1270,664,-529,977,2345,-1939,1778,-2221,934,493,-1347,1093,-870,-588,-742,-577,-828,7,-379,-561,530,239,-944,433,418,-334,409,175,-1146,527,193,-953,1351,637,1197,603,208,1459,-141,-47,958,-309,62,-131,1064,315,1041,456,-800,794,-1002,-308,714,801,-177,-386,-23,232,1592,3638,-1966,-1368,-5412,2,495,664,435,439,405,1073,244,3512,-600,857,2057,790,-1894,-2835,561,-970,-3965,288,-738,770,618,-525,-221,-172,-396,-136,43,203,-1061,-597,-1974,-509,-786,-267,-1069,-656,869,-918,-110,1342,499,-409,616,61,-190,-584,-1901,-359,1774,1063,-450,-619,715,139],"d":0,"a":0.422,"n":[2,-271,1021,2112,1535,1830,40,-253,-2411,859,896,-3761]},{"p":[18727,-58250,5266,1957,-551,371,9433,-259,74,488,42,1455,-9785,405,-722,3324,30,-562,4617,-924,834,-6307,940,-706],"d":0,"a":0.156,"n":[7,1920,151,3852,3606,79]},{"p":[41462,-58738,9715,-136,1552,-2310,-118,-480,-312,-3064,6500,101,1978,-4223,487,139,293,-61,-115,-130,-711,-455,619,282,1212,-2018,-503,-2358,4970,181,342,612,389,973,-4112,-671,1,1728,413,98,306,-563,1266,-3865,-739,220,-1239,-598],"d":0.306,"a":0.207,"n":[15,892,1320,3187,2295,976]},{"p":[32600,-67955,5584,-1513,2907,656,-2722,6184,331,982,-919,-1345,2308,-4034,484,-2819,9161,-356,2174,-5209,425,686,273,41,903,-5273,141,488,1758,179,860,-1513,-368,130,-1590,25,814,-830,341,1132,-816,154,-1439,-633,-227,254,-522,-250,727,-1403,-492,3978,-5105,661,-5230,5653,147,1425,-2142,-409,-1323,1488,326,-310,-331,382,1511,-2514,-209,-366,-1510,-141,-450,359,130,-48,-1611,-152,-1228,3454,-120,-813,4206,-830,1859,-367,-3141],"d":0,"a":0.486,"n":[0,38,-1091,4976,4467,-1536,27,-358,-474,-1781,-2168,-236]},{"p":[24763,-62516,4682,437,2184,1507,-237,1301,1050,-1125,5725,-674,218,5973,-701,747,-6937,-467,256,-2610,71,682,3022,483,-306,-5559,458,-3,-2017,0,389,370,2751,542,-2073,-2958,505,-1239,-250,550,-1989,-297,4047,-6965,-48,1425,-3618,394,-2285,3028,-421,-4137,8925,-6,48,-74,711,-850,1139,-550,1561,-1752,119,-368,606,-1088],"d":0,"a":0.418,"n":[10,217,1586,7782,5496,1435]},{"p":[33138,-60422,6491,-335,2731,888,-230,122,169,-4960,21306,-1293,3080,-10741,-445,2149,-9798,120,170,-2118,408,327,618,506,497,-418,-65,297,-387,2729,618,-1747,-2950,255,-862,-90,-790,336,-551,670,-939,-394,1962,-3131,122,-2542,2742,-325,1204,-1885,193,-783,700,-446,-296,2010,1018,-228,-72,413,3107,-2576,3661,217,-6997,-2830,-2916,6373,-1173,-1268,4166,-477,-7393,20276,5563,8309,-17720,-4549,-509,-425,40,-1019,1932,3,460,-609,-476,-1150,7079,583,1616,-7266,-590,-639,-990,-90,119,-562,1286,676,218,251,1507,26,-102,-1069,-1612,-1155,-266,-189,-897,1556,-1059,502,-908,-456,-139,4524,-8101,-171,-1491,1572,-225,-426,-758,1092,-3460,6491,-279,1401,-1724,67,-1759,3313,-410,260,-423,-63,595,-1159,491,1195,-3831,117,-1480,4693,-520,-363,323,128],"d":0,"a":0.737,"n":[0,-1268,-1588,4065,2921,-2245,9,1448,4288,1348,1358,3749,14,-395,-4429,-1928,-871,-3199,2,2265,794,1021,608,1267,24,-2219,-465,1382,892,-1263]},{"p":[23606,-60157,6431,768,1230,397,1244,2464,-102,1057,4254,-654,350,1249,533,-2548,-5447,-152,-666,-2634,-552,35,-12,-65,424,925,430,-253,-1289,-225,3594,8186,-82,-1638,-3500,326,1751,1775,-497,265,-1194,-244,-2286,-4127,572,-163,-1380,304,-1009,-769,-238,-925,269,0,840,-536,-1210,-298,-277,-79,-194,-131,-584,438,-1258,-2178],"d":0,"a":0.252,"n":[17,687,1072,5638,4946,1001]},{"p":[62175,-58000,6129,-3004,1907,399,894,-646,-627,-1184,1206,72,-4393,3934,359,-3134,4113,-799,10389,-10110,17,-436,401,675,-3339,3240,903,2664,-2743,-316,-421,991,-268,-389,577,75,1022,-1682,187,-390,465,-667,1126,-828,-24,-64,248,504,-2227,1880,-193,-3690,4450,837,3836,-4196,-560,2565,-3028,-398,145,1276,-3398,-196,-397,-124],"d":0.402,"a":0.264,"n":[0,1812,550,3787,3677,295,19,-3791,-650,176,-840,-3386]},{"p":[25036,-61592,5596,1347,2520,804,-110,1167,62,1772,5914,-93,-2289,-6328,-39,516,727,-616,390,226,-371,-753,-2439,343,267,-620,-70,283,-210,2880],"d":0,"a":0.114},{"p":[59053,-59777,5851,-6118,8119,-75,-4166,6608,330,8348,-11451,-89,-173,157,612,964,-1116,534,906,-1036,192,-180,-685,-617,-2319,4101,-1143,1639,-1494,334,-3844,9571,98,3485,-6418,-471],"d":0.264,"a":0.232,"n":[6,2064,887,4492,3310,406,5,-1046,487,-1072,24,527]},{"p":[23062,-57657,5924,1198,-78,432,2958,-669,121,442,15,-374,792,198,131,7614,-138,-686,-6227,709,-156,-5417,144,136,-141,296,604,-268,617,1152,-691,260,279,-1111,615,-254,-2032,511,-814,-5353,4116,-57,5030,-4172,-479,-8457,8371,-338,1996,-510,-178,4910,-5306,-494,2556,-1926,975,-2978,2960,482,2143,-1296,2409,53,-2999,-1289,2159,-1320,-1809,-474,-1147,-3330,637,-218,-788,531,-367,-1599,260,2668,1599,531,-367,788,637,-218,3330,-474,-1147,1809,2190,-1275,1280,-844,1288,-733,860,437,-1012,7,-570,-467,3495,-1122,-829,2029,716,-502,3061,-986,-256,-8149,1576,-679],"d":0,"a":0.571,"n":[0,-1156,-535,5509,4739,-2708,22,1272,1662,-384,-165,4176,6,0,0,0,0,0,9,1208,-337,-2042,-2627,-930]},{"p":[23362,-29697,5759,2112,-2245,-42,-1028,1288,-23,0,-1,-22,258,326,228,1,1,229,849,892,-450,-231,1234,-355,-158,1042,37,-1019,-333,-22,-1170,740,557,-1075,1980,1305,1604,-554,-1477,-157,-2995,41,400,1360,-802,288,-825,23,429,-211,640,-646,-1362,149,214,44,691,-31,-180,68,2651,-1752,-1322],"d":0,"a":0.151},{"p":[23362,-29697,5759,-4111,5149,78,313,1078,-194,2476,-3186,-102,25,1223,-631,1274,-1073,583,360,-2572,-103,1321,712,-424,-1002,-968,285,756,-220,-33,-130,-384,31,863,-795,-3,-1059,297,-57,277,-592,-506,1063,-908,-130,3689,-4196,336,-4850,5829,-14,492,67,3506],"d":0.301,"a":0.174},{"p":[33994,-61081,6039,-2578,4861,-418,-2538,6765,-126,1045,-1340,157,3540,-8876,-284,-2239,7655,-19,1939,-5424,266,860,1,1801,-827,-1035,-776,-24,1569,67,764,-2090,245,116,-1144,750,365,600,-3146,-684,-180,-4453,-432,-452,-103,1510,-1750,103,46,-173,3456,-200,332,1148,-298,496,245,2081,-9,-352,895,-382,-49,-179,-607,635,1799,-1608,507,-2831,1086,45,1500,-1791,340,468,-2300,329,-2209,1473,505,-1690,1191,-267,-768,1497,-673,-382,541,-501,-1135,-147,-91,-494,1222,43,-213,1193,-264,-297,878,-135,-280,857,-39,-2642,3159,149,3974,-4692,-7,2038,-1376,0,-1763,393,3468],"d":0,"a":0.452,"n":[11,-1453,63,6759,3466,3099,25,1922,926,-2007,635,-1971]},{"p":[34752,-26452,5218,640,-2699,185,-992,217,-191,-839,635,-467,-29,827,86,-259,684,28,-782,707,214,53,635,429,-578,1075,574,-1533,3311,-63,2727,-2920,28,-123,1248,-453,526,64,-156,241,409,-799,971,-2571,107,218,-524,421,99,-31,-63,604,349,29,291,-309,403,323,-561,-345,886,-316,-348,813,-680,280,-2517,135,-61,-35,-182,-517,1492,-799,130,-1343,856,461,3224,-2563,62,-3031,2561,-1096,831,-1213,-503,-1670,1343,-592],"d":0,"a":0.233,"n":[29,590,-898,2150,1350,-989]},{"p":[37516,-29131,7973,-1681,-756,-2856,-527,-75,-66,-111,373,257,-628,647,17,-971,1193,321,1052,504,205,-878,1766,263,1016,213,-173,444,505,-182,844,179,-494,1088,-2054,-133,395,-1066,94,338,216,427,628,-443,868,658,-885,-340,141,-619,-298,58,-478,-267,569,-825,-288,122,-606,-243,249,-536,-363,468,-484,700,-1804,1623,415,2251,-1760,2108,-1794,-908,-1311,268,-446,-415,968,-4144,-1164,1482,-2776,538,-2145,6308,412,-1248,2277,-228,-621,1525,-717],"d":0,"a":0.381},{"p":[32971,-17511,9160,883,1759,-3785,-515,873,-182,-769,4482,165,828,-5339,-972,172,-244,-1220],"d":0.531,"a":0.051},{"p":[16238,-23344,6516,1750,717,-1762,-206,-86,688,55,1214,-271,204,-1021,-129,474,-647,210,-589,-550,99,241,-714,-33,156,-771,130,-162,-773,-55,-398,-849,51,-1110,1589,174,-563,-345,-282,-1002,-111,-539,263,1638,-320,-257,211,-1,-1362,164,486,-503,1214,479,-701,1873,387,312,1150,-427,1427,-765,-111,-1265,5010,186,2011,-1734,-127,1630,-2468,-321,689,-1542,-317,-299,-1469,27,1001,234,241,687,-645,304,749,-825,-172,-754,-759,-248,-1148,350,-145,-591,358,332,2451,-1573,168,-1182,272,-898],"d":0,"a":0.316,"n":[2,595,-836,4773,2449,-952,31,-34,265,-1011,1007,158]},{"p":[41630,-49432,2701,2181,-5170,1569,-1222,1514,589,-1034,1013,411,-402,1625,52,-586,-41,138,-1415,460,335,122,1269,179,-726,1355,-32,571,607,589,152,187,14,-1,791,-557,2013,-2893,-397,-1421,2028,202,-3352,8916,82,2520,-4153,522,606,-1613,-581,-258,3851,-225,1383,-1904,-97,1183,-1596,-127,382,-3318,-275,-135,-1079,-1114],"d":0,"a":0.317,"n":[0,-890,691,2253,1215,2481]},{"p":[19562,-30703,8015,1511,360,-2275,2852,-76,120,1937,-998,335,-4169,503,-440],"d":0.467,"a":0.048,"n":[4,1642,698,3568,3453,402]},{"p":[38084,-25726,6755,371,-1753,172,-534,-418,218,-704,137,114,-826,-69,68,-958,548,-569,463,1343,-988,466,729,-437,129,355,-137,-4621,4320,341,3043,-2255,225,2706,-2168,-567,-1298,1183,127,-1465,3024,-429,2239,-2253,507,1073,-1655,-76,503,396,1,175,-564,73,602,-460,-496,261,-387,-173,2817,-928,-25,2362,-2412,-509,-5834,2650,-284,998,-354,1214,-680,24,1141,29,-1215,515,-700,483,30,497,1156,-1500,1290,-1232,194,-1414,696,1250],"d":0,"a":0.255,"n":[26,-738,-1885,4049,3065,-1944]},{"p":[30863,-16402,7307,281,1079,-1563,-356,1823,-500,-2051,6729,143,542,-3915,-195,782,-3374,-75,-101,683,594,-43,-1184,-12,-975,915,-60,59,-976,80,-648,-509,-49,486,-1194,-711,95,-519,-163,-116,-621,-125,384,-459,-587,-410,-1241,-843,1395,1910,-771],"d":0.405,"a":0.165},{"p":[30771,-61404,5852,-125,1488,795,-419,320,112,-4933,10762,-760,1906,-2322,-41,850,-834,-188,1562,-4174,-149,980,-933,667,867,699,2268,-1573,-939,-1757,857,-3151,-1133,28,-916,0,28,-916,1133,906,-3132,1813,2891,173,-2026,-2042,2124,-626,2772,-3238,-331,779,185,-51,-3157,3673,281,-1332,1155,1126,982,1298,-244,-1450,-254,-731,-350,-114,-52,-2253,8066,-240,1244,-2720,-733,1409,-3888,-258,826,-942,352,466,-1125,122,923,-1502,328,1173,-1585,-1064,-2737,2013,-672,-786,516,-507],"d":0,"a":0.411,"n":[0,-528,-2019,4173,3511,-1827,10,1263,2794,796,1021,2639,1,0,0,0,0,0,20,298,-1564,-2370,-2560,-1465]},{"p":[24583,-47841,7552,0,0,0,0,0,0,-352,-522,274],"d":0,"a":0.002,"n":[0,464,1533,6980,4531,1277,1,101,-166,-245,1510,-98,1,229,-118,0,0,-175,1,-932,-3028,746,220,-2652]},{"p":[50383,-44341,7552,0,0,0,0,0,0,-352,-522,274],"d":0.662,"a":0.002,"n":[0,464,1533,6980,4531,1277,1,101,-166,-245,1510,-98,1,229,-118,0,0,-175,1,-932,-3028,746,220,-2652]},{"p":[18184,-28897,4779,-578,2948,679,-2594,9380,-112,2678,-7603,20,789,-2366,-1037,249,-434,-1597],"d":0.152,"a":0.083,"n":[0,-517,-1601,3366,2867,-1883]},{"p":[26460,-31975,2229,-1897,-1702,971,1569,986,-559,-49,-286,-2418,-81,105,-223,857,1772,223,-275,41,2666,-260,-329,1063,-504,-353,1052,69,-43,199,-88,150,1284,5,210,302,-1793,5333,-579,191,1264,-270,1674,-4954,-108,-327,434,418,-253,2276,-360,341,-330,81,69,-1687,-460,-208,1303,150,-303,528,-419,-2077,2343,241,724,-3253,273,104,-1959,151,-476,-1341,-740,231,-1114,-510,767,-990,-447,0,-1033,-793,1085,-127,-147,572,972,-734,291,133,-1408],"d":0,"a":0.284},{"p":[26938,-52572,7854,0,0,0,0,0,0,459,-700,89,-459,700,0,0,0,0,0,0,0],"d":0.434,"a":0.003,"n":[0,-969,2655,5652,4712,1921,1,608,-1168,1334,1571,-112,1,-933,-535,153,0,698,1,1710,-3640,-1698,-1517,-3924,1,789,1770,1561,1588,766,1,-374,-594,420,0,-417,1,-1463,-1159,-1933,-1588,-735]},{"p":[30606,-55692,6709,0,0,0,-2085,3709,-442,-11,2259,-140,-2170,3780,-188,2848,-6150,192,-568,2359,-299,284,-2079,-585,-1288,4475,718,2163,-5020,-251,-377,1200,167,711,-2841,-561],"d":0,"a":0.181,"n":[0,-90,-1641,6641,4025,-1626,1,649,590,-905,1342,544,10,247,2663,-2133,-2175,2189]},{"p":[38526,-34579,5941,-283,304,452,-776,605,70,-2894,2040,-253,-4308,3221,165,4504,-2796,-678,2682,-2096,-837],"d":0.331,"a":0.079,"n":[0,404,-979,5088,4753,-1180,6,-1000,2721,-1406,-1837,3081]},{"p":[28780,-59264,6735,-1929,3928,-445,84,2211,-141,-1956,3998,-200,1029,-915,-43,1163,-5002,-657,-903,4318,750,1864,-5157,-271,-284,1138,217,549,-2812,-559],"d":0,"a":0.182,"n":[0,-365,-2367,4790,3031,-1724,9,1240,3935,-1199,200,2786]},{"p":[16156,-32873,5639,2400,-1273,-33,596,359,273,-1469,1070,260,-367,971,-589,-490,12,101,-480,157,90,-696,1446,-376,-1322,903,-374,1428,-2584,543,34,285,66,80,965,1839,-454,297,1513,-5287,7135,-2667,5564,-8841,-982,463,-902,0,463,-902,982,5602,-8810,2684,-1740,7242,-3104,-3564,1896,-290,2498,-2774,-263,-2351,2692,-299,715,-919,375,-125,440,-81,1034,-626,304,-1602,1617,714,-354,309,-4,-21,164,-534,151,630,-375,-343,1170,-277,-2683,4881,-371,2033,-2809,2067,-2056,948,-1473,2049,-4267,-905,294,-882,0,294,-882,905,2110,-4239,1496,1092,2624,-2449,2098,-4064,302,-3569,4652,-83,-125,577,188,-659,1070,979,253,1580,-607,-981,440,-175,-576,855,-173,-1026,4307,-124,1099,-3800,-121,296,-1353,10,1032,46,998,403,-1493,72,909,-1049,67,198,-1187,-1223,-1159,832,-186,347,-1060,-893,-1445,1548,-513],"d":0,"a":0.513,"n":[0,-475,1699,3528,3383,1843,14,190,355,619,-201,-134,1,0,0,0,0,0,18,602,-461,-898,-510,-335,1,0,0,0,0,0]},{"p":[22768,-32449,5128,70,1307,619,-301,417,149,-2985,6539,164,2637,-2350,3010,-1684,-2267,-2147,1679,-2533,-2217,-1084,-1659,-3754,421,-416,-952,2494,1924,952,421,-416,3754,-1084,-1659,2217,1719,-2506,2147,2664,425,-1951,3836,-3435,-1121,-6643,5169,314,418,136,-247,-1217,842,236,50,388,387,-543,743,-1007,-502,-143,-209,374,628,116,-462,156,19,-1333,4627,426,-1096,4514,-512,2359,-8094,-585,1205,736,-1396],"d":0,"a":0.292,"n":[0,-559,-1881,3925,3077,-1860,6,1671,3088,-644,-253,2686,4,0,0,0,0,0]},{"p":[35140,-27161,7412,-1006,-177,-973,-2024,-207,-911,1048,-531,-1023,577,-1309,-160,531,406,3548,874,1818,0,-786,112,-948,-872,765,-383,-671,1627,-318,553,-109,-281,-555,1816,-249,-357,2379,-365,1667,-1105,-497,1401,-3963,-472,581,-97,-359,682,-350,-21,-465,-532,585,1664,-1020,298,-889,-292,287,-549,-158,504,366,-30,-232,416,-776,233,763,-1335,508,-402,-216,-192,-952,113,-470,-1432,340,-645,-362,1253,48,576,-24,143,771,-169,988,1626,221,-698],"d":0,"a":0.263,"n":[5,2867,-597,5856,4736,-205,1,-1346,-251,1573,1578,-304,24,-548,856,-2804,-2028,517]},{"p":[20319,-34567,5483,576,628,2,394,892,777,-607,595,96,-91,447,282,-795,-330,320,-512,-43,-668,-827,2232,-403,-384,3633,230,271,-3149,584,1121,-2472,-720,336,-670,-115,-2224,5521,316,1961,-4151,-217,-101,628,390,699,-2526,-432],"d":0,"a":0.17,"n":[0,-1264,12,5269,3290,-3151,15,1713,2050,-1047,265,4508]},{"p":[23037,-27648,8279,1677,-172,-3256,-472,-104,44,1841,-1561,-286,-396,424,232,-422,373,606,-741,806,-158,55,463,-122,-85,734,393,-688,231,68,-335,482,168,-566,-151,-28,-356,120,125,-1699,3267,-529,-274,-1442,-66,-517,-703,112,-4201,2241,-697,6315,-4637,-231,148,-444,-504,171,-158,-1282,155,-32,-71,-111,-318,-516,-1196,-1264,-404,-54,1039,4970],"d":0.32,"a":0.178},{"p":[40994,-38475,0,-777,792,105,-40,164,3263,186,-313,1096,275,-468,237,-1947,-14,-334,-854,393,-39,218,571,575,-2082,1791,570,1679,68,-2,1006,-585,366,292,414,1,-446,1622,508,1749,-558,-12,1570,-1569,-963,773,-910,-451,810,-678,265,184,-1420,-166,463,-1047,-160,17,-714,-122,1452,-1900,-70,873,-1392,461,-3579,3020,682,-1010,730,440,-495,-38,49,-272,101,218,-63,1040,778,-1412,-167,-2425,2498,-530,-4765,-233,644,-105],"d":0,"a":0.284,"n":[26,2401,-290,4838,3283,-120]},{"p":[41977,-32054,2398,-831,2606,1505,-9694,16083,1780,5801,-6100,107,2647,-6539,-415,122,3806,430,1873,-7746,-641],"d":0.434,"a":0.187},{"p":[37157,-31644,8922,-1614,-360,-3261,1592,356,-44,-1201,-132,-162,-1608,1752,-309,-409,1028,-314,987,-715,122,1238,-709,-212,-2296,1506,2651,-1391,7959,-1653,2799,-6722,309,1689,-3135,-136,147,-453,-570],"d":0,"a":0.122,"n":[0,-584,2627,5382,5353,1790,1,1035,-3776,-82,-824,-2987,11,209,2656,-2009,-1323,2355]},{"p":[17770,-31661,4759,1092,-120,973,229,662,759,-1321,-542,0,1261,2018,-1082,-656,1376,-237,44,-1743,2737],"d":0.272,"a":0.034,"n":[0,-787,755,4560,3808,2377,3,1567,-1585,963,1385,-3194]},{"p":[35531,-29591,5434,285,-1066,639,1037,-1203,-308,-953,416,98,-988,276,34,-449,621,109,-335,583,-120,-524,287,275,-861,1122,-57,-1635,1482,-30,2219,-850,-68,-1308,1768,-19,2244,-702,-294,1256,-113,-486,340,-784,-286,1186,2527,-299,998,-93,-115,-1234,-1057,483,-939,-1330,380,-783,497,1395,106,-1948,24,-2464,929,-890,-489,-873,-610,59,-849,-542,984,-736,-507,1375,295,-396,-781,-967,-1540],"d":0,"a":0.23,"n":[0,461,2046,4195,3260,1349]},{"p":[29622,-48432,5646,-159,333,632,-573,1124,141,-3799,7900,-498,2237,-4190,386,-98,3630,-691,914,-547,482,1475,-2940,-172,650,-2390,-359,772,-627,-270,400,-1064,86,830,-798,382,-186,-1060,-369,308,-935,-878,-849,-278,-839,-1102,1006,-764],"d":0,"a":0.203,"n":[0,239,-1709,3451,3387,-1432]},{"p":[14013,-33871,4209,3615,-147,568,-2429,36,550,7466,-936,34,-6124,972,-210,2593,-289,212,-2814,414,-244,-1228,83,-435],"d":0.353,"a":0.082,"n":[7,1210,1037,3188,2108,709]},{"p":[20575,-32200,6024,-1965,3354,168,-634,2988,-242,584,505,-507,1297,-2259,-427,841,-3303,25,419,-19,217,593,-107,301,-405,-948,757,-36,-163,115,2488,-1478,-1015,185,-1204,-728,-1533,960,-115,573,-700,395,1433,-627,2950,-546,-3296,-1167,1490,-3155,-1231,-9568,18904,1231,1490,-3155,1167,1394,-4812,-1459,2654,-521,2298,-102,639,-3269,-451,4397,-252,376,-2629,239,376,-1821,-279,-332,-873,-364,-479,-513,-387],"d":0,"a":0.333,"n":[0,112,-1950,3906,3615,-1513,21,1007,1479,1266,776,1115,5,474,598,-1977,-1724,478]},{"p":[15836,-34097,2747,724,1097,1541,-634,-90,292,-191,6742,712,86,1078,-568,255,-5514,-107,64,-1915,222,1062,1006,779,-297,-1656,2390,-117,-1060,-1282,1127,-1354,-541,-207,-428,-382,2996,-4756,386,-1450,1778,-573,-1268,2330,455,-1128,1243,-272,-600,947,-578],"d":0,"a":0.182,"n":[8,-357,2501,5053,3603,1712,8,1372,-3266,100,573,-2358]},{"p":[22267,-36717,6045,-516,1948,-419,-2577,6981,-343,999,-2235,12,1961,-5931,-406,-51,40,-7,-793,5017,353,1024,-3473,329,135,-1847,375,161,158,16,212,195,1899,258,-79,755,194,-865,-543,-180,-156,-1393,410,-503,-679,-1,0,-679,477,-1431,-490],"d":0,"a":0.131,"n":[0,-453,-1170,5533,4836,-1940]},{"p":[45247,-11930,5973,-3575,5135,219,2698,-4235,-271,-1531,1214,-495,809,-1311,371,135,-1055,-235,391,-612,-249,388,-334,-128,271,-772,9,330,-1406,162,460,-3831,551,-423,1594,2050,1470,2551,-625,-611,1222,-951,-246,356,-377,-566,1484,0,-1800,4255,1636,743,-2131,285,-2428,927,-2967,1314,-109,7,1263,-1218,-616,-2639,3377,476],"d":0.281,"a":0.218,"n":[15,32,-1129,5261,4803,-1542]},{"p":[55226,-32738,3931,-441,1103,649,-844,2477,432,-179,-585,580,468,-257,-296,-1315,2039,-5,1540,-3185,-2,-1940,2431,684],"d":0.649,"a":0.077,"n":[0,594,-678,3769,3145,-851]},{"p":[18870,-33152,5722,1500,3164,116,754,3576,401,-1496,-4029,-37,510,1456,-834,832,2281,-420,-943,-4098,31,510,1024,-218,-111,-835,-758,352,-555,-530],"d":0,"a":0.122},{"p":[38905,-35509,3190,-893,872,2193,-2795,2987,997,40,2,-115,-603,260,-717,374,143,676,-1700,1920,-510,411,-276,-64,2876,-3687,-377,1183,-1024,-826],"d":0.272,"a":0.149,"n":[0,-162,-587,2813,2552,-1840]},{"p":[20941,-35870,6141,-2646,6132,-339,1341,-1968,302,89,-1139,-358,-205,2176,396,767,-2199,490,555,-1373,-55,464,16,-695,423,-81,-5,741,-369,372,-220,-1201,-357,760,-538,-428,-1442,148,-614,2153,-820,3,1188,-1651,-87,-1946,1245,517,-1825,763,-1306,58,-207,-577,92,-57,-1246,-324,880,-1,498,-2202,-2153],"d":0,"a":0.168,"n":[0,-15,-1080,5230,4913,-1584,15,1511,1751,-1950,-2536,2005]},{"p":[36257,-35779,5402,72,1662,845,-309,211,252,-1322,2715,-1073,601,-1340,-157,-311,2946,19,410,-967,-341,-545,1477,353,-864,692,116,1011,-4068,-253,-2418,3407,132,870,-2987,-17,194,-1178,29,-704,-283,-50,730,-1163,-99,1013,-669,-157,-183,144,-705,-272,-363,-80,-1129,-1243,-1302],"d":0.318,"a":0.244,"n":[18,-1058,6,2117,1748,3136]},{"p":[14291,-34632,5322,2904,-392,136,4069,291,-812,-2826,530,-141,-1859,167,339,-1156,175,693,-657,-273,1228,-84,335,660,-456,-222,-167,-124,72,-936,-1790,1470,-722,-1230,130,-326,-1560,1100,375,-1743,2488,265,2335,-523,-346,3587,-3626,-385,708,-347,-120,511,-30,111,1072,93,563,613,-959,-443,3236,-636,-128,-3182,233,-500,1806,-861,427,-1765,475,-107,2639,-926,-778,-3842,901,-527],"d":0,"a":0.264},{"p":[34510,-21493,6249,946,-2430,19,-905,341,-1020,-338,-1063,-568,-765,510,-190,3,1466,-149,-850,450,42,-26,685,1069,285,827,-218,-200,498,168,-2553,3395,318,-628,2605,-320,2290,-2032,-363,1556,-1723,-137,1192,-880,294,1373,-937,-60,346,-1134,304,1113,-1398,446,-421,-822,-287,-1641,1329,374,3873,-3259,-338,-1073,575,581,-109,-166,881,-2175,173,-846],"d":0,"a":0.257},{"p":[32138,-16190,8543,913,1593,-3562,-913,-1593,0,461,1885,174,196,495,-660,251,-790,-122,1038,336,273,-15,-1260,81,393,-738,131,-360,-664,150,810,-1819,-972],"d":0.407,"a":0.07,"n":[1,1073,-683,5033,3984,-567]},{"p":[32815,-62199,5770,-5701,13581,312,3262,-6616,-645,589,-1598,140,-1081,4613,438,1201,-6571,-1476,1343,-1601,16,863,-429,-13,438,336,3968],"d":0,"a":0.158,"n":[4,364,1311,5728,4812,1300]},{"p":[15765,-10715,6006,2325,-4866,1543,1115,1462,-1869,-2837,2711,-72,569,-244,-885,-334,-45,57,234,-796,1006,669,31,178,4212,-2730,-302,-551,1951,65,-2565,1880,-421,-1439,1195,-617,-350,352,-60,-377,104,248,-299,539,560,-524,456,436,-1680,2489,-162,-82,-1205,-88,-21,-680,137,-1358,1029,252,-1773,722,230,1998,-2660,48,-340,-555,-274,-475,-644,-596,1748,-696,-770,1610,63,-447,-977,-469,-2363,1332,26,-64,411,-94,-1177,-190,396,-96,-695,-561,-42,-136,-277,3230,1923,-93,2315],"d":0.308,"a":0.29,"n":[31,-573,489,3351,2953,2436]},{"p":[34899,-29819,6588,-985,-1221,-294,-216,241,-61,-1011,-207,-171,662,1006,-45,-665,954,48,-793,1279,1025,-945,3176,-521,1135,348,-380,975,871,-704,1783,-4391,31,583,789,104,380,-1235,-59,205,-757,116,485,-426,140,1710,-309,680,-920,-691,-561,3051,-605,-225,-2933,-72,-1072,773,-467,-368,-1628,1136,-1132],"d":0,"a":0.207,"n":[0,-324,2207,4462,3953,1717]},{"p":[36718,-31168,8189,-1639,-602,-2559,-1171,-217,-171,1626,471,465,-1845,447,-148,-316,916,35,240,877,491,561,831,-55,-768,1533,68,626,479,-403,1237,-53,-527,1240,-795,-179,1032,-1657,-59,1048,-842,142,863,-1185,142,-254,-787,202,1088,-1374,-616,-3120,1683,-747,636,612,-2501,-460,-183,-147,-60,-370,-432,4482,655,4178,-4355,-3694,131,4495,-13939,1000,-629,5757,-358,1494,-3819,313,-4120,9726,-793,-1818,5152,-636,-226,756,636,-1818,5152,793,-4120,9726,-313,1494,-3819,358,3885,-8627,-222,-4406,13372,-875,4639,-11139,-118,690,-3796,-366,-111,-826,-490],"d":0,"a":0.598,"n":[17,641,-1434,3142,2562,-1151,10,-1179,626,1311,1458,-1007,9,1076,1493,-497,-478,3063]},{"p":[11241,-24364,4458,1282,1151,273,1203,435,-159,4395,-453,-104,-2351,-1623,302,-2186,-265,-133,-657,-342,-21,1,-440,255,274,-917,260,-1447,945,74,-486,-1673,141,-501,2147,-422,-922,-449,-178,44,618,203,-1220,707,207,-904,1500,542,-146,1592,-4,1174,-350,137,497,291,-127,-71,792,463,1448,-473,6,149,395,-373,227,555,-41,624,-1594,37,686,-809,-170,2389,480,-890,-946,-1897,-47,-439,-671,89,252,-699,180,1870,-2747,448,-2648,1847,-886],"d":0,"a":0.31},{"p":[44735,-53410,3470,2324,-2975,1000,-1432,955,403,-959,1698,-259,-442,-123,-1064,-314,-20,-3048,98,-93,93,270,-111,-595,910,1338,595,286,-160,-93,154,-268,3070,-244,-242,1069,-420,-211,200,-60,-854,-4,-610,-291,76,-541,244,164,-322,581,-533,-372,642,-31,1247,106,336,-199,-124,405,-1250,445,147,-526,792,329,-2156,3024,-186,2150,-1272,121,-1575,4129,525,3082,-4672,-529,-346,148,181,-1346,4116,-730,1977,-5337,-95,-1040,5056,1005,1440,-5187,-334,-158,2044,-146,-1120,3933,19,-35,10404,425,1233,-15112,-336,-300,-744,-611],"d":0,"a":0.335,"n":[18,958,785,4902,2910,686]},{"p":[12604,-30458,3735,1230,130,868,4495,279,1285,5241,-916,62,-6917,88,-418,-2151,351,-826],"d":0.485,"a":0.08,"n":[0,-1230,-359,2562,2241,-2858,5,2654,1104,653,583,3340]},{"p":[31085,-18401,8302,-1829,35,-3540,479,182,33,-1970,1819,-181,374,-700,134,776,-800,195,586,-459,-43,672,-66,316,-2038,-1080,-397,1631,-748,334,1469,-1431,436,2026,-1213,-190,726,847,27,-1418,2455,184,406,-442,-364,951,-83,134,1583,-250,346,-2070,1489,253,95,770,-253,-909,498,-157,-585,429,-215,-307,625,296,-627,1639,1545,-467,-1658,641,-623,-713,-1333,-638,1008,-123,878,-828,311,291,447,-142,-638,4485,-1438,-1056,2368,-230,1341,-4188,265,-1129,3160,-42,-24,-2778,419,455,-2509,562,507,-1322,569,50,-531,-50,-781,-299,-455,-1440,-978,-594,1282,-177,-505,196,-368,-424,-220,-1165,-1438,1918,2306,-394],"d":0,"a":0.402,"n":[41,-876,-602,2126,1677,-2540]},{"p":[32553,-61266,4234,-26,1789,1619,-969,1567,621,-1788,3445,-313,608,-953,89,-1742,3327,-489,774,-682,-488,1070,-2280,65,1318,-2923,495,326,1660,2213,-1001,-1955,-1046,1133,-2346,-1415,-1191,-381,-3440,347,-69,-657,240,-359,-1488,1802,320,1488,240,-359,657,347,-69,3440,-1191,-381,1415,1186,-2317,1068,2322,503,-2604,-2797,1601,-305,1137,-1229,-235,5013,-5193,291,-2944,3755,483,-2707,2610,495,299,530,563,-1126,519,-368,581,903,-199,-95,1034,60,-780,1577,113,-849,1290,325,-155,526,-202,598,-1698,-744,785,-1985,-449,400,-344,-75,-696,-1069,-384],"d":0,"a":0.411,"n":[0,-628,-960,4412,3387,-2150,11,1466,2605,-719,-36,3250,6,0,0,0,0,0,19,244,-1386,949,515,-865]},{"p":[26186,-46268,6535,0,0,0,-1658,-1818,203,1117,908,-765,541,910,0],"d":0,"a":0.012,"n":[0,1079,923,6108,3921,707,1,-62,-598,-705,1307,-398,2,-170,-1914,-1802,-1644,-1390,1,-850,108,2347,0,-492]},{"p":[19971,-28798,4722,-155,1224,773,-883,1799,219,-5645,12505,-276],"d":0.162,"a":0.071,"n":[0,-148,-1159,4698,3777,-1698,3,83,2541,788,573,3316]},{"p":[25340,-51492,8148,0,0,0,0,0,0,0,0,0],"d":0,"a":0.001,"n":[0,647,-1137,6689,6518,-1053,1,449,412,14,0,468,1,-2327,1250,48,0,3324]},{"p":[21242,-32990,4739,-582,2904,507,85,-157,-22,-441,710,393,-1609,5799,-71,2080,-7075,-462,-1272,2847,586,126,-755,-317,-379,195,-19,479,-772,351,-625,665,-135,-1093,532,-508,1146,-2884,287,-718,-903,453,-15,-1180,-412,531,-925,-838],"d":0.151,"a":0.206,"n":[0,-543,-1771,3705,2844,-1868]},{"p":[35458,-63491,5502,-653,1201,548,-2130,3874,251,-373,594,-173,2702,-5108,-427,-124,383,-1,-1291,3470,557,-3527,7640,-532,4088,-7982,245,664,145,1592,-1079,-727,-1158,-1006,3157,-361,365,1171,135,1956,-6025,-241,239,-98,-685,338,-3390,685,239,-98,241,1956,-6025,-135,365,1171,361,-1006,3157,1158,-1364,1138,-888,758,2522,2193,773,-321,-3585,557,-929,-25,2654,-2445,135,-1488,1587,292,-1364,1035,19,-452,722,249,-746,544,290,114,1542,-425,-1079,-885,-563,-337,429,-307,-944,1665,-192,-104,-1115,123,-1004,96,-458,1891,-1487,518,-597,290,-19,-952,1159,614,-926,245,-18,-364,-311,-894,2299,-1250,83,-233,259,2363,-5401,-5272,834,8057,5159,-2491,-5,162,-166,301,253,314,954,1577,251,-1085,-852,-440,4278,4507,96,-5052,-5833,-67,578,-55,-857],"d":0,"a":0.572,"n":[22,155,1099,4861,4225,1431,28,1006,-25,-1698,-1500,-684]},{"p":[29553,-55834,5654,-6335,12142,390,5188,-9299,-395,-739,873,273,-1616,4849,-153,1083,-624,331,422,-1568,-525,251,3225,322,1689,-7882,-228],"d":0,"a":0.189,"n":[0,564,-1172,5429,4523,-1122,8,-284,2462,45,12,2479]},{"p":[79653,-55834,5654,-6335,12142,390,5188,-9299,-395,-739,873,273,-1616,4849,-153,1083,-624,331,422,-1568,-525,251,3225,322,1689,-7882,-228],"d":1.178,"a":0.189,"n":[0,564,-1172,5429,4523,-1122,8,-284,2462,45,12,2479]},{"p":[58653,-55834,5654,-6335,12142,390,5188,-9299,-395,-739,873,273,-1616,4849,-153,1083,-624,331,422,-1568,-525,251,3225,322,1689,-7882,-228],"d":0.662,"a":0.189,"n":[0,564,-1172,5429,4523,-1122,8,-284,2462,45,12,2479]},{"p":[20939,-33557,5864,-412,2011,239,-489,1259,-426,-1210,2144,376,1096,-1813,-189,-440,-845,-1731,1161,-1963,-105,-50,1046,27,1017,-468,40,543,300,4678,-1216,-1671,0],"d":0,"a":0.081,"n":[0,-242,-1374,5723,4691,-1745,9,-194,3065,2155,2327,3568]},{"p":[18323,-16125,839,823,-1576,-819,271,2148,245,543,330,5784,-3262,1957,-589,3204,-4671,-610,-364,-752,932,2331,-2344,-266,-1074,2049,137,760,335,1050,-533,1997,616,-672,2131,-1308,-1269,859,-447,-1770,3638,509,644,-1015,1904,-1509,-778,-1446,1689,-3871,-683,376,-874,683,1733,-3835,1393,2109,1415,-3424,61,-2169,235,-794,2143,528,-680,2172,709,-1530,1230,-546,-470,-84,66,728,1463,291,-839,1533,161,-626,2421,-320,284,-3103,221,162,-1952,-541],"d":0.231,"a":0.309,"n":[0,-811,462,1867,839,2624,16,1435,1321,1911,1793,-1390,13,984,-566,255,551,-586]},{"p":[22944,-34389,5154,-165,709,553,-356,705,317,-2616,4564,-620,-945,4339,84,3476,-7548,22,1001,-165,196,388,-1341,2466,552,-1469,-2026,785,-968,-100,9918,-10683,2,-10053,10354,53,-128,710,291,-1211,902,-54,20,196,-789,138,392,-300,97,1307,-287,-892,7413,-307,228,-7466,-237,720,-635,94,-132,-746,218,79,-391,742,-298,-243,412,616,-314,-43,1070,-927,-839,-1012,348,-864,699,-597,-2032,-553,332,-2106],"d":0,"a":0.274,"n":[0,-235,-1672,3376,3092,-1711,7,-170,4139,1623,586,3445]},{"p":[33357,-34225,5710,-1472,-525,-58,565,152,212,470,288,431,-2132,653,-414,-415,1093,-22,1084,97,10,-400,1180,289,-987,3070,439,1048,373,-44,1885,-4887,-227,354,-515,-714,-280,2800,-194,482,-1620,191,1289,282,-452,494,-1012,53,-1018,-1118,119,622,-423,-326,1213,-1033,-335,-152,-896,41,226,-938,444,-795,218,351,490,-1975,17,-783,-255,387,-1219,70,77,-1097,977,-15,-226,2041,-41,-806,513,-219],"d":0,"a":0.277},{"p":[19818,-27077,6598,-793,1367,-454,-1939,5031,-250,-4329,15278,668,3221,-8210,-1217,3235,-11195,-425,524,-1506,-786],"d":0,"a":0.162,"n":[6,447,1716,3547,1860,1316]},{"p":[19818,-27077,6598,794,-1367,454,116,-2645,-1180,1505,-2718,-54,-3998,15503,3057,3094,-8632,-2411,4104,-1597,-554,-2636,1278,-496,312,506,140,-2098,118,325,60,772,-418,-336,-145,40,-370,-24,219,-425,344,63,-786,1170,418,-1952,1628,632,864,-2378,-316,-620,-311,-466,311,-140,208,-3092,889,-359,-171,-1001,-400,3869,-1394,-249,-565,-393,142,566,62,2098,-3637,13656,-984,7445,-20407,-223],"d":0.312,"a":0.319},{"p":[36190,-21601,8859,-1950,533,-3970,1950,-533,0,-2005,1389,78,91,700,-11,-1224,530,224,-1238,240,-354,1666,-1723,58,-148,-598,402,1677,-654,163,-433,-1014,-255,712,-283,159,568,148,252,834,-1534,37,716,110,-5,502,-98,-80,1950,-1855,55,821,579,177,-1842,1951,359,135,572,-142,-254,628,-237,1649,308,-422,-1947,811,-709,-1384,141,-612,10,362,-1737,-648,251,-434,89,-299,-26,308,398,1641,-1122,-281,1572,102,-206,426,-3211,6736,2533,3492,-3415,-2287,-25,-2883,-343,-6372,18710,-142,1822,-7037,237,4531,-10072,315,598,-1542,1697,1105,-1097,-2854,-336,-190,-82,212,-874,-247,2,465,-1111,126,-521,-895],"d":0,"a":0.437,"n":[2,-61,-1258,4963,4889,-1619,25,1219,691,-2384,-2807,1164,9,-1692,1775,3802,3901,2442]},{"p":[22843,-35410,6263,-2013,3830,-164,-1038,4069,-261,1740,-3220,267,1177,-181,1950,-2774,4106,-1452,2755,-8142,-223,-18,18,-993,171,-480,0,171,-480,993,-18,18,223,2810,-8110,1474,1064,5714,-2986,1337,-2897,398,-1733,2689,503,2673,-1116,-72,-3892,3399,-335,-1228,730,-436,-755,173,-432,86,78,-1101,432,467,-1269,-723,-285,-136,651,448,-1666,-476,-350,-545],"d":0,"a":0.252,"n":[0,375,-1090,5437,5010,-1240,7,266,2739,-1899,-1778,2440,1,0,0,0,0,0]},{"p":[37770,-29180,3041,255,-789,1484,83,-616,639,-139,-197,152,-618,353,-217,-424,232,42,-463,422,103,-737,179,319,-860,785,-104,-1411,1195,-92,1589,-3,271,-122,533,-257,2202,-1799,455,-1401,1269,500,-536,2475,-420,1648,-1803,-720,710,-336,-539,519,-507,-78,550,-79,-181,742,158,28,2871,1188,365,-670,-985,-366,-2741,-853,234,-161,467,431,-820,-505,597,-233,92,-88,-269,530,1063,-1037,-367,-261,-607,-235,-360,-1362,-47,-223,127,-785,-566,1731,-402,-637,246,-231,-896,418,-120,-761,197,-404,-1134],"d":0,"a":0.246,"n":[0,349,534,2796,2433,992]},{"p":[38227,-57080,6730,-1904,3694,382,1328,-2257,-460,-197,408,-15,6,11,309,-202,554,-470,538,-1795,-428,-526,1320,-87,743,-1195,303,-2805,7579,-645,730,-3737,239,-1684,3709,-480,3291,-6530,431,156,-40,-1108,-305,514,764,-561,2138,459,1060,-2670,-311,205,104,166,-205,-277,1099,499,-93,-23,256,22,2299,-961,517,-537,538,-1976,0],"d":0,"a":0.2,"n":[0,-637,-1963,4127,4038,-1884,20,2404,918,4555,-1292,1350,1,-2282,2687,-931,4147,2409,1,921,1524,-1368,-3015,-432]},{"p":[14351,-38277,3186,2292,192,642,7656,-354,1488,-2062,-1047,274,-2665,935,-453,-2493,-298,-323],"d":0.35,"a":0.094},{"p":[22581,-33335,6527,-1436,2206,409,-1394,3784,-238,375,3398,-337,2324,-6042,-1072,763,-779,-284,1054,-631,377,418,-1183,304,814,-866,328,-822,-858,-72,-100,-297,166,297,-862,-132,1724,-3165,-235,-1420,10,-199,-602,152,935,-1189,1348,-1007],"d":0,"a":0.208},{"p":[17859,-32386,6227,-1852,8348,-1037,1845,-5563,559,-298,-605,-419,465,1716,-147,278,-867,-29,202,-852,240,432,-316,509,-6,-1109,359,270,-408,411,288,-887,-596,226,-918,-706,3559,-4449,-31,-1845,483,-345,-2110,2707,394,72,383,-586,-868,694,190,518,-991,-277,-445,1006,-616],"d":0,"a":0.195},{"p":[18185,-34215,4915,-35,573,482,3,1859,334,216,735,-327,-315,3641,645,170,185,-460,908,-1970,621,-334,-4066,1540,744,-1056,-2518,-593,9,-80,1486,-1648,-718,-1130,351,45],"d":0,"a":0.11,"n":[0,-442,-1179,4976,3932,-1929,7,-493,3435,-92,718,3893]},{"p":[45884,-12777,5118,-2249,2593,23,272,-543,313,-638,-637,1204,1984,-1484,-459,-1038,-950,-507,1246,522,-407,-219,-1061,-269,334,-371,9,-235,-5321,201,10,2931,1358,1584,1664,-1309,269,-3327,657,-1320,5984,0,-1099,5088,-627,797,-4014,116,-728,1385,1163,-2021,701,-1594,-2871,5500,-511],"d":0.26,"a":0.202,"n":[13,-96,-1172,5317,4745,-1652]},{"p":[55742,-31319,4266,-806,1957,820,-621,1941,-93,413,-2103,325,-519,1498,-661,-735,358,186,-542,297,275],"d":0.612,"a":0.07},{"p":[17103,-35527,4446,347,685,870,484,1596,690,2676,9078,-901,-2798,-9132,675,1016,1439,523,2441,2859,-662,40,-2229,-363,-3100,-3721,-892,-593,-256,12],"d":0,"a":0.124,"n":[0,-926,-1186,3011,2668,-2234]},{"p":[36889,-32558,6130,-2914,2925,282,-7081,6081,-1379,6145,-5026,971,-3243,3567,-128,2588,-2785,-624],"d":0.274,"a":0.133},{"p":[15613,-34720,5294,1431,2115,336,-884,768,357,-1864,6217,201,429,-3820,-452,658,-1265,-66,537,-1863,328,141,-1471,606,768,8,-179,-559,-597,-166,-150,-145,-678,-52,-71,-232,640,-693,-195,1058,-1311,-340,1605,-2149,-227,-499,371,195,718,1138,3076,-2149,-776,-591,-1590,2730,-517,1908,-4288,-450,-2146,5102,0,-2146,5102,450,1908,-4288,517,-1533,2769,524,1590,378,-2555,-675,-1189,-104,-3587,6835,58,45,-800,821,1542,-2340,-13,1220,-2874,308,144,135,-177,1046,-1868,-705],"d":0,"a":0.384,"n":[0,-1165,-353,5081,4235,-2847,19,3164,-424,-792,-2345,2476,1,0,0,0,0,0,11,-1679,2127,1198,2449,1709]},{"p":[15738,-35794,5936,3015,-186,489,7975,460,-1139,-9126,509,198,-768,606,800,-1016,-844,685,-1251,2108,-594,-2827,2375,-885,-9005,8972,29,11341,-11290,564,1438,-1543,215,393,-278,1011,181,-139,-49,1870,547,-411,725,-1142,-576,6358,-1858,-901,-5393,712,-5,-1457,-78,-2278],"d":0,"a":0.249,"n":[0,-1117,-24,5203,4748,-3121]},{"p":[48084,-53106,8628,-1207,-1549,-3993,-110,-1716,134,16,1675,109,-1090,183,773,1356,1191,432,-780,318,122,-698,947,-123,281,570,-70,87,694,519,-372,716,10,315,371,-553,1855,-2683,-397,-1177,1561,202,-3642,10153,529,2600,-4815,372,829,-2647,-786,24,1965,-263,532,552,-138,1222,-139,-117,517,-4162,-139,196,-657,-963],"d":0,"a":0.294},{"p":[63985,-53585,3515,458,-2213,1149,-376,1258,968,778,-1260,144,-622,448,542,-1616,-242,-38,-585,1308,-197,-862,1231,72,596,837,505,-1578,2069,-360,857,60,-325,-337,348,1367,2065,-150,-1035,-931,1514,-413,1348,-3672,-434,-2126,6667,39,-46,-949,204,-426,7651,-155,2863,-12759,-325,-645,7096,60,857,-6531,380,243,-624,-355,885,395,-2117,-612,-1706,-881],"d":0.444,"a":0.317},{"p":[19157,-28127,8313,1631,401,-2522,-131,-268,78,162,-190,-429,3575,-571,-132,1592,-118,345,685,182,1476,-2172,-168,-640,-151,-442,-133],"d":0.911,"a":0.117,"n":[8,2018,847,4377,2860,397]},{"p":[48084,-53106,8628,-1207,-1549,-3993,-110,-1716,134,16,1675,109,-1090,183,773,1356,1191,432,-780,318,122,-711,969,-150,302,554,-62,-2283,3492,550,2113,-1478,-536,2006,-2704,-531,-1056,1089,316,-3719,10401,530,2597,-4809,372,231,-576,-957,792,-50,-146,673,846,-96,1054,-2728,-114,348,-2161,-130,222,-419,-963],"d":0,"a":0.294},{"p":[63985,-53585,3513,458,-2213,1151,-376,1258,968,778,-1260,144,-622,448,542,-1616,-242,-38,-585,1308,-197,-862,1231,72,596,837,505,-1578,2069,-360,857,60,-325,-337,348,1367,2065,-150,-1035,-931,1514,-413,1348,-3672,-434,-2145,6648,-10,-8,-911,253,-445,7632,-155,2863,-12759,-325,-645,7096,60,857,-6531,380,243,-624,-355,885,395,-2117,-612,-1706,-881],"d":0.444,"a":0.317},{"p":[19157,-28127,8313,1631,401,-2522,-131,-268,78,162,-190,-429,3575,-571,-132,1586,-119,344,616,157,1568,-2489,-19,-735,714,-661,-129],"d":0.911,"a":0.117,"n":[8,2086,686,4391,3813,318]},{"p":[71283,-44341,7552,-352,-522,274],"d":1.178,"a":0.002,"n":[0,698,1426,6950,6041,1116,1,-836,-3205,531,220,-2764]},{"p":[66284,-28897,4779,-578,2948,679,-2594,9380,-112,2678,-7603,20,860,-1907,-1346,-53,-1556,-1118],"d":1.33,"a":0.082,"n":[0,-646,-1526,3314,2867,-1971]},{"p":[43085,-53585,3513,458,-2213,1151,-376,1258,968,713,-1047,109,-468,360,490,-451,913,248,-884,-644,-198,-1002,433,-173,-874,1383,18,691,858,515,-617,1159,-244,-894,1306,-218,944,534,103,902,-305,-509,-243,553,151,834,-2036,-504,-1589,5549,119,1509,-3881,1018,511,-3250,-190,385,-142,-665,234,103,-92,-3311,14401,-62,3306,-14649,-253,-731,4556,-131,-42,4827,362,1612,-7990,-1651,-214,-496,-1565],"d":0,"a":0.317},{"p":[19986,-29953,8923,1272,255,-1655,3519,-558,-675,2402,-1268,-418],"d":0.467,"a":0.045},{"p":[45384,-28897,4779,-578,2948,679,-2389,8339,-116,2233,-5531,-51,1064,-3387,-962,214,-444,-1597],"d":0.814,"a":0.083,"n":[0,-517,-1601,3366,2867,-1883]},{"p":[43085,-53585,3515,458,-2213,1149,-376,1258,968,713,-1047,109,-468,360,490,-451,913,248,-884,-644,-198,-1002,433,-173,-874,1383,18,691,858,515,-617,1159,-244,-894,1306,-218,944,534,103,902,-305,-509,-243,553,151,834,-2036,-504,-1589,5549,119,1509,-3881,1018,511,-3250,-190,385,-142,-665,234,103,-92,-3311,14401,-62,3306,-14649,-253,-731,4556,-131,-42,4827,362,1612,-7990,-1651,-214,-496,-1565],"d":0,"a":0.317},{"p":[43085,-53585,3515,458,-2213,1149,-376,1258,968,713,-1047,109,-468,360,490,-451,913,248,-884,-644,-198,-1002,433,-173,-874,1383,18,691,858,515,-617,1159,-244,-894,1306,-218,944,534,103,902,-305,-509,-243,553,151,834,-2036,-504,-1623,5757,196,1287,-4102,807,1057,-3432,-56,95,53,-665,234,103,-92,-3311,14401,-62,3306,-14649,-253,-731,4556,-131,-42,4827,362,1612,-7990,-1651,-214,-496,-1565],"d":0,"a":0.317},{"p":[54722,-46442,5634,-255,520,715,-844,1637,103,-2728,5791,-451,1956,-3784,118,-1185,6168,-503,1578,-2082,482,1475,-2940,-172,650,-2390,-359,772,-627,-270,400,-1064,86,830,-798,382,-186,-1060,-369,308,-935,-878,-849,-278,-839,-1102,1006,-764],"d":0.467,"a":0.203,"n":[0,239,-1704,3441,3380,-1431]},{"p":[19319,-29388,8204,1354,374,-2215,1551,-568,3,3776,-1038,-209,1006,164,8,-2084,413,755,2832,-273,-1254,-204,404,71,-5924,574,-244,-1228,83,-435],"d":0.82,"a":0.149,"n":[9,1210,1037,3188,2108,709]},{"p":[59712,370,4696,63,-2145,-5,719,-1675,221,2165,-3737,79,-1014,3760,317,-138,521,-254,-21,1198,994,1240,200,943,-1178,974,1046,-875,840,-783,-26,117,-2177,60,-135,33,-544,-234,351,313,-222,-544,-454,303,65,2624,-2578,267,-2256,1832,-144,-30,-1207,-401,-757,360,-147,-682,-547,-708,-476,963,-127,176,580,112,-3292,-958,169,1848,1304,257,102,382,765,1784,208,503,-1709,1471,-118,542,1307,-293,826,675,-188,1020,-1840,-134,427,-147,-588,329,524,-233,1032,912,523,1599,2364,-237,-2338,-3754,-107,-423,101,357,309,752,-108,-513,730,327,-825,-504,120,-846,339,90,-24,-878,391,339,-987,164,364,-829,-278,-3683,2458,-187,1834,-1799,-69,851,-1074,-89,647,-661,-156,424,-259,-188,196,180,169],"d":0.801,"a":0.396},{"p":[59712,370,4696,63,-2145,-5,719,-1675,221,2165,-3737,79,-1014,3760,317,-138,521,-254,-21,1198,994,1240,200,943,-1178,974,1046,-875,840,-783,-26,117,-2177,60,-135,33,-544,-234,351,313,-222,-544,-454,303,65,2624,-2578,267,-2256,1832,-144,-30,-1207,-401,-757,360,-147,-682,-547,-708,-476,963,-127,176,580,112,-3292,-958,169,1848,1304,257,102,382,765,1784,208,503,-1709,1471,-118,542,1307,-293,826,675,-188,1020,-1840,-134,427,-147,-588,329,524,-233,1032,912,523,1599,2364,-237,-2338,-3754,-107,-423,101,357,309,752,-108,-513,730,327,-825,-504,120,-846,339,90,-24,-878,391,339,-987,164,364,-829,-278,-3683,2458,-187,1834,-1799,-69,851,-1074,-89,647,-661,-156,424,-259,-188,196,180,169],"d":0.874,"a":0.396},{"p":[59712,370,4696,63,-2145,-5,719,-1675,221,2165,-3737,79,-1014,3760,317,-138,521,-254,-21,1198,994,1240,200,943,-1178,974,1046,-875,840,-783,-26,117,-2177,60,-135,33,-544,-234,351,313,-222,-544,-454,303,65,2624,-2578,267,-2256,1832,-144,-30,-1207,-401,-757,360,-147,-682,-547,-708,-476,963,-127,176,580,112,-3292,-958,169,1848,1304,257,102,382,765,1784,208,503,-1709,1471,-118,542,1307,-293,826,675,-188,1020,-1840,-134,427,-147,-588,329,524,-233,1032,912,523,1599,2364,-237,-2338,-3754,-107,-423,101,357,309,752,-108,-513,730,327,-825,-504,120,-846,339,90,-24,-878,391,339,-987,164,364,-829,-278,-3683,2458,-187,1834,-1799,-69,851,-1074,-89,647,-661,-156,424,-259,-188,196,180,169],"d":0.817,"a":0.396},{"p":[59712,370,4696,63,-2145,-5,719,-1675,221,2165,-3737,79,-1014,3760,317,-138,521,-254,-21,1198,994,1240,200,943,-1178,974,1046,-875,840,-783,-26,117,-2177,60,-135,33,-544,-234,351,313,-222,-544,-454,303,65,2624,-2578,267,-2256,1832,-144,-30,-1207,-401,-757,360,-147,-682,-547,-708,-476,963,-127,176,580,112,-3292,-958,169,1848,1304,257,102,382,765,1784,208,503,-1709,1471,-118,542,1307,-293,826,675,-188,1020,-1840,-134,427,-147,-588,329,524,-233,1032,912,523,1599,2364,-237,-2338,-3754,-107,-423,101,357,309,752,-108,-513,730,327,-825,-504,120,-846,339,90,-24,-878,391,339,-987,164,364,-829,-278,-3683,2458,-187,1834,-1799,-69,851,-1074,-89,647,-661,-156,424,-259,-188,196,180,169],"d":0.988,"a":0.396},{"p":[63000,-27800,0,21,13,22,70,50,131,-64,-27,28,19,-20,73,-13,-4,10,1,1,42,-22,46,-116,-3,-7,-22,12,62,-145,-15,-92,-23],"d":1.347,"a":0.002,"n":[3,-19,55,117,109,1897,3,71,-80,151,136,-2351]},{"p":[63000,-27800,0,21,13,22,70,50,131,-64,-27,28,19,-20,73,-13,-4,10,1,1,42,-22,46,-116,-3,-7,-22,12,62,-145,-15,-92,-23],"d":1.42,"a":0.002,"n":[3,-19,55,117,109,1897,3,71,-80,151,136,-2351]},{"p":[63000,-27800,0,21,13,22,70,50,131,-64,-27,28,19,-20,73,-13,-4,10,1,1,42,-22,46,-116,-3,-7,-22,12,62,-145,-15,-92,-23],"d":1.363,"a":0.002,"n":[3,-19,55,117,109,1897,3,71,-80,151,136,-2351]},{"p":[63000,-27800,0,21,13,22,70,50,131,-64,-27,28,19,-20,73,-13,-4,10,1,1,42,-22,46,-116,-3,-7,-22,12,62,-145,-15,-92,-23],"d":1.534,"a":0.002,"n":[3,-19,55,117,109,1897,3,71,-80,151,136,-2351]},{"p":[18502,-27164,3652,628,1321,307,-88,-789,-27,78,195,615,423,-205,534,2085,-284,230,-123,-1066,-145,649,-1145,-127,-453,-502,81,-1014,76,99,-1122,383,36,-461,-735,-358,-332,-1077,-945,-539,2263,-59,-1101,-1688,184,-1158,311,156,884,1842,74,-1028,367,371,-22,477,617,1807,127,121,-176,-561,1167,825,32,7,120,-124,-919,153,-49,-279,1448,-2099,-228,-786,1785,-75,161,224,488,1367,-1534,134,1525,35,-263,-1301,1755,-5,-264,444,-275,338,415,-176],"d":0,"a":0.243,"n":[31,1306,1449,3902,2995,838]},{"p":[27105,-63354,5483,5467,-2575,-354,-1120,1470,-658,-2639,1324,127,-560,778,-169,-569,418,-76,-430,413,611,-685,228,227,-2146,3051,-476,-1138,2876,-197,3105,-6592,34,154,76,567,-1887,3441,114,-2163,6926,-465,3805,-9268,48,135,798,290,762,-2076,264,579,-172,291],"d":0,"a":0.213,"n":[17,1617,-758,3573,2547,-438]},{"p":[22600,-45500,0,1338,507,1013,-774,52,75,-217,86,2193,-52,-81,1053,1067,-351,641,189,163,43,2729,-107,-263,-1969,950,-24,-871,67,-480],"d":0.787,"a":0.051,"n":[4,-1374,-287,2807,1950,-2936,5,2280,1368,14,601,3809]}],{"0":{"w":450,"t":0.393,"s":[0]},"1":{"w":450,"t":0.31,"s":[1]},"2":{"w":450,"t":0.342,"s":[2]},"3":{"w":450,"t":0.376,"s":[3]},"4":{"w":450,"t":0.417,"s":[4]},"5":{"w":450,"t":0.316,"s":[5]},"6":{"w":450,"t":0.41,"s":[6]},"7":{"w":450,"t":0.632,"s":[7,8,9]},"8":{"w":450,"t":0.524,"s":[10]},"9":{"w":450,"t":0.354,"s":[11]},"A":{"w":502,"t":0.698,"s":[12,13]},"B":{"w":520,"t":0.827,"s":[14,15]},"C":{"w":472,"t":0.463,"s":[16]},"D":{"w":578,"t":0.822,"s":[17,18]},"E":{"w":529,"t":0.985,"s":[19,20,21,23]},"F":{"w":454,"t":0.721,"s":[24,25,26]},"G":{"w":487,"t":0.657,"s":[27,28]},"H":{"w":563,"t":0.883,"s":[29,30,31]},"I":{"w":400,"t":0.713,"s":[33,35,37]},"J":{"w":306,"t":0.523,"s":[39,40]},"K":{"w":498,"t":0.848,"s":[41,42,43]},"L":{"w":426,"t":0.324,"s":[44]},"M":{"w":720,"t":0.897,"s":[45]},"N":{"w":599,"t":0.695,"s":[46]},"O":{"w":496,"t":0.548,"s":[47]},"P":{"w":464,"t":0.632,"s":[48,49]},"Q":{"w":502,"t":0.807,"s":[50,51]},"R":{"w":537,"t":0.805,"s":[52,53]},"S":{"w":486,"t":0.514,"s":[54]},"T":{"w":458,"t":0.502,"s":[55,56]},"U":{"w":482,"t":0.506,"s":[57]},"V":{"w":490,"t":0.461,"s":[58]},"W":{"w":720,"t":0.916,"s":[59]},"X":{"w":524,"t":0.657,"s":[60,61]},"Y":{"w":504,"t":0.555,"s":[62,63]},"Z":{"w":522,"t":0.532,"s":[64]},"a":{"w":437,"t":0.346,"s":[65]},"b":{"w":435,"t":0.421,"s":[66]},"c":{"w":355,"t":0.255,"s":[67]},"d":{"w":393,"t":0.57,"s":[68,69]},"e":{"w":325,"t":0.295,"s":[70]},"f":{"w":291,"t":0.513,"s":[71,72]},"g":{"w":355,"t":0.587,"s":[74,75]},"h":{"w":464,"t":0.388,"s":[76]},"i":{"w":187,"t":0.236,"s":[77,82]},"j":{"w":204,"t":0.378,"s":[85,86]},"k":{"w":365,"t":0.675,"s":[87,88,89]},"l":{"w":169,"t":0.209,"s":[90]},"m":{"w":560,"t":0.431,"s":[92]},"n":{"w":450,"t":0.299,"s":[93]},"o":{"w":353,"t":0.277,"s":[95]},"p":{"w":378,"t":0.529,"s":[96,97]},"q":{"w":377,"t":0.377,"s":[98]},"r":{"w":360,"t":0.239,"s":[99]},"s":{"w":341,"t":0.267,"s":[100]},"t":{"w":331,"t":0.461,"s":[101,102]},"u":{"w":370,"t":0.32,"s":[104]},"v":{"w":331,"t":0.173,"s":[105]},"w":{"w":517,"t":0.474,"s":[106,107]},"x":{"w":343,"t":0.4,"s":[108,109]},"y":{"w":341,"t":0.488,"s":[110,111]},"z":{"w":315,"t":0.291,"s":[112]},".":{"w":198,"t":0.001,"s":[113]},",":{"w":198,"t":0.07,"s":[120]},";":{"w":198,"t":0.221,"s":[122,121]},":":{"w":198,"t":0.152,"s":[122,114]},"!":{"w":210,"t":0.328,"s":[123,115]},"?":{"w":374,"t":0.445,"s":[124,116]},"\'":{"w":117,"t":0.065,"s":[125]},"\\"":{"w":237,"t":0.28,"s":[126,127]},"-":{"w":326,"t":0.065,"s":[128]},"(":{"w":330,"t":0.33,"s":[130]},")":{"w":330,"t":0.299,"s":[131]},"/":{"w":330,"t":0.286,"s":[132]},"\\\\":{"w":330,"t":0.262,"s":[133]},"@":{"w":643,"t":0.89,"s":[134,135]},"#":{"w":559,"t":1.387,"s":[136,138,139,140]},"$":{"w":450,"t":0.79,"s":[141,142]},"%":{"w":600,"t":1.01,"s":[143,144,145]},"&":{"w":564,"t":0.76,"s":[146]},"*":{"w":363,"t":0.565,"s":[147,148,149]},"+":{"w":446,"t":0.362,"s":[150,151]},"=":{"w":446,"t":0.326,"s":[156,157]},"<":{"w":446,"t":0.214,"s":[158]},">":{"w":446,"t":0.211,"s":[159]},"~":{"w":446,"t":0.124,"s":[160]},"`":{"w":353,"t":0.032,"s":[161]},"^":{"w":446,"t":0.169,"s":[167]},"_":{"w":446,"t":0.11,"s":[152]},"|":{"w":330,"t":0.298,"s":[137]},"\xC0":{"w":502,"t":0.892,"s":[12,13,168]},"\xC1":{"w":502,"t":0.892,"s":[12,13,173]},"\xC2":{"w":502,"t":0.923,"s":[12,13,198]},"\xC3":{"w":502,"t":0.947,"s":[12,13,222]},"\xC4":{"w":502,"t":1.046,"s":[12,13,232,238]},"\xC5":{"w":502,"t":0.968,"s":[12,13,244]},"\xC6":{"w":784,"t":1.262,"s":[246,247,248,249]},"\xC7":{"w":482,"t":0.729,"s":[250]},"\xC8":{"w":548,"t":1.179,"s":[19,20,21,23,169]},"\xC9":{"w":548,"t":1.179,"s":[19,20,21,23,174]},"\xCA":{"w":548,"t":1.21,"s":[19,20,21,23,199]},"\xCB":{"w":548,"t":1.333,"s":[19,20,21,23,233,239]},"\xCC":{"w":400,"t":0.907,"s":[33,35,37,170]},"\xCD":{"w":400,"t":0.907,"s":[33,35,37,175]},"\xCE":{"w":400,"t":0.938,"s":[33,35,37,200]},"\xCF":{"w":400,"t":1.061,"s":[33,35,37,234,240]},"\xD0":{"w":578,"t":0.885,"s":[251,252]},"\xD1":{"w":566,"t":0.944,"s":[46,223]},"\xD2":{"w":496,"t":0.742,"s":[47,171]},"\xD3":{"w":496,"t":0.742,"s":[47,176]},"\xD4":{"w":496,"t":0.773,"s":[47,201]},"\xD5":{"w":496,"t":0.797,"s":[253,224]},"\xD6":{"w":496,"t":0.896,"s":[47,235,241]},"\xD8":{"w":496,"t":0.984,"s":[254,255]},"\xD9":{"w":482,"t":0.7,"s":[57,172]},"\xDA":{"w":482,"t":0.7,"s":[57,177]},"\xDB":{"w":482,"t":0.731,"s":[57,202]},"\xDC":{"w":482,"t":0.854,"s":[57,236,242]},"\xDD":{"w":504,"t":0.749,"s":[62,63,178]},"\xDE":{"w":472,"t":0.664,"s":[256,257]},"\xDF":{"w":398,"t":0.567,"s":[258]},"\xE0":{"w":437,"t":0.528,"s":[65,162]},"\xE1":{"w":437,"t":0.54,"s":[65,179]},"\xE2":{"w":437,"t":0.571,"s":[65,203]},"\xE3":{"w":437,"t":0.595,"s":[259,225]},"\xE4":{"w":437,"t":0.678,"s":[65,260,261]},"\xE5":{"w":437,"t":0.616,"s":[65,274]},"\xE6":{"w":574,"t":0.76,"s":[276,277]},"\xE7":{"w":355,"t":0.53,"s":[67,278]},"\xE8":{"w":325,"t":0.477,"s":[70,163]},"\xE9":{"w":325,"t":0.489,"s":[70,180]},"\xEA":{"w":325,"t":0.52,"s":[70,204]},"\xEB":{"w":325,"t":0.627,"s":[70,262,263]},"\xEC":{"w":187,"t":0.256,"s":[83,164]},"\xED":{"w":187,"t":0.268,"s":[83,181]},"\xEE":{"w":187,"t":0.299,"s":[83,205]},"\xEF":{"w":187,"t":0.406,"s":[83,264,265]},"\xF0":{"w":349,"t":0.594,"s":[282,283]},"\xF1":{"w":450,"t":0.548,"s":[93,226]},"\xF2":{"w":353,"t":0.459,"s":[95,165]},"\xF3":{"w":353,"t":0.471,"s":[95,182]},"\xF4":{"w":353,"t":0.502,"s":[95,206]},"\xF5":{"w":353,"t":0.526,"s":[284,227]},"\xF6":{"w":353,"t":0.609,"s":[95,266,267]},"\xF8":{"w":353,"t":0.603,"s":[285,286]},"\xF9":{"w":370,"t":0.502,"s":[104,166]},"\xFA":{"w":370,"t":0.514,"s":[104,183]},"\xFB":{"w":370,"t":0.545,"s":[104,207]},"\xFC":{"w":370,"t":0.652,"s":[104,268,269]},"\xFD":{"w":341,"t":0.682,"s":[110,111,184]},"\xFE":{"w":378,"t":0.598,"s":[287,288]},"\xFF":{"w":341,"t":0.82,"s":[110,111,270,271]},"\\u0100":{"w":502,"t":0.923,"s":[12,13,289]},"\\u0101":{"w":437,"t":0.556,"s":[65,294]},"\\u0102":{"w":502,"t":0.944,"s":[12,13,302]},"\\u0103":{"w":437,"t":0.592,"s":[65,303]},"\\u0104":{"w":502,"t":0.847,"s":[314,315]},"\\u0105":{"w":437,"t":0.612,"s":[65,316]},"\\u0106":{"w":482,"t":0.657,"s":[16,185]},"\\u0107":{"w":355,"t":0.449,"s":[67,186]},"\\u0108":{"w":482,"t":0.688,"s":[16,208]},"\\u0109":{"w":355,"t":0.48,"s":[67,209]},"\\u010a":{"w":482,"t":0.614,"s":[16,321]},"\\u010b":{"w":355,"t":0.406,"s":[67,322]},"\\u010c":{"w":482,"t":0.686,"s":[16,330]},"\\u010d":{"w":355,"t":0.478,"s":[67,338]},"\\u010e":{"w":578,"t":1.045,"s":[17,18,331]},"\\u010f":{"w":459,"t":0.766,"s":[68,69,344]},"\\u0110":{"w":578,"t":0.885,"s":[251,252]},"\\u0111":{"w":393,"t":0.78,"s":[349,129,350]},"\\u0112":{"w":548,"t":1.21,"s":[19,20,21,23,290]},"\\u0113":{"w":325,"t":0.505,"s":[70,295]},"\\u0114":{"w":548,"t":1.231,"s":[19,20,21,23,304]},"\\u0115":{"w":325,"t":0.541,"s":[70,305]},"\\u0116":{"w":548,"t":1.136,"s":[19,20,21,23,323]},"\\u0117":{"w":325,"t":0.446,"s":[70,324]},"\\u0118":{"w":548,"t":0.952,"s":[351,22,317]},"\\u0119":{"w":325,"t":0.561,"s":[70,318]},"\\u011a":{"w":548,"t":1.208,"s":[19,20,21,23,332]},"\\u011b":{"w":325,"t":0.518,"s":[70,339]},"\\u011c":{"w":498,"t":0.882,"s":[27,28,210]},"\\u011d":{"w":355,"t":0.812,"s":[74,75,211]},"\\u011e":{"w":498,"t":0.903,"s":[27,28,306]},"\\u011f":{"w":355,"t":0.833,"s":[74,75,307]},"\\u0120":{"w":498,"t":0.808,"s":[27,28,325]},"\\u0121":{"w":355,"t":0.738,"s":[74,75,326]},"\\u0122":{"w":498,"t":0.851,"s":[27,28,352]},"\\u0123":{"w":355,"t":0.775,"s":[74,75,361]},"\\u0124":{"w":564,"t":1.108,"s":[29,30,31,212]},"\\u0125":{"w":464,"t":0.613,"s":[76,213]},"\\u0126":{"w":564,"t":1.216,"s":[29,30,362,32]},"\\u0127":{"w":464,"t":0.598,"s":[76,296]},"\\u0128":{"w":400,"t":0.962,"s":[33,35,37,228]},"\\u0129":{"w":187,"t":0.323,"s":[83,229]},"\\u012a":{"w":400,"t":0.938,"s":[33,35,37,291]},"\\u012b":{"w":187,"t":0.284,"s":[83,297]},"\\u012c":{"w":400,"t":0.959,"s":[33,35,37,308]},"\\u012d":{"w":187,"t":0.32,"s":[83,309]},"\\u012e":{"w":400,"t":0.682,"s":[363]},"\\u012f":{"w":187,"t":0.509,"s":[364,365,78]},"\\u0130":{"w":400,"t":0.864,"s":[33,35,37,327]},"\\u0131":{"w":187,"t":0.074,"s":[83]},"\\u0132":{"w":746,"t":1.235,"s":[366,36,34,38]},"\\u0133":{"w":391,"t":0.764,"s":[367,84,368,79]},"\\u0134":{"w":306,"t":0.748,"s":[39,40,214]},"\\u0135":{"w":204,"t":0.599,"s":[369,370,215]},"\\u0136":{"w":494,"t":1.042,"s":[41,42,43,353]},"\\u0137":{"w":365,"t":0.869,"s":[87,88,89,354]},"\\u0138":{"w":365,"t":0.576,"s":[371,372,373]},"\\u0139":{"w":426,"t":0.518,"s":[44,187]},"\\u013a":{"w":169,"t":0.403,"s":[90,188]},"\\u013b":{"w":426,"t":0.518,"s":[44,355]},"\\u013c":{"w":169,"t":0.403,"s":[90,356]},"\\u013d":{"w":426,"t":0.52,"s":[44,345]},"\\u013e":{"w":302,"t":0.405,"s":[90,346]},"\\u013f":{"w":426,"t":0.486,"s":[44,375]},"\\u0140":{"w":251,"t":0.371,"s":[90,376]},"\\u0141":{"w":426,"t":0.589,"s":[44,378]},"\\u0142":{"w":225,"t":0.467,"s":[91,379]},"\\u0143":{"w":566,"t":0.889,"s":[46,189]},"\\u0144":{"w":450,"t":0.493,"s":[93,190]},"\\u0145":{"w":566,"t":0.889,"s":[46,357]},"\\u0146":{"w":450,"t":0.493,"s":[93,358]},"\\u0147":{"w":566,"t":0.918,"s":[46,333]},"\\u0148":{"w":450,"t":0.522,"s":[93,340]},"\\u0149":{"w":450,"t":0.495,"s":[347,94]},"\\u014a":{"w":566,"t":0.851,"s":[380,381]},"\\u014b":{"w":450,"t":0.382,"s":[382]},"\\u014c":{"w":496,"t":0.773,"s":[47,292]},"\\u014d":{"w":353,"t":0.487,"s":[95,298]},"\\u014e":{"w":496,"t":0.794,"s":[47,310]},"\\u014f":{"w":353,"t":0.523,"s":[95,311]},"\\u0150":{"w":496,"t":0.919,"s":[47,383,385]},"\\u0151":{"w":353,"t":0.648,"s":[95,387,389]},"\\u0152":{"w":784,"t":1.179,"s":[391,392,393]},"\\u0153":{"w":541,"t":0.721,"s":[394,395]},"\\u0154":{"w":498,"t":0.999,"s":[52,53,191]},"\\u0155":{"w":360,"t":0.433,"s":[99,192]},"\\u0156":{"w":498,"t":0.999,"s":[52,53,359]},"\\u0157":{"w":360,"t":0.433,"s":[99,360]},"\\u0158":{"w":498,"t":1.028,"s":[52,53,334]},"\\u0159":{"w":360,"t":0.462,"s":[99,341]},"\\u015a":{"w":486,"t":0.708,"s":[54,193]},"\\u015b":{"w":341,"t":0.461,"s":[100,194]},"\\u015c":{"w":486,"t":0.739,"s":[54,216]},"\\u015d":{"w":341,"t":0.492,"s":[100,217]},"\\u015e":{"w":486,"t":0.789,"s":[396,279]},"\\u015f":{"w":341,"t":0.542,"s":[100,280]},"\\u0160":{"w":486,"t":0.737,"s":[54,335]},"\\u0161":{"w":341,"t":0.49,"s":[100,342]},"\\u0162":{"w":458,"t":0.636,"s":[397,398]},"\\u0163":{"w":331,"t":0.629,"s":[399,103]},"\\u0164":{"w":458,"t":0.725,"s":[55,56,336]},"\\u0165":{"w":350,"t":0.657,"s":[101,102,348]},"\\u0166":{"w":458,"t":0.725,"s":[55,56,400]},"\\u0167":{"w":331,"t":0.671,"s":[101,102,299]},"\\u0168":{"w":482,"t":0.755,"s":[57,230]},"\\u0169":{"w":370,"t":0.569,"s":[104,231]},"\\u016a":{"w":482,"t":0.731,"s":[57,293]},"\\u016b":{"w":370,"t":0.53,"s":[104,300]},"\\u016c":{"w":482,"t":0.752,"s":[57,312]},"\\u016d":{"w":370,"t":0.566,"s":[104,313]},"\\u016e":{"w":482,"t":0.776,"s":[57,245]},"\\u016f":{"w":370,"t":0.59,"s":[104,275]},"\\u0170":{"w":482,"t":0.877,"s":[57,384,386]},"\\u0171":{"w":370,"t":0.691,"s":[104,388,390]},"\\u0172":{"w":482,"t":0.772,"s":[57,319]},"\\u0173":{"w":370,"t":0.673,"s":[401,402,320]},"\\u0174":{"w":720,"t":1.141,"s":[59,218]},"\\u0175":{"w":517,"t":0.699,"s":[106,107,219]},"\\u0176":{"w":504,"t":0.78,"s":[62,63,220]},"\\u0177":{"w":341,"t":0.713,"s":[110,111,221]},"\\u0178":{"w":504,"t":0.903,"s":[62,63,237,243]},"\\u0179":{"w":522,"t":0.726,"s":[64,195]},"\\u017a":{"w":315,"t":0.485,"s":[112,196]},"\\u017b":{"w":522,"t":0.683,"s":[64,328]},"\\u017c":{"w":315,"t":0.442,"s":[112,329]},"\\u017d":{"w":522,"t":0.755,"s":[64,337]},"\\u017e":{"w":315,"t":0.514,"s":[112,343]},"\xA1":{"w":210,"t":0.328,"s":[403,404]},"\xA2":{"w":450,"t":0.609,"s":[406,407]},"\xA3":{"w":450,"t":0.719,"s":[408,409]},"\xA4":{"w":450,"t":0.896,"s":[410,411,412,413]},"\xA5":{"w":450,"t":1.059,"s":[414,415,416,417]},"\xA6":{"w":330,"t":0.389,"s":[418,419]},"\xA7":{"w":385,"t":0.564,"s":[420,421]},"\xA8":{"w":353,"t":0.182,"s":[272,273]},"\xA9":{"w":496,"t":0.698,"s":[422,423]},"\xAA":{"w":350,"t":0.29,"s":[424]},"\xAB":{"w":646,"t":0.572,"s":[425,426]},"\xAC":{"w":465,"t":0.145,"s":[427]},"\xAE":{"w":496,"t":0.9,"s":[428,429,430]},"\xAF":{"w":353,"t":0.06,"s":[301]},"\xB0":{"w":283,"t":0.231,"s":[431]},"\xB1":{"w":446,"t":0.599,"s":[432,153,154]},"\xB2":{"w":320,"t":0.255,"s":[433]},"\xB3":{"w":320,"t":0.3,"s":[435]},"\xB4":{"w":353,"t":0.044,"s":[197]},"\xB5":{"w":370,"t":0.652,"s":[439,440,441]},"\xB6":{"w":424,"t":0.673,"s":[442,443]},"\xB7":{"w":187,"t":0.012,"s":[377]},"\xB8":{"w":353,"t":0.125,"s":[281]},"\xB9":{"w":320,"t":0.227,"s":[444]},"\xBA":{"w":283,"t":0.236,"s":[445]},"\xBB":{"w":708,"t":0.574,"s":[446,447]},"\xBC":{"w":800,"t":1.207,"s":[448,449,458,460]},"\xBD":{"w":800,"t":1.055,"s":[448,450,462]},"\xBE":{"w":800,"t":1.28,"s":[436,451,459,461]},"\xBF":{"w":374,"t":0.445,"s":[463,405]},"\xD7":{"w":446,"t":0.396,"s":[464,465]},"\xF7":{"w":446,"t":0.434,"s":[155,80,81]},"\\u2010":{"w":326,"t":0.065,"s":[128]},"\\u2013":{"w":446,"t":0.11,"s":[155]},"\\u2014":{"w":566,"t":0.15,"s":[466]},"\\u2018":{"w":117,"t":0.062,"s":[467]},"\\u2019":{"w":117,"t":0.062,"s":[470]},"\\u201a":{"w":117,"t":0.062,"s":[473]},"\\u201c":{"w":267,"t":0.274,"s":[468,469]},"\\u201d":{"w":267,"t":0.274,"s":[471,472]},"\\u201e":{"w":267,"t":0.274,"s":[474,475]},"\\u2020":{"w":465,"t":0.482,"s":[476,477]},"\\u2021":{"w":465,"t":0.758,"s":[476,478,479]},"\\u2022":{"w":187,"t":0.005,"s":[480]},"\\u2026":{"w":594,"t":0.303,"s":[117,118,119]},"\\u2030":{"w":880,"t":1.378,"s":[481,144,482,483]},"\\u2032":{"w":109,"t":0.073,"s":[484]},"\\u2033":{"w":259,"t":0.296,"s":[484,485]},"\\u2039":{"w":446,"t":0.211,"s":[425]},"\\u203a":{"w":446,"t":0.212,"s":[446]},"\\u2044":{"w":193,"t":0.298,"s":[486]},"\\u20ac":{"w":450,"t":0.941,"s":[487,488,489]},"\\u2122":{"w":660,"t":0.986,"s":[490,491,492]}},{"1":{"w":502,"t":0.698,"s":[12,13]},"2":{"w":502,"t":0.892,"s":[12,13,173]},"3":{"w":502,"t":0.944,"s":[12,13,302]},"4":{"w":502,"t":0.923,"s":[12,13,198]},"5":{"w":502,"t":1.046,"s":[12,13,232,238]},"6":{"w":502,"t":0.892,"s":[12,13,168]},"7":{"w":502,"t":0.923,"s":[12,13,289]},"8":{"w":502,"t":0.847,"s":[314,315]},"9":{"w":502,"t":0.968,"s":[12,13,244]},"10":{"w":502,"t":0.947,"s":[12,13,222]},"11":{"w":784,"t":1.262,"s":[246,247,248,249]},"12":{"w":520,"t":0.827,"s":[14,15]},"13":{"w":472,"t":0.463,"s":[16]},"14":{"w":482,"t":0.657,"s":[16,185]},"15":{"w":482,"t":0.686,"s":[16,330]},"16":{"w":482,"t":0.729,"s":[250]},"17":{"w":482,"t":0.688,"s":[16,208]},"18":{"w":482,"t":0.614,"s":[16,321]},"19":{"w":578,"t":0.822,"s":[17,18]},"20":{"w":578,"t":0.885,"s":[251,252]},"21":{"w":578,"t":1.045,"s":[17,18,331]},"22":{"w":578,"t":0.885,"s":[251,252]},"23":{"w":529,"t":0.985,"s":[19,20,21,23]},"24":{"w":548,"t":1.179,"s":[19,20,21,23,174]},"25":{"w":548,"t":1.231,"s":[19,20,21,23,304]},"26":{"w":548,"t":1.208,"s":[19,20,21,23,332]},"27":{"w":548,"t":1.21,"s":[19,20,21,23,199]},"28":{"w":548,"t":1.333,"s":[19,20,21,23,233,239]},"29":{"w":548,"t":1.136,"s":[19,20,21,23,323]},"30":{"w":548,"t":1.179,"s":[19,20,21,23,169]},"31":{"w":548,"t":1.21,"s":[19,20,21,23,290]},"32":{"w":548,"t":0.952,"s":[351,22,317]},"33":{"w":454,"t":0.721,"s":[24,25,26]},"34":{"w":487,"t":0.657,"s":[27,28]},"35":{"w":498,"t":0.903,"s":[27,28,306]},"36":{"w":498,"t":0.882,"s":[27,28,210]},"37":{"w":498,"t":0.851,"s":[27,28,352]},"38":{"w":498,"t":0.808,"s":[27,28,325]},"39":{"w":563,"t":0.883,"s":[29,30,31]},"40":{"w":564,"t":1.216,"s":[29,30,362,32]},"41":{"w":564,"t":1.108,"s":[29,30,31,212]},"42":{"w":400,"t":0.713,"s":[33,35,37]},"43":{"w":746,"t":1.235,"s":[366,36,34,38]},"44":{"w":400,"t":0.907,"s":[33,35,37,175]},"45":{"w":400,"t":0.959,"s":[33,35,37,308]},"46":{"w":400,"t":0.938,"s":[33,35,37,200]},"47":{"w":400,"t":1.061,"s":[33,35,37,234,240]},"48":{"w":400,"t":0.864,"s":[33,35,37,327]},"49":{"w":400,"t":0.907,"s":[33,35,37,170]},"50":{"w":400,"t":0.938,"s":[33,35,37,291]},"51":{"w":400,"t":0.682,"s":[363]},"52":{"w":400,"t":0.962,"s":[33,35,37,228]},"53":{"w":306,"t":0.523,"s":[39,40]},"54":{"w":306,"t":0.748,"s":[39,40,214]},"55":{"w":498,"t":0.848,"s":[41,42,43]},"56":{"w":494,"t":1.042,"s":[41,42,43,353]},"57":{"w":426,"t":0.324,"s":[44]},"58":{"w":426,"t":0.518,"s":[44,187]},"59":{"w":426,"t":0.52,"s":[44,345]},"60":{"w":426,"t":0.518,"s":[44,355]},"61":{"w":426,"t":0.486,"s":[44,375]},"62":{"w":426,"t":0.589,"s":[44,378]},"63":{"w":720,"t":0.897,"s":[45]},"64":{"w":599,"t":0.695,"s":[46]},"65":{"w":566,"t":0.889,"s":[46,189]},"66":{"w":566,"t":0.918,"s":[46,333]},"67":{"w":566,"t":0.889,"s":[46,357]},"68":{"w":566,"t":0.851,"s":[380,381]},"69":{"w":566,"t":0.944,"s":[46,223]},"70":{"w":496,"t":0.548,"s":[47]},"71":{"w":496,"t":0.742,"s":[47,176]},"72":{"w":496,"t":0.794,"s":[47,310]},"73":{"w":496,"t":0.773,"s":[47,201]},"74":{"w":496,"t":0.896,"s":[47,235,241]},"75":{"w":496,"t":0.742,"s":[47,171]},"76":{"w":496,"t":0.919,"s":[47,383,385]},"77":{"w":496,"t":0.773,"s":[47,292]},"78":{"w":496,"t":0.984,"s":[254,255]},"79":{"w":496,"t":0.797,"s":[253,224]},"80":{"w":784,"t":1.179,"s":[391,392,393]},"81":{"w":464,"t":0.632,"s":[48,49]},"82":{"w":472,"t":0.664,"s":[256,257]},"83":{"w":502,"t":0.807,"s":[50,51]},"84":{"w":537,"t":0.805,"s":[52,53]},"85":{"w":498,"t":0.999,"s":[52,53,191]},"86":{"w":498,"t":1.028,"s":[52,53,334]},"87":{"w":498,"t":0.999,"s":[52,53,359]},"88":{"w":486,"t":0.514,"s":[54]},"89":{"w":486,"t":0.708,"s":[54,193]},"90":{"w":486,"t":0.737,"s":[54,335]},"91":{"w":486,"t":0.739,"s":[54,216]},"92":{"w":458,"t":0.502,"s":[55,56]},"93":{"w":458,"t":0.725,"s":[55,56,400]},"94":{"w":458,"t":0.725,"s":[55,56,336]},"95":{"w":482,"t":0.506,"s":[57]},"96":{"w":482,"t":0.7,"s":[57,177]},"97":{"w":482,"t":0.752,"s":[57,312]},"98":{"w":482,"t":0.731,"s":[57,202]},"99":{"w":482,"t":0.854,"s":[57,236,242]},"100":{"w":482,"t":0.7,"s":[57,172]},"101":{"w":482,"t":0.877,"s":[57,384,386]},"102":{"w":482,"t":0.731,"s":[57,293]},"103":{"w":482,"t":0.772,"s":[57,319]},"104":{"w":482,"t":0.776,"s":[57,245]},"105":{"w":482,"t":0.755,"s":[57,230]},"106":{"w":490,"t":0.461,"s":[58]},"107":{"w":720,"t":0.916,"s":[59]},"108":{"w":720,"t":1.141,"s":[59,218]},"109":{"w":524,"t":0.657,"s":[60,61]},"110":{"w":504,"t":0.555,"s":[62,63]},"111":{"w":504,"t":0.749,"s":[62,63,178]},"112":{"w":504,"t":0.78,"s":[62,63,220]},"113":{"w":504,"t":0.903,"s":[62,63,237,243]},"114":{"w":522,"t":0.532,"s":[64]},"115":{"w":522,"t":0.726,"s":[64,195]},"116":{"w":522,"t":0.755,"s":[64,337]},"117":{"w":522,"t":0.683,"s":[64,328]},"118":{"w":486,"t":0.789,"s":[396,279]},"119":{"w":458,"t":0.636,"s":[397,398]},"120":{"w":502,"t":0.676,"s":[493,494]},"121":{"w":512,"t":0.66,"s":[495]},"122":{"w":482,"t":0.478,"s":[496]},"123":{"w":578,"t":0.724,"s":[497,498]},"124":{"w":548,"t":0.976,"s":[499,500,501,502]},"125":{"w":466,"t":0.759,"s":[503,504,505]},"126":{"w":498,"t":0.657,"s":[506,507]},"127":{"w":564,"t":0.886,"s":[508,509,510]},"128":{"w":400,"t":0.728,"s":[511,512,513]},"129":{"w":306,"t":0.408,"s":[514]},"130":{"w":494,"t":0.823,"s":[515,516,517]},"131":{"w":426,"t":0.47,"s":[518,519]},"132":{"w":720,"t":0.834,"s":[520]},"133":{"w":566,"t":0.642,"s":[521]},"134":{"w":496,"t":0.505,"s":[522]},"135":{"w":472,"t":0.434,"s":[523]},"136":{"w":490,"t":0.762,"s":[524,525]},"137":{"w":498,"t":0.724,"s":[526,527]},"138":{"w":486,"t":0.438,"s":[528]},"139":{"w":458,"t":0.531,"s":[529,530]},"140":{"w":482,"t":0.476,"s":[531]},"141":{"w":490,"t":0.447,"s":[532]},"142":{"w":720,"t":0.883,"s":[533,534]},"143":{"w":524,"t":0.625,"s":[535,536]},"144":{"w":504,"t":0.511,"s":[537,538]},"145":{"w":522,"t":0.562,"s":[539]},"146":{"w":502,"t":0.719,"s":[540,541]},"147":{"w":512,"t":0.824,"s":[542,543]},"148":{"w":482,"t":0.451,"s":[544]},"149":{"w":578,"t":0.81,"s":[545,546]},"150":{"w":548,"t":0.968,"s":[547,548,549,550]},"151":{"w":466,"t":0.519,"s":[551,552]},"152":{"w":498,"t":0.76,"s":[553,554]},"153":{"w":564,"t":0.897,"s":[555,556,557]},"154":{"w":400,"t":0.724,"s":[558,559,560]},"155":{"w":306,"t":0.555,"s":[561,562]},"156":{"w":494,"t":0.615,"s":[563,564]},"157":{"w":426,"t":0.457,"s":[565,566]},"158":{"w":720,"t":0.837,"s":[567]},"159":{"w":566,"t":0.59,"s":[568]},"160":{"w":496,"t":0.53,"s":[569]},"161":{"w":472,"t":0.495,"s":[570]},"162":{"w":539,"t":0.855,"s":[571,572]},"163":{"w":498,"t":0.592,"s":[573]},"164":{"w":486,"t":0.422,"s":[574]},"165":{"w":458,"t":0.513,"s":[575,576]},"166":{"w":482,"t":0.486,"s":[577]},"167":{"w":490,"t":0.418,"s":[578]},"168":{"w":720,"t":0.737,"s":[579]},"169":{"w":524,"t":0.666,"s":[580,581]},"170":{"w":504,"t":0.496,"s":[582,583]},"171":{"w":522,"t":0.571,"s":[584]},"172":{"w":437,"t":0.346,"s":[65]},"173":{"w":437,"t":0.54,"s":[65,179]},"174":{"w":437,"t":0.592,"s":[65,303]},"175":{"w":437,"t":0.571,"s":[65,203]},"176":{"w":437,"t":0.678,"s":[65,260,261]},"177":{"w":437,"t":0.528,"s":[65,162]},"178":{"w":437,"t":0.556,"s":[65,294]},"179":{"w":437,"t":0.612,"s":[65,316]},"180":{"w":437,"t":0.616,"s":[65,274]},"181":{"w":437,"t":0.595,"s":[259,225]},"182":{"w":574,"t":0.76,"s":[276,277]},"183":{"w":435,"t":0.421,"s":[66]},"184":{"w":355,"t":0.255,"s":[67]},"185":{"w":355,"t":0.449,"s":[67,186]},"186":{"w":355,"t":0.478,"s":[67,338]},"187":{"w":355,"t":0.53,"s":[67,278]},"188":{"w":355,"t":0.48,"s":[67,209]},"189":{"w":355,"t":0.406,"s":[67,322]},"190":{"w":393,"t":0.57,"s":[68,69]},"191":{"w":349,"t":0.594,"s":[282,283]},"192":{"w":459,"t":0.766,"s":[68,69,344]},"193":{"w":393,"t":0.78,"s":[349,129,350]},"194":{"w":325,"t":0.295,"s":[70]},"195":{"w":325,"t":0.489,"s":[70,180]},"196":{"w":325,"t":0.541,"s":[70,305]},"197":{"w":325,"t":0.518,"s":[70,339]},"198":{"w":325,"t":0.52,"s":[70,204]},"199":{"w":325,"t":0.627,"s":[70,262,263]},"200":{"w":325,"t":0.446,"s":[70,324]},"201":{"w":325,"t":0.477,"s":[70,163]},"202":{"w":325,"t":0.505,"s":[70,295]},"203":{"w":325,"t":0.561,"s":[70,318]},"204":{"w":291,"t":0.513,"s":[71,72]},"205":{"w":355,"t":0.587,"s":[74,75]},"206":{"w":355,"t":0.833,"s":[74,75,307]},"207":{"w":355,"t":0.812,"s":[74,75,211]},"208":{"w":355,"t":0.775,"s":[74,75,361]},"209":{"w":355,"t":0.738,"s":[74,75,326]},"210":{"w":464,"t":0.388,"s":[76]},"211":{"w":464,"t":0.598,"s":[76,296]},"212":{"w":464,"t":0.613,"s":[76,213]},"213":{"w":187,"t":0.236,"s":[77,82]},"214":{"w":187,"t":0.074,"s":[83]},"215":{"w":187,"t":0.268,"s":[83,181]},"216":{"w":187,"t":0.32,"s":[83,309]},"217":{"w":187,"t":0.299,"s":[83,205]},"218":{"w":187,"t":0.406,"s":[83,264,265]},"219":{"w":187,"t":0.256,"s":[83,164]},"220":{"w":391,"t":0.764,"s":[367,84,368,79]},"221":{"w":187,"t":0.284,"s":[83,297]},"222":{"w":187,"t":0.509,"s":[364,365,78]},"223":{"w":187,"t":0.323,"s":[83,229]},"224":{"w":204,"t":0.378,"s":[85,86]},"226":{"w":204,"t":0.599,"s":[369,370,215]},"227":{"w":365,"t":0.675,"s":[87,88,89]},"228":{"w":365,"t":0.869,"s":[87,88,89,354]},"229":{"w":365,"t":0.576,"s":[371,372,373]},"230":{"w":169,"t":0.209,"s":[90]},"231":{"w":169,"t":0.403,"s":[90,188]},"232":{"w":302,"t":0.405,"s":[90,346]},"233":{"w":169,"t":0.403,"s":[90,356]},"234":{"w":251,"t":0.371,"s":[90,376]},"235":{"w":225,"t":0.467,"s":[91,379]},"236":{"w":560,"t":0.431,"s":[92]},"237":{"w":450,"t":0.299,"s":[93]},"238":{"w":450,"t":0.493,"s":[93,190]},"239":{"w":450,"t":0.495,"s":[347,94]},"240":{"w":450,"t":0.522,"s":[93,340]},"241":{"w":450,"t":0.493,"s":[93,358]},"242":{"w":450,"t":0.382,"s":[382]},"243":{"w":450,"t":0.548,"s":[93,226]},"244":{"w":353,"t":0.277,"s":[95]},"245":{"w":353,"t":0.471,"s":[95,182]},"246":{"w":353,"t":0.523,"s":[95,311]},"247":{"w":353,"t":0.502,"s":[95,206]},"248":{"w":353,"t":0.609,"s":[95,266,267]},"249":{"w":353,"t":0.459,"s":[95,165]},"250":{"w":353,"t":0.648,"s":[95,387,389]},"251":{"w":353,"t":0.487,"s":[95,298]},"252":{"w":353,"t":0.603,"s":[285,286]},"253":{"w":353,"t":0.526,"s":[284,227]},"254":{"w":541,"t":0.721,"s":[394,395]},"255":{"w":378,"t":0.529,"s":[96,97]},"256":{"w":378,"t":0.598,"s":[287,288]},"257":{"w":377,"t":0.377,"s":[98]},"258":{"w":360,"t":0.239,"s":[99]},"259":{"w":360,"t":0.433,"s":[99,192]},"260":{"w":360,"t":0.462,"s":[99,341]},"261":{"w":360,"t":0.433,"s":[99,360]},"262":{"w":341,"t":0.267,"s":[100]},"263":{"w":341,"t":0.461,"s":[100,194]},"264":{"w":341,"t":0.49,"s":[100,342]},"265":{"w":341,"t":0.492,"s":[100,217]},"266":{"w":398,"t":0.567,"s":[258]},"267":{"w":331,"t":0.461,"s":[101,102]},"268":{"w":331,"t":0.671,"s":[101,102,299]},"269":{"w":350,"t":0.657,"s":[101,102,348]},"270":{"w":370,"t":0.32,"s":[104]},"271":{"w":370,"t":0.514,"s":[104,183]},"272":{"w":370,"t":0.566,"s":[104,313]},"273":{"w":370,"t":0.545,"s":[104,207]},"274":{"w":370,"t":0.652,"s":[104,268,269]},"275":{"w":370,"t":0.502,"s":[104,166]},"276":{"w":370,"t":0.691,"s":[104,388,390]},"277":{"w":370,"t":0.53,"s":[104,300]},"278":{"w":341,"t":0.542,"s":[100,280]},"279":{"w":331,"t":0.629,"s":[399,103]},"280":{"w":370,"t":0.673,"s":[401,402,320]},"281":{"w":370,"t":0.59,"s":[104,275]},"282":{"w":370,"t":0.569,"s":[104,231]},"283":{"w":331,"t":0.173,"s":[105]},"284":{"w":517,"t":0.474,"s":[106,107]},"285":{"w":517,"t":0.699,"s":[106,107,219]},"286":{"w":343,"t":0.4,"s":[108,109]},"287":{"w":341,"t":0.488,"s":[110,111]},"288":{"w":341,"t":0.682,"s":[110,111,184]},"289":{"w":341,"t":0.713,"s":[110,111,221]},"290":{"w":341,"t":0.82,"s":[110,111,270,271]},"291":{"w":315,"t":0.291,"s":[112]},"292":{"w":315,"t":0.485,"s":[112,196]},"293":{"w":315,"t":0.514,"s":[112,343]},"294":{"w":315,"t":0.442,"s":[112,329]},"295":{"w":401,"t":0.475,"s":[585,586]},"296":{"w":435,"t":0.452,"s":[587]},"297":{"w":351,"t":0.233,"s":[588]},"298":{"w":393,"t":0.582,"s":[589,590]},"299":{"w":325,"t":0.316,"s":[591]},"300":{"w":291,"t":0.515,"s":[592,593]},"301":{"w":355,"t":0.57,"s":[594,595]},"302":{"w":454,"t":0.411,"s":[596]},"303":{"w":187,"t":0.235,"s":[597,599]},"304":{"w":204,"t":0.437,"s":[600,601]},"305":{"w":365,"t":0.643,"s":[602,603,374]},"306":{"w":169,"t":0.182,"s":[604]},"307":{"w":612,"t":0.513,"s":[605]},"308":{"w":450,"t":0.292,"s":[606]},"309":{"w":353,"t":0.263,"s":[607]},"310":{"w":378,"t":0.498,"s":[608,609]},"311":{"w":377,"t":0.621,"s":[610,611]},"312":{"w":360,"t":0.306,"s":[612,613]},"313":{"w":341,"t":0.23,"s":[614]},"314":{"w":331,"t":0.435,"s":[615,616]},"315":{"w":370,"t":0.333,"s":[617]},"316":{"w":331,"t":0.182,"s":[618]},"317":{"w":517,"t":0.726,"s":[619,620,621]},"318":{"w":343,"t":0.421,"s":[622,623]},"319":{"w":341,"t":0.562,"s":[624,625]},"320":{"w":315,"t":0.264,"s":[626]},"321":{"w":410,"t":0.477,"s":[627,628]},"322":{"w":435,"t":0.598,"s":[629,630]},"323":{"w":373,"t":0.207,"s":[631]},"324":{"w":393,"t":0.598,"s":[632]},"325":{"w":325,"t":0.31,"s":[633]},"326":{"w":291,"t":0.565,"s":[634,635]},"327":{"w":355,"t":0.402,"s":[636]},"328":{"w":454,"t":0.411,"s":[637]},"329":{"w":187,"t":0.233,"s":[638,639]},"330":{"w":204,"t":0.357,"s":[640,641]},"331":{"w":365,"t":0.572,"s":[642]},"332":{"w":169,"t":0.189,"s":[643]},"333":{"w":560,"t":0.54,"s":[646,647]},"334":{"w":450,"t":0.274,"s":[648]},"335":{"w":353,"t":0.277,"s":[649]},"336":{"w":378,"t":0.631,"s":[650,651]},"337":{"w":377,"t":0.437,"s":[652]},"338":{"w":360,"t":0.252,"s":[653]},"339":{"w":341,"t":0.246,"s":[654]},"340":{"w":331,"t":0.444,"s":[655,656]},"341":{"w":370,"t":0.208,"s":[657]},"342":{"w":331,"t":0.195,"s":[658]},"343":{"w":517,"t":0.682,"s":[659,660,661]},"344":{"w":343,"t":0.407,"s":[662,663]},"345":{"w":341,"t":0.384,"s":[664]},"346":{"w":315,"t":0.249,"s":[665]},"347":{"w":500,"t":1.028,"s":[666,667,668]},"348":{"w":654,"t":1.412,"s":[669,670,671,672,673]},"349":{"w":670,"t":1.367,"s":[666,667,668,644]},"350":{"w":459,"t":0.897,"s":[674,675,598,676]},"351":{"w":460,"t":0.851,"s":[677,73,645]},"352":{"w":582,"t":0.969,"s":[678,679,680]},"353":{"w":350,"t":0.29,"s":[424]},"354":{"w":283,"t":0.236,"s":[445]},"355":{"w":450,"t":0.393,"s":[0]},"356":{"w":450,"t":0.31,"s":[1]},"357":{"w":450,"t":0.342,"s":[2]},"358":{"w":450,"t":0.376,"s":[3]},"359":{"w":450,"t":0.417,"s":[4]},"360":{"w":450,"t":0.316,"s":[5]},"361":{"w":450,"t":0.41,"s":[6]},"362":{"w":450,"t":0.632,"s":[7,8,9]},"363":{"w":450,"t":0.524,"s":[10]},"364":{"w":450,"t":0.354,"s":[11]},"365":{"w":320,"t":0.227,"s":[444]},"366":{"w":320,"t":0.255,"s":[433]},"367":{"w":320,"t":0.3,"s":[435]},"368":{"w":193,"t":0.298,"s":[486]},"369":{"w":800,"t":1.055,"s":[448,450,462]},"370":{"w":800,"t":1.101,"s":[448,452,437]},"371":{"w":800,"t":1.129,"s":[434,453,438]},"372":{"w":800,"t":1.207,"s":[448,449,458,460]},"373":{"w":800,"t":1.28,"s":[436,451,459,461]},"374":{"w":800,"t":1.349,"s":[448,454,681,685]},"375":{"w":800,"t":1.422,"s":[436,455,682,686]},"376":{"w":800,"t":1.365,"s":[689,456,683,687]},"377":{"w":800,"t":1.536,"s":[690,457,691,684,688]},"378":{"w":363,"t":0.565,"s":[147,148,149]},"379":{"w":330,"t":0.262,"s":[133]},"380":{"w":187,"t":0.012,"s":[377]},"381":{"w":187,"t":0.005,"s":[480]},"382":{"w":198,"t":0.152,"s":[122,114]},"383":{"w":198,"t":0.07,"s":[120]},"384":{"w":594,"t":0.303,"s":[117,118,119]},"385":{"w":210,"t":0.328,"s":[123,115]},"386":{"w":210,"t":0.328,"s":[403,404]},"387":{"w":559,"t":1.387,"s":[136,138,139,140]},"388":{"w":198,"t":0.001,"s":[113]},"389":{"w":374,"t":0.445,"s":[124,116]},"390":{"w":374,"t":0.445,"s":[463,405]},"391":{"w":237,"t":0.28,"s":[126,127]},"392":{"w":117,"t":0.065,"s":[125]},"393":{"w":198,"t":0.221,"s":[122,121]},"394":{"w":330,"t":0.286,"s":[132]},"395":{"w":446,"t":0.11,"s":[152]},"396":{"w":330,"t":0.33,"s":[130]},"397":{"w":330,"t":0.299,"s":[131]},"398":{"w":566,"t":0.15,"s":[466]},"399":{"w":446,"t":0.11,"s":[155]},"400":{"w":326,"t":0.065,"s":[128]},"401":{"w":326,"t":0.065,"s":[128]},"403":{"w":646,"t":0.572,"s":[425,426]},"404":{"w":708,"t":0.574,"s":[446,447]},"405":{"w":446,"t":0.211,"s":[425]},"406":{"w":446,"t":0.212,"s":[446]},"407":{"w":267,"t":0.274,"s":[474,475]},"408":{"w":267,"t":0.274,"s":[468,469]},"409":{"w":267,"t":0.274,"s":[471,472]},"410":{"w":117,"t":0.062,"s":[467]},"411":{"w":117,"t":0.062,"s":[470]},"412":{"w":117,"t":0.062,"s":[473]},"414":{"w":450,"t":0.941,"s":[487,488,489]},"415":{"w":450,"t":0.609,"s":[406,407]},"416":{"w":450,"t":0.896,"s":[410,411,412,413]},"417":{"w":450,"t":0.79,"s":[141,142]},"418":{"w":450,"t":0.719,"s":[408,409]},"419":{"w":450,"t":1.059,"s":[414,415,416,417]},"420":{"w":446,"t":0.362,"s":[150,151]},"421":{"w":446,"t":0.396,"s":[464,465]},"422":{"w":446,"t":0.434,"s":[155,80,81]},"423":{"w":446,"t":0.326,"s":[156,157]},"424":{"w":446,"t":0.211,"s":[159]},"425":{"w":446,"t":0.214,"s":[158]},"426":{"w":446,"t":0.599,"s":[432,153,154]},"427":{"w":465,"t":0.145,"s":[427]},"428":{"w":446,"t":0.124,"s":[160]},"429":{"w":370,"t":0.652,"s":[439,440,441]},"430":{"w":600,"t":1.01,"s":[143,144,145]},"431":{"w":880,"t":1.378,"s":[481,144,482,483]},"432":{"w":643,"t":0.89,"s":[134,135]},"433":{"w":564,"t":0.76,"s":[146]},"434":{"w":424,"t":0.673,"s":[442,443]},"435":{"w":385,"t":0.564,"s":[420,421]},"436":{"w":496,"t":0.698,"s":[422,423]},"437":{"w":496,"t":0.9,"s":[428,429,430]},"438":{"w":660,"t":0.986,"s":[490,491,492]},"439":{"w":283,"t":0.231,"s":[431]},"440":{"w":330,"t":0.298,"s":[137]},"441":{"w":330,"t":0.389,"s":[418,419]},"442":{"w":465,"t":0.482,"s":[476,477]},"443":{"w":465,"t":0.758,"s":[476,478,479]},"444":{"w":446,"t":0.169,"s":[167]},"445":{"w":109,"t":0.073,"s":[484]},"446":{"w":259,"t":0.296,"s":[484,485]},"460":{"w":353,"t":0.044,"s":[197]},"463":{"w":353,"t":0.125,"s":[281]},"465":{"w":353,"t":0.182,"s":[272,273]},"467":{"w":353,"t":0.032,"s":[161]},"469":{"w":353,"t":0.06,"s":[301]}}]');
  var fontUrl = new URL("./caveat-29340492.ttf", TGBASE).href;
  var fullFontUrl = new URL("./caveat.woff2", TGBASE).href;
  var bundle = {
    version: 1,
    family: "Caveat Tegaki 29340492",
    fullFamily: "Caveat",
    lineCap: "round",
    fontUrl,
    fullFontUrl,
    fontFaceCSS: `@font-face { font-family: 'Caveat Tegaki 29340492'; src: url(${fontUrl}); } @font-face { font-family: 'Caveat'; src: url(${fullFontUrl}); }`,
    unitsPerEm: 1e3,
    ascender: 960,
    descender: -300,
    glyphData,
    glyphDataById,
    features: [
      "calt",
      "frac",
      "liga",
      "locl"
    ]
  };

  // tg.js
  window.TG = { TegakiEngine, caveat: bundle };
})();
