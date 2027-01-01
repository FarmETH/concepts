import * as THREE from 'three';
export const B = 60 / 124;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
export const outC = k => 1 - Math.pow(1 - clamp(k), 3);
export const inC = k => Math.pow(clamp(k), 3);
export const spring = (x, f = 2.2, d = 6) => x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x);
export const ring = (x, f, d) => x <= 0 ? 0 : Math.exp(-d * x) * Math.sin(2 * Math.PI * f * x);
export const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
export const keys = (t, K) => { // [[t, v...], ...] smooth
  if (t <= K[0][0]) return K[0].slice(1);
  for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const k = ss(K[i - 1][0], K[i][0], t); return K[i].slice(1).map((v, j) => lerp(K[i - 1][j + 1], v, k)); }
  return K[K.length - 1].slice(1);
};
export function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
// wood planks, drawn by hand in canvas
export function wood(w, h, planks, base, seed, vertical) {
  return cv(w, h, g => {
    const [r, gg, b] = base; let s = seed; const R = () => hash(s++);
    const L = vertical ? h : w, W = vertical ? w : h, pw = W / planks;
    if (vertical) { g.translate(w, 0); g.rotate(Math.PI / 2); }
    for (let i = 0; i < planks; i++) {
      const m = .82 + R() * .34; g.fillStyle = `rgb(${r * m},${gg * m},${b * m})`; g.fillRect(0, i * pw, L, pw);
      for (let k = 0; k < 46; k++) {
        const y = i * pw + R() * pw, a = R() * 6, am = 2 + R() * 7; g.strokeStyle = R() > .45 ? `rgba(20,6,10,${.06 + R() * .15})` : `rgba(255,205,150,${.03 + R() * .08})`; g.lineWidth = 1 + R() * 3; g.beginPath();
        for (let x = 0; x <= L; x += 24) g.lineTo(x, clamp(y + Math.sin(x / L * 9 + a) * am, i * pw + 2, (i + 1) * pw - 2)); g.stroke();
      }
      const kx = R() * L, ky = (i + .3 + R() * .4) * pw; for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(25,8,10,${.28})`; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, q * 7, q * 2.6, 0, 0, 7); g.stroke(); }
      g.fillStyle = 'rgba(12,4,10,.75)'; g.fillRect(0, (i + 1) * pw - 4, L, 5); g.fillStyle = 'rgba(255,220,170,.12)'; g.fillRect(0, i * pw + 1, L, 3);
    }
  });
}
export function plaster(w, h, base, seed) {
  return cv(w, h, g => {
    g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h); let s = seed;
    for (let i = 0; i < 260; i++) { const x = hash(s++) * w, y = hash(s++) * h, r = 30 + hash(s++) * 130, q = g.createRadialGradient(x, y, 0, x, y, r), l = hash(s++) > .5; q.addColorStop(0, l ? 'rgba(255,225,220,.055)' : 'rgba(10,0,20,.075)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    for (let i = 0; i < 26; i++) { const x = hash(s++) * w, y = hash(s++) * h; g.fillStyle = 'rgba(20,4,20,.2)'; g.strokeStyle = 'rgba(255,220,210,.07)'; g.lineWidth = 2; const bw = 60 + hash(s++) * 50; g.beginPath(); g.roundRect(x, y, bw, 34, 8); g.fill(); g.stroke(); }
  });
}
export const std = o => new THREE.MeshStandardMaterial({ roughness: .8, ...o });
export function mesh(geo, mat, x = 0, y = 0, z = 0, sh = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = sh; return m; }
export function rbox(w, h, d, r = .03) { // bevelled box
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -h / 2 + r); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -d / 2 + r);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv; // box-projected uvs, 0..1 over the face
  for (let i = 0; i < p.count; i++) { const ny = Math.abs(n.getY(i)), nx = Math.abs(n.getX(i)); uv.setXY(i, nx > .7 ? p.getZ(i) / w + .5 : p.getX(i) / w + .5, ny > .7 ? p.getZ(i) / d + .5 : p.getY(i) / h + .5); }
  return g;
}
export const lathe = (pts, n = 48) => new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p => new THREE.Vector2(...p))).getPoints(60).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), n);
// ---- signed distance shapes -> mesh (surface nets)
export const L3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
export const ell = (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const k0 = L3(x / a, y / b, z / c), k1 = L3(x / a / a, y / b / b, z / c / c); return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
export const cap = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return L3(px - bx * h, py - by * h, pz - bz * h) - lerp(ra, rb, h); };
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export function sdfMesh(f, lo, hi, st, col) {
  const n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / st) + 1), [X, Y, Z] = n, v = new Float32Array(X * Y * Z), id = (i, j, k) => i + X * (j + Y * k);
  for (let k = 0; k < Z; k++) for (let j = 0; j < Y; j++) for (let i = 0; i < X; i++) v[id(i, j, k)] = f(lo[0] + i * st, lo[1] + j * st, lo[2] + k * st);
  const vi = new Int32Array(X * Y * Z).fill(-1), P = [], C = [], N = [], I = [];
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    let sx = 0, sy = 0, sz = 0, c = 0; const q = (a, b) => v[id(i + (a & 1), j + (a >> 1 & 1), k + (a >> 2 & 1))];
    for (let a = 0; a < 8; a++) for (let ax = 1; ax < 8; ax <<= 1) if (!(a & ax)) { const b = a | ax, A = q(a), D = q(b); if (A < 0 !== D < 0) { const u = A / (A - D); sx += (a & 1) + (ax === 1 ? u : 0); sy += (a >> 1 & 1) + (ax === 2 ? u : 0); sz += (a >> 2 & 1) + (ax === 4 ? u : 0); c++; } }
    if (!c) continue; vi[id(i, j, k)] = P.length / 3; const x = lo[0] + (i + sx / c) * st, y = lo[1] + (j + sy / c) * st, z = lo[2] + (k + sz / c) * st, e = st * .6; P.push(x, y, z);
    let nx = f(x + e, y, z) - f(x - e, y, z), ny = f(x, y + e, z) - f(x, y - e, z), nz = f(x, y, z + e) - f(x, y, z - e); const l = L3(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; N.push(nx, ny, nz); C.push(...col(x, y, z, nx, ny, nz));
  }
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) {
    const s = v[id(i, j, k)] < 0; const quad = (a, b, c, d, fl) => { if (fl) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
    if (s !== v[id(i + 1, j, k)] < 0) quad(vi[id(i, j - 1, k - 1)], vi[id(i, j, k - 1)], vi[id(i, j, k)], vi[id(i, j - 1, k)], !s);
    if (s !== v[id(i, j + 1, k)] < 0) quad(vi[id(i - 1, j, k - 1)], vi[id(i - 1, j, k)], vi[id(i, j, k)], vi[id(i, j, k - 1)], !s);
    if (s !== v[id(i, j, k + 1)] < 0) quad(vi[id(i - 1, j - 1, k)], vi[id(i, j - 1, k)], vi[id(i, j, k)], vi[id(i - 1, j, k)], !s);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
export const rgb = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
// tapered tube through points; colour by angle (belly stripe)
export class Tube {
  constructor(mat, rings, seg, colf) { this.r = rings; this.s = seg; const g = this.g = new THREE.BufferGeometry(), n = (rings + 1) * (seg + 1), I = []; g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(n * 3), 3)); const c = []; for (let i = 0; i <= rings; i++) for (let j = 0; j <= seg; j++) c.push(...colf(i / rings, j / seg * 2 * Math.PI)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(I); this.mesh = mesh(g, mat); this.mesh.frustumCulled = false; }
  set(pts, rad) { const cu = new THREE.CatmullRomCurve3(pts), p = this.g.attributes.position; let k = 0; const up = new THREE.Vector3(0, 1, 0), x = new THREE.Vector3(), y = new THREE.Vector3(); for (let i = 0; i <= this.r; i++) { const u = i / this.r, c = cu.getPoint(u), d = cu.getTangent(u); x.crossVectors(up, d).normalize(); y.crossVectors(d, x); const r = rad(u); for (let j = 0; j <= this.s; j++) { const a = j / this.s * 2 * Math.PI; p.setXYZ(k++, c.x + (x.x * Math.cos(a) + y.x * Math.sin(a)) * r, c.y + (x.y * Math.cos(a) + y.y * Math.sin(a)) * r, c.z + (x.z * Math.cos(a) + y.z * Math.sin(a)) * r); } } p.needsUpdate = true; this.g.computeVertexNormals(); }
}
