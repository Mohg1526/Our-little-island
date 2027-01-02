// The island: its ground, what stands where, and what you can't walk through.
import { Z, art, cel, fill, line, ell, rr, P, ramp, mix, hash, noise, mk, rgb, put, disc } from './draw.js';
import { onDock, solidAt } from './yard.js';
import { turf, water, clumps, small, blend, at } from './turf.js';
import { pooled } from './pools.js';
export const HOME = [400, 340];
/* the island can grow three times. Each time: middle, half its width and height, then left edge, width and height of everything */
const SIZES = [[420, 365, 255, 0, 800, 860], [446, 440, 305, -72, 944, 944], [474, 520, 356, -152, 1104, 1032], [502, 600, 408, -232, 1264, 1120]], CX = 400;
let [CY, RX, RY] = SIZES[0]; export let X0 = 0, W = 800, H = 860, size = 0;
export function setSize(l) { l = Math.max(0, Math.min(3, l)); if (l === size) return false; size = l; [CY, RX, RY, X0, W, H] = SIZES[l]; G = null; blades.length = blooms.length = 0; return true; }
export const land = (x, y) => ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 + (noise(x * .011 + 3, y * .011) - .5) * .2 < 1;
/** the pond the island came with, and the water as it is now */
export const pond = (x, y) => pooled('out', x, y, pond0(x, y));
export const pond0 = (x, y) => ((x - 575) / 66) ** 2 + ((y - 305) / 35) ** 2 + (noise(x * .05, y * .07) - .5) * .3;

// the trader's spot. Everything else outside is placed by the players (see yard.js)
export const SHOP = [662, 482];
/** Rusty stands wherever you put him */
export const setShop = (x, y) => { SHOP[0] = x; SHOP[1] = y; const s = solids[solids.length - 1]; s[0] = x; s[1] = y; };
const roots = () => [[HOME[0] - 46, HOME[1] - 2, 34, 24], [HOME[0] + 46, HOME[1] - 2, 34, 24], [HOME[0], HOME[1] - 12, 30, 16], [HOME[0] - 24, HOME[1] + 1, 8, 7], [HOME[0] + 24, HOME[1] + 1, 8, 7], [HOME[0], HOME[1] - 26, 60, 112], [HOME[0] - 90, HOME[1] + 1, 24, 18], [HOME[0] + 90, HOME[1] + 1, 24, 18]], solids = [...roots(), [SHOP[0], SHOP[1], 32, 14]];
/** your house stands wherever you put it. The shade around its roots is part of the ground, so that is painted again */
export const setHome = (x, y) => { HOME[0] = x; HOME[1] = y; roots().forEach((q, i) => { solids[i] = q; }); }; let shadeAt = '400,340';
/** can something with this box stand here? left, top, right, bottom */
export const roomFor = ([l, t, r, b], wetToo) => { for (const [x, y] of [[l, t], [r, t], [l, b], [r, b], [(l + r) / 2, b]]) if (!land(x, y + 5) || !land(x, y - 5) || !wetToo && pond(x, y) < 1.24) return false; if (r > HOME[0] - 28 && l < HOME[0] + 28 && b > HOME[1] - 10 && t < HOME[1] + 32) return false; if (l < SHOP[0] + 36 && r > SHOP[0] - 36 && b > SHOP[1] - 18 && t < SHOP[1] + 26) return false; return !solids.some(([x, y, w, d]) => l < x + w && r > x - w && t < y && b > y - d); };
export const hit = (list, x, y) => list.some(([a, b, w, d]) => Math.abs(x - a) < w + 5 && y > b - d - 1 && y < b + 4);
export const blocked = (x, y, yard) => { if (!land(x, y + 8) || !land(x - 9, y) || !land(x + 9, y) || !land(x, y - 10)) return true; if (pond(x, y) < 1.24 && !yard.some(f => onDock(f, x, y))) return true; return hit(solids, x, y) || yard.some(f => solidAt(f, x, y)); };

const RC = {}, rgb2 = k => RC[k] || (RC[k] = rgb(k));
// ---- small ground pieces
const shore = [0, 1, 2].map(k => art(20, 10, 4, g => cel(g, ell(0, -2, 7 - k, 5 - k * .7), ['#b9b0b4', '#a8a0aa', '#c9c0be'][k], 1.4, 4)));
export const pad = [0, 1, 2].map(k => art(30, 14, 7, g => { const p = P('M0 0L11 -3C11 5 5 6.4 0 6.4C-7 6.4 -11 3.4 -11 0C-11 -3.6 -6 -6.4 0 -6.4C4 -6.4 8 -5.6 10 -4Z'); cel(g, p, '#6db36a', 1, 5); line(g, 'M0 0L-7 -3M0 0L-6 3M0 0L1 5M0 0L3 -5', '#4c9458', .7); if (k) { const c = ramp(k === 1 ? '#f7a8c0' : '#fff0c8'); for (const a of [-2.8, -.34, -2.2, -.94, -1.57]) { g.save(); g.translate(-1, -2); g.rotate(a); cel(g, P('M0 0C2.6 -2.6 5.4 -2 7.4 0C5.4 2 2.6 2.6 0 0Z'), c, .6, 2); g.restore(); } fill(g, ell(-1, -3, 1.6), '#ffd266'); } }));
export const dock = art(38, 4, 40, g => { for (const x of [-13, 13]) for (const y of [4, 36]) cel(g, rr(x - 2.4, y - 5, 4.8, 9, 1.4), '#8f5a40', .8); for (let i = 0; i < 7; i++) cel(g, rr(-15, i * 5.4, 30, 5.2, 1), i % 2 ? '#d9a066' : '#cf9560', .9); });
export const plankS = art(12, 18, 16, g => cel(g, rr(-4.4, -15, 8.8, 29, 1.2), '#cf9560', 1.1, 3));
export const cloud = [60, 84, 46].map((w, k) => art(w + 20, w * .5, 6, g => { const p = new Path2D(); for (const [x, y, r] of [[-.36, -.1, .15], [-.18, -.2, .2], [.06, -.24, .24], [.28, -.15, .18], [.42, -.07, .11], [-.44, -.05, .09], [0, -.08, .2]]) p.addPath(ell(x * w, y * w, r * w, r * w * .86)); g.save(); g.beginPath(); g.rect(-w, -w, w * 2, w); g.clip(); cel(g, p, ['#a8c4e0', '#cfe2f2', '#f4faff', '#ffffff', '#ffffff'], 3, 0); g.restore(); }, { dark: .84 }));

/** where the stones around the first pond lie */ let rim0 = null; export const rimStones = () => rim0 || (rim0 = Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283; let r = 20; while (r < 100 && pond0(575 + Math.cos(a) * r, 305 + Math.sin(a) * r * .55) < 1) r++; return [575 + Math.cos(a) * r, 305 + Math.sin(a) * r * .55 + 3]; }));
/** rocks under an island: each one is lit from the top left. [shade, 0 dark to 1 light] */
export const cliff = (x, y, j, dep, u, seed = 0) => { const fx = x / 30, fy = y / 19, ci = Math.floor(fx), cj = Math.floor(fy); let d1 = 9, d2 = 9, bx = 0, by = 0, id = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = ci + a + .15 + hash(ci + a, cj + b + seed) * .7, r = cj + b + .15 + hash(ci + a + 99, cj + b) * .7, e = Math.hypot(q - fx, r - fy); if (e < d1) { d2 = d1; d1 = e; bx = fx - q; by = fy - r; id = hash(ci + a, cj + b + 50); } else if (e < d2) d2 = e; }
  const e = d2 - d1; return .74 - j / dep * .5 - u * .1 + (id - .5) * .16 + (e < .05 ? -.26 : e < .13 && bx + by * 1.6 < 0 ? .12 : -bx * .2 - by * .42) + (noise(x * .18, y * .18) - .5) * .12 + (Math.sin(y * 1.1 + noise(x * .07, y * .03) * 9) > .8 ? -.05 : 0) + (hash(x * Z | 0, y * Z | 0) - .5) * .05; };
/** is it land? One answer for every dot, worked out once */
export const mask = (w, h, land) => { const m = new Uint8Array(w * h); for (let py = 0; py < h; py += 2) for (let px = 0; px < w; px += 2) { const v = land(px / Z + .25, py / Z + .25) ? 1 : 0; if (v) { const o = py * w + px; m[o] = m[o + 1] = m[o + w] = m[o + w + 1] = 1; } } return m; };
/** how close this dot is to the edge: 0 no, 1 right on it, 2 near it, 3 near the front edge */
export const rim = (m, w, o) => !m[o - 3 * w] || !m[o - 3] || !m[o + 3] ? 1 : !m[o + 3 * w] ? 1 : !m[o + 9 * w] ? 3 : !m[o - 8 * w] || !m[o - 7] || !m[o + 7] ? 2 : 0;
export const GRASS = ['#6aa858', '#82ba60', '#9aca6a', '#b6da7c'];
/** grass that moves in the wind: [x, y, picture] */
export const blades = [], blooms = []; /** flowers in the grass: [x, y, picture]. You can take them away, see wildf.js */ export const wild = [];
let G;
export function ground() {
  if (G && shadeAt !== HOME + '' && !ground.hold) { G = null; blades.length = blooms.length = 0; } if (G) return G; shadeAt = HOME + ''; const [HX, HY] = HOME, w = W * Z, h = H * Z, c = mk(w, h), g = c.getContext('2d'), I = g.createImageData(w, h), d = I.data, bot = new Float32Array(w), m = mask(w, h, (x, y) => land(X0 + x, y));
  for (let px = 0; px < w; px++) { let b = -1; for (let py = h - 1; py > 400; py--) if (m[py * w + px]) { b = py / Z; break; } bot[px] = b; }
  const ROCK = blend(['#4c3a60', '#5a4468', '#75566f', '#936c76', '#b58a80', '#d8ae90', '#f0cfa8'], 14), lawn = turf(GRASS), WAT = water(['#4590b8', '#5cb0cc', '#7fcbd8', '#b4e8e4']);
  for (let py = 100, o = py * w * 4; py < h; py++) for (let px = 0; px < w; px++, o += 4) {
    const x = X0 + px / Z, y = py / Z, i = o >> 2; let q = null;
    if (m[i]) { const p = Math.abs(x - 575) < 110 && Math.abs(y - 305) < 80 ? pond0(x, y) : 9, e = rim(m, w, i);
      if (p < 1.05) { q = p > .95 ? rgb2('#d8c4a4') : WAT(x, y, Math.max(0, Math.min(1, p)), pond0(x, y - 6) > .95 ? -.3 : p > .86 ? .16 : 0); }
      else { const home = Math.abs(x - HX) < 128 && y > HY - 22 && y < HY + 32 ? Math.max(0, 1 - Math.hypot((x - HX) / 120, (y - HY + 2) / 24)) * .3 : 0; q = lawn(px, py, x, y, (e === 1 ? .34 : e === 2 ? .13 : e === 3 ? .1 : 0) - home - (p < 1.6 ? (1.6 - p) * .22 : 0)); } }
    else { const b = bot[px]; if (b > 0 && y > b) { const j = y - b, u = (x - CX) / RX, dep = (84 + noise(x * .035, 3) * 78) * Math.sqrt(Math.max(0, 1 - u * u)) + 6, k = 4 + noise(x * .35, 1) * 8 + hash(px >> 1, 5) * 4.5; if (j < k) q = lawn(px, py, x, y, .2 - j / k * .62); else if (j < dep) q = at(ROCK, cliff(x, y, j, dep, u) - (j < k + 5 ? .2 * (1 - (j - k) / 5) : 0)); } }
    if (!q) continue; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }
  g.putImageData(I, 0, 0);
  const T = clumps('#4e8a4c', '#6aa856', '#c0e084'), S = small(), ok = (x, y) => land(x, y + 9) && land(x, y - 8) && land(x + 11, y) && land(x - 11, y) && pond0(x, y) > 1.42 && !(Math.abs(x - HX) < 118 && y < HY + 12 && y > HY - 140), all = [];
  const more = Math.round((W * H) / 688000 * 10) / 10, SY = v => size ? 80 + v * (H - 270) : 170 + v * 510;
  for (let i = 0; i < 520 * more; i++) { const x = X0 + hash(i, 1) * W, y = SY(hash(i, 2)); if (ok(x, y) && noise(x * .024 + 31, y * .032) > .42) blades.push([x, y, T[i % 3]]); }
  for (let i = 0; i < 46 * more; i++) { const X = X0 + hash(i, 5) * W, Y = SY(hash(i, 6)), k = i % 4; for (let j = 0; j < 3 + hash(i, 7) * 5; j++) { const x = X + (hash(i, j + 20) - .5) * 56, y = Y + (hash(i, j + 40) - .5) * 34; if (ok(x, y) && k < 2 && j % 2 === 0) blooms.push([x, y, 6]); if (ok(x, y)) all.push([y, k < 2 ? S.daisy[(i + (j > 3)) % 4] : k === 2 ? S.clover : j % 2 ? S.leaf : S.clover, x]); } }
  for (let i = 0; i < 40 * more; i++) { const x = X0 + hash(i, 8) * W, y = SY(hash(i, 9)); if (ok(x, y)) all.push([y, S.pebble[i % 3], x]); }
  wild.length = 0; all.sort((a, b) => a[0] - b[0]).forEach(([y, s, x]) => S.daisy.includes(s) || s === S.clover || s === S.leaf ? wild.push([x, y, s]) : put(g, s, x - X0, y));
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; let r = 20; while (r < 100 && pond0(575 + Math.cos(a) * r, 305 + Math.sin(a) * r * .55) < 1) r++; const x = 575 + Math.cos(a) * r, y = 305 + Math.sin(a) * r * .55; if (Math.abs(x - 575) < 18 && y > 305) continue; put(g, shore[i % 3], x - X0, y + 3); if (i % 4 === 0) put(g, T[i % 3], x + 6 - X0, y + 6); }
  return G = c;
}
/** things to find on the ground today */
export const finds = (day, hidden = () => false, wave = 0) => { const o = []; for (let i = 0; o.length < 9 + size && i < 900; i++) { const x = X0 + 60 + hash(i, day + wave * 7) * (W - 120), y = 200 + hash(i, day + 1 + wave * 7) * (H - 420); if (hidden(x, y) || blocked(x, y, []) || blocked(x, y + 14, []) || (Math.abs(x - HOME[0]) < 130 && y < HOME[1] + 16 && y > HOME[1] - 250) || Math.hypot(SHOP[0] - x, SHOP[1] - y) < 60 || o.some(p => Math.hypot(p.x - x, p.y - y) < 60)) continue; o.push({ id: day + (wave ? 'w' + wave : '') + '-' + i, x, y, k: (wave ? ['wood', 'stone', 'wood', 'stone', 'shell', 'wood', 'stone', 'wood', 'stone', 'wood', 'stone', 'wood'] : ['wood', 'wood', 'stone', 'wood', 'stone', 'shell', 'wood', 'stone', 'shell', 'wood', 'wood', 'stone'])[o.length] }); } return o; };
