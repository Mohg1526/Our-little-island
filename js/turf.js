// What the ground is made of: grass you can see the blades of, rippled sand, soft snow, speckled stone, wood and water.
import { Z, art, cel, fill, line, ell, P, mix, ramp, hash, noise, rgb } from './draw.js';
const N = 320, smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** a smooth run of colors through the list, as 0..255 -> [r,g,b] */
export const blend = (list, steps = 26) => { const a = list.map(rgb), n = a.length - 1; return Array.from({ length: 256 }, (_, i) => { const t = Math.round(i / 255 * steps) / steps * n, k = Math.min(n - 1, Math.floor(t)), f = t - k; return a[k].map((v, j) => Math.round(v + (a[k + 1][j] - v) * f)); }); };
export const at = (L, v) => L[v <= 0 ? 0 : v >= 1 ? 255 : v * 255 | 0];
const T = {};
/** the fine grain, once per kind: how much lighter or darker each dot is. It repeats without a seam */
export const grain = kind => T[kind] || (T[kind] = (() => {
  const o = new Float32Array(N * N), set = (x, y, v) => { o[((y % N + N) % N) * N + (x % N + N) % N] = v; }, add = (x, y, v) => { o[((y % N + N) % N) * N + (x % N + N) % N] += v; };
  if (kind === 'grass') { // thousands of little blades, back to front
    const B = []; for (let i = 0; i < 7600; i++) B.push([hash(i, 11) * N, hash(i, 12) * N, 3 + hash(i, 13) * 3.6, (hash(i, 14) - .5) * 1.1, hash(i, 15) - .5]);
    B.sort((a, b) => a[1] - b[1]); for (const [x, y, h, b, v] of B) for (let j = 0; j <= h; j++) { const t = j / h, X = Math.round(x + b * t * t * 3), Y = Math.round(y - j); set(X, Y, v * .34 + t * t * .3 - .19); if (t < .45) set(X + 1, Y, v * .2 - .2); }
  } else if (kind === 'sand') { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const w = Math.sin((y + Math.sin(x / N * 6.283 * 3) * 5 + Math.sin(x / N * 6.283 * 7 + 1) * 2) / N * 6.283 * 20); set(x, y, w * .05 + (w > .8 ? .09 : w < -.86 ? -.08 : 0) + (hash(x, y) - .5) * .09); } for (let i = 0; i < 900; i++) { const x = hash(i, 21) * N | 0, y = hash(i, 22) * N | 0; add(x, y, -.3); add(x, y - 1, .16); } }
  else if (kind === 'snow') { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) set(x, y, (hash(x, y) - .5) * .05); for (let i = 0; i < 420; i++) { const x = hash(i, 23) * N | 0, y = hash(i, 24) * N | 0, w = 2 + hash(i, 25) * 5 | 0; for (let j = 0; j < w; j++) { add(x + j, y, -.16); add(x + j, y - 1, .1); } } for (let i = 0; i < 260; i++) set(hash(i, 26) * N | 0, hash(i, 27) * N | 0, .6); }
  else if (kind === 'stone') { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) set(x, y, (hash(x, y) - .5) * .13); for (let i = 0; i < 1100; i++) { const x = hash(i, 28) * N | 0, y = hash(i, 29) * N | 0, w = 1 + hash(i, 30) * 4 | 0; for (let j = 0; j < w; j++) { add(x + j, y, .2); add(x + j, y + 1, -.26); } } for (let i = 0; i < 46; i++) { let x = hash(i, 31) * N, y = hash(i, 32) * N, a = hash(i, 33) * 6.28; for (let j = 0; j < 26; j++) { set(x | 0, y | 0, -.34); set(x | 0, (y | 0) + 1, .16); a += (hash(i, j + 40) - .5) * .9; x += Math.cos(a); y += Math.sin(a) * .7; } } }
  else for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) set(x, y, (hash(x, y) - .5) * .1); // dirt
  if (kind === 'dirt') for (let i = 0; i < 1500; i++) { const x = hash(i, 34) * N | 0, y = hash(i, 35) * N | 0, w = 1 + hash(i, 36) * 3 | 0; for (let j = 0; j < w; j++) { add(x + j, y, .2); add(x + j, y + 1, -.24); } }
  return o; })());
export const pick = (t, px, py) => t[(py % N) * N + px % N];
/** a ground painter: give it a dot, get its color. Four colors in, dark to light */
export const turf = (c, kind = 'grass', seed = 0) => {
  const t = grain(kind), L = blend([mix(c[0], '#2c4c60', kind === 'grass' ? .24 : .12), c[0], c[1], c[2], c[3], mix(c[3], '#fff8d0', .4)]), calm = kind === 'snow' ? .16 : kind === 'sand' ? .2 : .34, k = kind === 'grass' ? 1 : kind === 'stone' ? .9 : .85;
  return (px, py, x, y, extra = 0) => { const big = noise(x * .011 + seed, y * .015 + seed), mid = noise(x * .042 + 9, y * .056 + seed), lush = .42 + .58 * smooth(.36, .66, noise(x * .024 + 31, y * .032 + seed)); return at(L, .5 + (big - .5) * calm * 1.7 + (mid - .5) * calm + pick(t, px, py) * k * lush + extra); }; };
/** water: pale over the sand at the rim, deeper toward the middle. p: 0 middle, 1 edge */
export const water = c => { const L = blend([mix(c[0], '#1c3c70', .3), c[0], c[1], c[2], mix(c[2], c[3], .6), c[3]], 15); return (x, y, p, lift = 0) => at(L, .08 + p * p * .62 + (noise(x * .05, y * .14) - .5) * .34 + (noise(x * .16 + 5, y * .42) - .5) * .16 + lift); };
// ---- small things that grow between the grass
const blades = (g, c, list) => { for (const [x, h, b, k = 0] of list) { line(g, `M${x} 0Q${x + b * .2} ${-h * .55} ${x + b} ${-h}`, c[k], 1.05); line(g, `M${x + b * .5} ${-h * .72}Q${x + b * .75} ${-h * .88} ${x + b} ${-h}`, c[k + 2], .7); } };
const TF = {};
/** clumps of grass in three sizes, in the colors of the place */
export const clumps = (dark, mid, tip) => TF[dark + tip] || (TF[dark + tip] = [
  [[-3, 4.4, -2.4], [3.2, 4.8, 2.4], [-1.4, 7, -1.2, 1], [1.6, 6.2, 1.4, 1], [0, 8, .3, 1]], [[-2.2, 4, -1.8], [2, 4.4, 1.6], [0, 6, -.4, 1]], [[-5, 3.8, -2], [-3, 6, -1.4, 1], [-.6, 4.6, .4], [1.4, 7, 1.2, 1], [3.6, 5.4, 1.6, 1], [5.2, 3.4, 2]]].map(b => art(20, 11, 3, g => { g.globalAlpha = 1; blades(g, [dark, mid, mid, tip], b); }, { line: false })));
const bloom = (g, x, y, c, k = 1, mid = '#ffd45c') => { for (let i = 0; i < 5; i++) fill(g, ell(x + Math.cos(i * 1.257 - .3) * 1.5 * k, y + Math.sin(i * 1.257 - .3) * 1.3 * k, 1.05 * k, .95 * k), i > 1 && i < 4 ? mix(c, '#7a5a9a', .16) : c); fill(g, ell(x, y, .8 * k), mid); };
let SM; export const small = () => SM || (SM = {
  daisy: ['#fffaf0', '#ffd0dc', '#fff0a8', '#d8d0ff'].map((c, i) => art(18, 12, 3, g => { for (const [x, h] of [[-4, 5], [.4, 7.4], [4.6, 4]].slice(0, 2 + i % 2)) { line(g, `M${x * .7} 0Q${x} ${-h * .5} ${x} ${-h}`, '#5c9a55', .8); bloom(g, x, -h, c, .95); } line(g, 'M-1 0L-3 -2.4M1 0L3 -2.6', '#6fae5c', .9); }, { line: false })),
  clover: art(18, 7, 5, g => { for (const [x, y, k] of [[-4.6, -1, 1], [.6, -3, 1.1], [4.6, .4, .9], [-.6, 1.6, .85]]) { for (let i = 0; i < 3; i++) { const a = i * 2.094 - 1.571; fill(g, ell(x + Math.cos(a) * 1.35 * k, y + Math.sin(a) * 1.15 * k, 1.25 * k, 1.1 * k), i ? '#5a9e54' : '#74b85e'); } fill(g, ell(x, y, .5), '#a8d880'); } }, { line: false }),
  leaf: art(16, 9, 3, g => { for (const [a, l] of [[-2.6, 6], [-2, 7], [-1.3, 7], [-.6, 6]]) { g.save(); g.rotate(a); cel(g, P(`M0 0C${l * .4} -2.2 ${l * .8} -1.6 ${l} 0C${l * .8} 1.4 ${l * .4} 1.8 0 0Z`), '#6cae5a', .7, 1.6); g.restore(); } }, { dark: .6 }),
  pebble: [0, 1, 2].map(i => art(14, 6, 4, g => { for (const [x, y, r] of [[[-2, 0, 2.8], [2.6, .8, 1.9]], [[0, 0, 2.2]], [[-3, .4, 1.7], [.4, -.6, 2.4], [3.6, .8, 1.5]]][i]) cel(g, ell(x, y, r, r * .72), ['#b4acac', '#c4b8ac', '#a4a0b0'][i], .8, 1.6); }, { dark: .55 })) });
/** a slab of paving with worn edges: how light it is, 0 to 1 */
export const slab = (x, y, w = 14, h = 9) => { const r = Math.floor(y / h), xx = x + (r % 2) * w / 2, q = Math.floor(xx / w), fx = xx - q * w, fy = y - r * h, e = Math.min(fx, fy, w - fx, h - fy) + (noise(x * .5, y * .5) - .5) * .7, id = hash(q, r); return e < .75 ? .04 : .5 + (id - .5) * .34 + (fy < 1.5 || fx < 1.5 ? .2 : fy > h - 1.7 || fx > w - 1.7 ? -.17 : 0) + (noise(x * .3 + id * 40, y * .34) - .5) * .2 + (hash(x * 2 | 0, (y * 2 | 0) + 7) - .5) * .09; };
export const SLABS = blend(['#7c6c7c', '#a8989e', '#c9bab6', '#dacdc4', '#f2e8de'], 14);
// ---- inside: floorboards and tiles
const LT = {}, lut = (k, f) => LT[k] || (LT[k] = f());
/** floorboards: every board has its own tone, grain, sometimes a knot, and two nails at each end */
export const boards = (x, y, c, gap, hi) => { const L = lut(c[0] + gap + hi, () => blend([mix(gap, '#3a2038', .3), gap, c[0], c[1], c[2], c[3], hi], 22)), H = 11, r = Math.floor(y / H), v = y - r * H, len = 58, xx = x + hash(r, 1) * 58, b = Math.floor(xx / len), u = xx - b * len, id = hash(b, r + 3);
  if (v < .55 || u < .55) return at(L, .06); let k = .5 + (id - .5) * .3 + (v < 1.1 ? .17 : v > H - 1 ? -.12 : 0) + (u < 1.1 ? .1 : u > len - .9 ? -.08 : 0);
  let q = v; if (hash(b + 7, r) > .66) { const X = 12 + hash(b, r + 9) * 34, Y = H * (.35 + hash(b, r + 11) * .35), dx = (u - X) / 2.6, dy = v - Y, d = Math.hypot(dx, dy); if (d < 1.1) return at(L, .2 + d * .08); q += Math.sign(dy) * Math.max(0, 3.4 - d) * -.55; if (d < 2.4) k -= .07 * (2.4 - d); }
  const w = noise(u * .035 + id * 60, q * .34 + id * 9), g = Math.sin((q * 1.25 + w * 7 + id * 6) * 2.1); k += (g > .72 ? -.085 : g < -.8 ? .045 : 0) + (noise(u * .09 + id * 33, v * 1.9) - .5) * .13;
  if ((Math.abs(u - 2.8) < .5 || Math.abs(u - len + 2.4) < .5) && (Math.abs(v - 2.8) < .5 || Math.abs(v - H + 2.6) < .5)) return at(L, .16); return at(L, k); };
/** tiles with soft raised edges and a bit of shine */
export const tiles = (x, y, c, gap, hi, w = 17, h = 14) => { const i = Math.floor(x / w), j = Math.floor(y / h), u = x - i * w, v = y - j * h, n = (i + j) & 1, id = hash(i, j + 5), L = lut(c[n] + gap + hi + 't', () => blend([gap, mix(c[n], gap, .5), c[n], mix(c[n], hi, .55), hi], 20)), e = Math.min(u, v, w - u, h - v), cr = Math.min(u, w - u) + Math.min(v, h - v); if (e < .55 || cr < 1.9) return at(L, 0);
  return at(L, .5 + (id - .5) * .13 + (e < 1.3 ? (Math.min(u, v) < 1.3 ? .28 : -.2) : 0) + (Math.abs(u * .8 - v - 2) < 1 && u > 3 && u < 8 ? .2 : 0) + (noise(x * .13 + id * 20, y * .16) - .5) * .16 + (hash(x * 2 | 0, y * 2 | 0) - .5) * .045); };
/** the light in a room: darker where the floor meets the walls and in the corners, warm in the middle. Walls end at y=90 */
export const glow = (x, y, w, h) => { const cx = (x - w / 2) / (w / 2), grit = (hash(x * 2 | 0, (y * 2 | 0) + 3) - .5) * .022; if (y < 90) return 1.02 - .13 * Math.max(0, 1 - (y - 11) / 17) - .05 * cx * cx + grit; const cy = (y - 90) / (h - 90) - .45, side = Math.min(x, w - x) - 10; return 1.045 - .3 * Math.exp(-(y - 90) / 5.5) - .1 * (cx * cx + cy * cy * 1.7) - .17 * Math.exp(-Math.max(0, side) / 6) + grit; };
