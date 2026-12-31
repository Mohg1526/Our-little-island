// The island: its ground, what stands where, and what you can't walk through.
import { Z, art, cel, fill, line, ell, rr, P, ramp, mix, hash, noise, mk, rgb, put, disc } from './draw.js';
import * as T from './things.js';
export const W = 800, H = 860, HOME = [400, 340];
const CX = 400, CY = 420, RX = 365, RY = 255;
export const land = (x, y) => ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 + (noise(x * .011 + 3, y * .011) - .5) * .2 < 1;
const PATHS = [[[400, 344], [402, 450], [396, 590]], [[402, 450], [280, 450], [150, 424], [10, 418]], [[402, 450], [530, 450], [656, 492]], [[402, 420], [480, 396], [575, 362]]];
const pd = (x, y) => { let m = 99; for (const p of PATHS) for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t)); } return m; };
const plaza = (x, y) => ((x - 396) / 60) ** 2 + ((y - 604) / 32) ** 2;
export const pond = (x, y) => ((x - 575) / 66) ** 2 + ((y - 305) / 35) ** 2 + (noise(x * .05, y * .07) - .5) * .3;

// ---- where things are. [kind, x, y, half width, depth] : the last two are the part you bump into
export const BEDS = [{ id: 'a', x: 240, y: 512, n: 4 }, { id: 'b', x: 240, y: 566, n: 4, cost: { coins: 80, wood: 6 } }, { id: 'c', x: 534, y: 528, n: 3, cost: { coins: 160, wood: 10, stone: 6 }, moon: 1 }, { id: 'd', x: 534, y: 582, n: 3, cost: { coins: 300, wood: 16, stone: 12 }, moon: 1 }];
export const plotAt = (b, i) => [b.x - (b.n * 30 + 4) / 2 + 17 + i * 30, b.y];
const apple = [T.tree('apple', 1), T.tree('apple', 5)], pinkT = T.tree('blossom', 2), autumn = T.tree('autumn', 3);
export const THINGS = [
  { k: 'tree', s: apple[0], x: 165, y: 312, hw: 7, d: 6, apple: 1 }, { k: 'tree', s: apple[1], x: 100, y: 352, hw: 7, d: 6, apple: 2 }, { k: 'tree', s: pinkT, x: 676, y: 302, hw: 7, d: 6 }, { k: 'tree', s: autumn, x: 748, y: 404, hw: 7, d: 6 },
  { s: T.well, x: 262, y: 392, hw: 22, d: 14 }, { s: T.mailbox, x: 456, y: 374, hw: 6, d: 4, tag: 'mail' }, { s: T.bench, x: 332, y: 416, hw: 30, d: 10, tag: 'bench' }, { s: T.sign, x: 60, y: 402, hw: 8, d: 4, tag: 'sign' }, { s: T.scarecrow, x: 150, y: 540, hw: 7, d: 5 },
  { s: T.log, x: 342, y: 610, hw: 18, d: 9, tag: 'log' }, { s: T.log, x: 450, y: 610, hw: 18, d: 9, tag: 'log' }, { s: T.fire, x: 396, y: 607, hw: 17, d: 9 }, { s: T.crates, x: 603, y: 494, hw: 15, d: 9 },
  ...[[372, 486], [206, 416], [500, 432], [300, 634], [492, 634], [560, 430]].map(([x, y]) => ({ s: T.lamp, x, y, hw: 4, d: 3, lamp: 1 })),
  ...[[196, 488], [226, 488], [256, 488], [286, 488], [504, 503], [534, 503], [564, 503]].map(([x, y]) => ({ s: T.fence, x, y, hw: 15, d: 4 })),
  ...[[434, 500, '#ff9ab4'], [614, 398, '#fff6ea'], [92, 478, '#b79ae8'], [286, 634, '#ff9ab4'], [524, 640, '#ffd860'], [652, 566, '#fff6ea'], [730, 470, 0], [212, 612, '#ffd860'], [250, 276, 0], [600, 250, 0]].map(([x, y, c], i) => ({ s: T.bush(c, i + 1), x, y, hw: 14, d: 8 })),
  ...[[120, 400, 0], [640, 236, 1], [360, 660, 1], [470, 200, 1], [330, 200, 0]].map(([x, y, k]) => ({ s: T.stone(k), x, y, hw: 8, d: 6 }))];
export const SHOP = [662, 482];
const solids = [...THINGS.map(t => [t.x, t.y, t.hw, t.d]), [HOME[0] - 46, HOME[1] - 2, 34, 24], [HOME[0] + 46, HOME[1] - 2, 34, 24], [HOME[0], HOME[1] - 12, 30, 16], [HOME[0] - 24, HOME[1] + 1, 8, 7], [HOME[0] + 24, HOME[1] + 1, 8, 7], [HOME[0], HOME[1] - 26, 60, 112], [HOME[0] - 90, HOME[1] + 1, 24, 18], [HOME[0] + 90, HOME[1] + 1, 24, 18], [SHOP[0], SHOP[1], 32, 14]];
export const hit = (list, x, y) => list.some(([a, b, w, d]) => Math.abs(x - a) < w + 5 && y > b - d - 1 && y < b + 4);
export const blocked = (x, y, beds) => { if (!land(x, y + 8) || !land(x - 9, y) || !land(x + 9, y) || !land(x, y - 10)) return true; if (pond(x, y) < 1.24 && !(Math.abs(x - 575) < 9 && y > 332)) return true; return hit(solids, x, y) || BEDS.some(b => (beds[b.id] ? Math.abs(x - b.x) < b.n * 15 + 7 && y > b.y - 17 && y < b.y + 14 : Math.abs(x - b.x) < 8 && Math.abs(y - b.y) < 4)); };

// ---- small ground pieces
const tufts = [0, 1, 2].map(k => art(14, 9, 2, g => { const c = ['#5f9e5a', '#a8d67e', '#6fae60'][k]; for (const [x, h, b] of [[-3, 4, -1], [0, 6.4, 0], [3, 4.4, 1]]) line(g, `M${x * .6} 0Q${x * .7} ${-h * .6} ${x + b} ${-h}`, c, 1.3); }, { line: false }));
const posy = ['#fff9ee', '#ffd663', '#ff9fb2', '#b9a0ee', '#8fc8f0'].map(c => art(12, 11, 2, g => { line(g, 'M0 0L0 -4', '#5f9e5a', 1.1); line(g, 'M0 -1L-2.4 -2.6', '#5f9e5a', 1.1); for (let i = 0; i < 5; i++) fill(g, ell(Math.cos(i * 1.257 - 1.57) * 2, -6 + Math.sin(i * 1.257 - 1.57) * 2, 1.5), i > 2 ? mix(c, '#7a5aa0', .16) : c); fill(g, ell(0, -6, 1.1), c === '#ffd663' ? '#e88a3c' : '#f5b740'); }, { dark: .62 }));
const pebble = [0, 1, 2].map(k => art(22, 7, 6, g => cel(g, ell(0, 0, [8.6, 7, 5.6][k], [4.8, 4.2, 3.4][k]), '#cfc0b8', 1.1, 4), { dark: .72 }));
const shore = [0, 1, 2].map(k => art(20, 10, 4, g => cel(g, ell(0, -2, 7 - k, 5 - k * .7), ['#b9b0b4', '#a8a0aa', '#c9c0be'][k], 1.4, 4)));
export const pad = [0, 1, 2].map(k => art(30, 14, 7, g => { const p = P('M0 0L11 -3C11 5 5 6.4 0 6.4C-7 6.4 -11 3.4 -11 0C-11 -3.6 -6 -6.4 0 -6.4C4 -6.4 8 -5.6 10 -4Z'); cel(g, p, '#6db36a', 1, 5); line(g, 'M0 0L-7 -3M0 0L-6 3M0 0L1 5M0 0L3 -5', '#4c9458', .7); if (k) { const c = ramp(k === 1 ? '#f7a8c0' : '#fff0c8'); for (const a of [-2.8, -.34, -2.2, -.94, -1.57]) { g.save(); g.translate(-1, -2); g.rotate(a); cel(g, P('M0 0C2.6 -2.6 5.4 -2 7.4 0C5.4 2 2.6 2.6 0 0Z'), c, .6, 2); g.restore(); } fill(g, ell(-1, -3, 1.6), '#ffd266'); } }));
export const dock = art(38, 4, 40, g => { for (const x of [-13, 13]) for (const y of [4, 36]) cel(g, rr(x - 2.4, y - 5, 4.8, 9, 1.4), '#8f5a40', .8); for (let i = 0; i < 7; i++) cel(g, rr(-15, i * 5.4, 30, 5.2, 1), i % 2 ? '#d9a066' : '#cf9560', .9); });
export const plankS = art(12, 18, 16, g => cel(g, rr(-4.4, -15, 8.8, 29, 1.2), '#cf9560', 1.1, 3));
export const cloud = [60, 84, 46].map((w, k) => art(w + 20, w * .5, 6, g => { const p = new Path2D(); for (const [x, y, r] of [[-.36, -.1, .15], [-.18, -.2, .2], [.06, -.24, .24], [.28, -.15, .18], [.42, -.07, .11], [-.44, -.05, .09], [0, -.08, .2]]) p.addPath(ell(x * w, y * w, r * w, r * w * .86)); g.save(); g.beginPath(); g.rect(-w, -w, w * 2, w); g.clip(); cel(g, p, ['#a8c4e0', '#cfe2f2', '#f4faff', '#ffffff', '#ffffff'], 3, 0); g.restore(); }, { dark: .84 }));

let G;
export function ground() {
  if (G) return G; const w = W * Z, h = H * Z, c = mk(w, h), g = c.getContext('2d'), I = g.createImageData(w, h), d = I.data, rc = {}, bot = new Float32Array(w);
  const step = 3; for (let px = 0; px < w; px++) { let b = -1; for (let y = H - 1; y > 200; y -= .7) if (land(px / Z, y)) { b = y; break; } bot[px] = b; }
  const GRASS = ['#79b368', '#88bf70', '#98ca79', '#a9d585'], ROCK = ['#5a4468', '#75566f', '#936c76', '#b58a80', '#d8ae90', '#f0cfa8'], SAND = ['#dcbd8c', '#e8cf9f', '#f2deb4'], WAT = ['#4f9fc0', '#62b4cc', '#7fcbd8', '#a4e0e2'];
  const pk = (r, l) => r[Math.max(0, Math.min(r.length - 1, Math.floor(l * r.length)))];
  for (let py = 0, o = 0; py < h; py++) for (let px = 0; px < w; px++, o += 4) {
    const x = px / Z, y = py / Z; let k = null; if (y < 120) continue;
    if (land(x, y)) {
      const p = pond(x, y);
      if (p < 1.05) k = p > .93 ? '#c9b8a4' : p > .82 || pond(x, y - 5) > .92 ? '#3d85a8' : pk(WAT, .42 + (noise(x * .05, y * .13) - .5) * 1.1 + (305 - y) * .008);
      else { const q = pd(x, y), e = 13 + (noise(x * .09, y * .09) - .5) * 6, z = plaza(x, y);
        if (z < 1) { const r = Math.floor(Math.sqrt(z) * 5.2), a = (Math.atan2((y - 604) * 1.8, x - 396) + 3.1416) / 6.2832, n = [1, 6, 11, 16, 20, 24][r], f = a * n + r * .37, i = Math.floor(f), u = f - i, v = Math.sqrt(z) * 5.2 - r, b = hash(r, i % n); k = v < .1 || u < .5 / (r + 1) * .22 ? '#9c8c94' : v < .24 ? '#e6dad0' : ['#c9bab6', '#d5c8c0', '#bdaeb0'][b * 3 | 0]; }
        else if (q < e || z < 1.12) k = q > e - 1.6 ? '#bf9f74' : q > e - 3 ? '#dcbd8c' : pk(SAND, noise(x * .07, y * .09) * .9 + .12);
        else { const n = noise(x * .022, y * .028) * .62 + noise(x * .075 + 4, y * .09) * .38; k = pk(GRASS, n * 1.25 - .12); if (!land(x, y - 3) || !land(x - 2.5, y) || !land(x + 2.5, y)) k = '#c4e69a'; else if (!land(x, y + 3)) k = '#c4e69a'; } } }
    else { const b = bot[px]; if (b > 0 && y > b) { const j = y - b, u = (x - CX) / RX, dep = (84 + noise(x * .035, 3) * 78) * Math.sqrt(Math.max(0, 1 - u * u)) + 6; if (j < 5 + noise(x * .35, 1) * 9) k = j < 1.4 ? '#8fc672' : j < 4 ? '#6da95e' : '#548f58'; else if (j < dep) { // chunky rocks: each one is lit from the top left
        const fx = x / 30, fy = y / 19, ci = Math.floor(fx), cj = Math.floor(fy); let d1 = 9, d2 = 9, bx = 0, by = 0, id = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = ci + a + .15 + hash(ci + a, cj + b) * .7, r = cj + b + .15 + hash(ci + a + 99, cj + b) * .7, e = Math.hypot(q - fx, r - fy); if (e < d1) { d2 = d1; d1 = e; bx = fx - q; by = fy - r; id = hash(ci + a, cj + b + 50); } else if (e < d2) d2 = e; }
        const e = d2 - d1; k = pk(ROCK, .74 - j / dep * .5 - u * .1 + (id - .5) * .16 + (e < .07 ? -.24 : -bx * .18 - by * .42) + (noise(x * .18, y * .18) - .5) * .06); } } }
    if (!k) continue; const q = rc[k] || (rc[k] = rgb(k)); d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }
  g.putImageData(I, 0, 0);
  const free = (x, y, m = 20) => land(x, y + 8) && land(x, y - 8) && land(x + 10, y) && land(x - 10, y) && pond(x, y) > 1.4 && pd(x, y) > m && plaza(x, y) > 1.3 && !BEDS.some(b => Math.abs(x - b.x) < b.n * 15 + 12 && Math.abs(y - b.y) < 26) && !(Math.abs(x - 400) < 118 && y < 352);
  for (let i = 0; i < 520; i++) { const x = hash(i, 1) * W, y = 170 + hash(i, 2) * 510, r = pd(x, y); if (r < 9 && land(x, y + 6) && plaza(x, y) > 1.25 && pond(x, y) > 1.5 && i % 2) { put(g, pebble[i % 3], x, y); continue; } if (!free(x, y)) continue; const k = hash(i, 3); if (k < .6) put(g, tufts[i % 3], x, y); else if (k < .92) { const n = 1 + (hash(i, 5) * 3 | 0), cc = hash(i, 4) * 5 | 0; for (let j = 0; j < n; j++) put(g, posy[cc], x + j * 7 - 6, y + (j % 2) * 5); } }
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; let r = 20; while (r < 100 && pond(575 + Math.cos(a) * r, 305 + Math.sin(a) * r * .55) < 1) r++; const x = 575 + Math.cos(a) * r, y = 305 + Math.sin(a) * r * .55; if (Math.abs(x - 575) < 18 && y > 305) continue; put(g, shore[i % 3], x, y + 3); }
  return G = c;
}
/** things to find on the ground today */
export const finds = day => { const o = []; for (let i = 0; o.length < 9 && i < 200; i++) { const x = 60 + hash(i, day) * 680, y = 200 + hash(i, day + 1) * 440; if (blocked(x, y, { a: 1, b: 1, c: 1, d: 1 }) || blocked(x, y + 14, { a: 1, b: 1, c: 1, d: 1 }) || (Math.abs(x - 400) < 130 && y < 356) || THINGS.some(t => Math.abs(t.x - x) < 30 && y > t.y - 30 && y < t.y + 22) || Math.hypot(SHOP[0] - x, SHOP[1] - y) < 60 || BEDS.some(b => Math.abs(b.x - x) < 84 && Math.abs(b.y - y) < 46) || o.some(p => Math.hypot(p.x - x, p.y - y) < 60)) continue; o.push({ id: day + '-' + i, x, y, k: ['wood', 'wood', 'stone', 'wood', 'stone', 'shell', 'wood', 'stone', 'wood'][o.length] }); } return o; };
/** used by the tests: pairs of things whose pictures sit on top of each other */
export const crowded = () => { const b = THINGS.map(t => [t.x - t.s.w / 2 + 4, t.y - t.s.up + 5, t.x + t.s.w / 2 - 4, t.y]), o = []; b.push([SHOP[0] - 48, SHOP[1] - 168, SHOP[0] + 48, SHOP[1]], ...BEDS.map(q => [q.x - q.n * 15, q.y - 15, q.x + q.n * 15, q.y + 10])); b.forEach((p, i) => b.forEach((q, j) => { if (j > i && p[0] < q[2] && q[0] < p[2] && p[1] < q[3] && q[1] < p[3]) { const a = Math.min(p[2], q[2]) - Math.max(p[0], q[0]), c = Math.min(p[3], q[3]) - Math.max(p[1], q[1]); if (a > 6 && c > 6) o.push([i, j, p.map(Math.round), q.map(Math.round)].join(' | ')); } })); return o; };
