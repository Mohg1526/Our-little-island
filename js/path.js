// Paths you paint yourself. Squares next to each other melt together with soft edges.
import { Z, hash, noise, mk, rgb } from './draw.js';
import { PATHS } from './pathlooks.js';
import { W, H, X0, size } from './world.js';
import { turf, slab, SLABS, at as tone } from './turf.js';
export const CELL = 16;
const dirt = turf(['#b08a66', '#cfa878', '#e2c496', '#f0dab0'], 'dirt'), RIM = rgb('#9c7a5c'), RIM2 = rgb('#7c6c7c');
let onLand = null; let C, last = {}, made = 0, OX = 0; const KEEP = {};
const paint = (P, gx, gy) => { // redraw one square and its edges
  const g = C.getContext('2d'), x0 = Math.round((gx * CELL - CELL / 2) * Z), y0 = Math.round((gy * CELL - CELL / 2) * Z), n = Math.round(CELL * 2 * Z), I = g.createImageData(n, n), d = I.data;
  const at = (i, j) => P[i + ',' + j] ? 1 : 0; /* close to the edge of the island every dot is checked */ const ok = (x, y) => onLand(x, y + 2) && onLand(x - 1.5, y) && onLand(x + 1.5, y); let edge = false; if (onLand) for (let a = -1; a < 34 && !edge; a += 8) for (let b = -1; b < 34; b += 8) if (!onLand(x0 / Z + a, y0 / Z + b)) { edge = true; break; }
  for (let py = 0; py < n; py++) for (let px = 0; px < n; px++) { const x = (x0 + px) / Z, y = (y0 + py) / Z, u = x / CELL - .5, v = y / CELL - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; const A = at(i, j), B = at(i + 1, j), D = at(i, j + 1), E = at(i + 1, j + 1); if (!(A + B + D + E)) continue; const f = (A * (1 - a) + B * a) * (1 - b) + (D * (1 - a) + E * a) * b - .42 + (noise(x * .16, y * .16) - .5) * .22 + (hash(x0 + px >> 1, y0 + py >> 2) - .5) * .05; if (f < 0 || edge && !ok(x, y)) continue; let k = 0, best = -1; for (const [q, r, w] of [[i, j, (1 - a) * (1 - b)], [i + 1, j, a * (1 - b)], [i, j + 1, (1 - a) * b], [i + 1, j + 1, a * b]]) if (P[q + ',' + r] && w > best) { best = w; k = P[q + ',' + r]; }
    const Q = k > 9 && PATHS[k], c = Q ? Q.rim && f < .05 ? Q.rim : Q.f(x, y) : k === 2 ? f < .05 ? RIM2 : tone(SLABS, slab(x, y)) : f < .03 ? RIM : dirt(x0 + px + 640, y0 + py, x, y, f < .12 ? -.16 : f > .3 ? .07 : 0); if (!c) continue;
    const o = (py * n + px) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
  g.putImageData(I, x0 - OX * Z, y0); };
/** the finished layer, only redoing what changed since last time */
export function layer(P, m = 'out', w = W, h = H, land = null) { onLand = land; const k = m + (m === 'out' ? size : '.' + w + 'x' + h); if (made !== k) { KEEP[made] = [C, last]; made = k; [C, last] = KEEP[k] || [mk(w * Z, h * Z), {}]; /* only the last two are kept, these pictures are big */ for (const q in KEEP) if (q !== k && Object.keys(KEEP).length > 1) delete KEEP[q]; } OX = m === 'out' ? X0 : 0; if (P === last) return C; const ch = new Set(); for (const k in P) if (P[k] !== last[k]) ch.add(k); for (const k in last) if (P[k] !== last[k]) ch.add(k); const all = new Set(); for (const k of ch) { const [i, j] = k.split(',').map(Number); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) all.add((i + a) + ',' + (j + b)); } for (const k of all) { const [i, j] = k.split(',').map(Number); paint(P, i, j); } last = P; return C; }
