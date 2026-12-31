// Paths you paint yourself. Squares next to each other melt together with soft edges.
import { Z, mix, hash, noise, mk, rgb } from './draw.js';
import { W, H } from './world.js';
export const CELL = 16;
const SAND = ['#dcbd8c', '#e8cf9f', '#f2deb4'].map(rgb), RIM = rgb('#bf9f74'), RIM2 = rgb('#8c7c88'), SLAB = ['#c9bab6', '#d5c8c0', '#bdaeb0', '#cfc4c4'].map(rgb), GAP = rgb('#a08e96'), HI = rgb('#e8ded6');
let C, last = {};
const paint = (P, gx, gy) => { // redraw one square and its edges
  const g = C.getContext('2d'), x0 = Math.round((gx * CELL - CELL / 2) * Z), y0 = Math.round((gy * CELL - CELL / 2) * Z), n = Math.round(CELL * 2 * Z), I = g.createImageData(n, n), d = I.data;
  const at = (i, j) => P[i + ',' + j] ? 1 : 0;
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) { const x = (x0 + px) / Z, y = (y0 + py) / Z, u = x / CELL - .5, v = y / CELL - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; const A = at(i, j), B = at(i + 1, j), D = at(i, j + 1), E = at(i + 1, j + 1); if (!(A + B + D + E)) continue; const f = (A * (1 - a) + B * a) * (1 - b) + (D * (1 - a) + E * a) * b - .42 + (noise(x * .16, y * .16) - .5) * .22; if (f < 0) continue; let k = 0, best = -1; for (const [q, r, w] of [[i, j, (1 - a) * (1 - b)], [i + 1, j, a * (1 - b)], [i, j + 1, (1 - a) * b], [i + 1, j + 1, a * b]]) if (P[q + ',' + r] && w > best) { best = w; k = P[q + ',' + r]; }
    let c; if (k === 2) { const r = Math.floor(y / 9), xx = x + (r % 2) * 7, q = Math.floor(xx / 14), fx = xx - q * 14, fy = y - r * 9; c = f < .05 ? RIM2 : fx < 1 || fy < 1 ? GAP : fy < 2 ? HI : SLAB[hash(q, r) * 4 | 0]; } else c = f < .055 ? RIM : f < .1 ? SAND[0] : SAND[Math.max(0, Math.min(2, Math.floor((noise(x * .07, y * .09) * .9 + .12) * 3)))];
    const o = (py * n + px) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
  g.putImageData(I, x0, y0); };
/** the finished layer, only redoing what changed since last time */
export function layer(P) { if (!C) C = mk(W * Z, H * Z); if (P === last) return C; const ch = new Set(); for (const k in P) if (P[k] !== last[k]) ch.add(k); for (const k in last) if (P[k] !== last[k]) ch.add(k); const all = new Set(); for (const k of ch) { const [i, j] = k.split(',').map(Number); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) all.add((i + a) + ',' + (j + b)); } for (const k of all) { const [i, j] = k.split(',').map(Number); paint(P, i, j); } last = P; return C; }
