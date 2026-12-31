// The island: its ground, what stands where, and what you can't walk through.
import { Z, art, cel, fill, line, ell, rr, P, ramp, mix, hash, noise, mk, rgb, put, disc } from './draw.js';
import { solidAt } from './yard.js';
export const W = 800, H = 860, HOME = [400, 340];
const CX = 400, CY = 420, RX = 365, RY = 255;
export const land = (x, y) => ((x - CX) / RX) ** 2 + ((y - CY) / RY) ** 2 + (noise(x * .011 + 3, y * .011) - .5) * .2 < 1;
export const pond = (x, y) => ((x - 575) / 66) ** 2 + ((y - 305) / 35) ** 2 + (noise(x * .05, y * .07) - .5) * .3;

// the trader's spot. Everything else outside is placed by the players (see yard.js)
export const SHOP = [662, 482];
const solids = [[HOME[0] - 46, HOME[1] - 2, 34, 24], [HOME[0] + 46, HOME[1] - 2, 34, 24], [HOME[0], HOME[1] - 12, 30, 16], [HOME[0] - 24, HOME[1] + 1, 8, 7], [HOME[0] + 24, HOME[1] + 1, 8, 7], [HOME[0], HOME[1] - 26, 60, 112], [HOME[0] - 90, HOME[1] + 1, 24, 18], [HOME[0] + 90, HOME[1] + 1, 24, 18], [SHOP[0], SHOP[1], 32, 14]];
/** can something with this box stand here? left, top, right, bottom */
export const roomFor = ([l, t, r, b]) => { for (const [x, y] of [[l, t], [r, t], [l, b], [r, b], [(l + r) / 2, b]]) if (!land(x, y + 5) || !land(x, y - 5) || pond(x, y) < 1.24) return false; if (l < 595 && r > 555 && b > 322 && t < 374) return false; if (r > 372 && l < 428 && b > 330 && t < 372) return false; if (l < SHOP[0] + 36 && r > SHOP[0] - 36 && b > SHOP[1] - 18 && t < SHOP[1] + 26) return false; return !solids.some(([x, y, w, d]) => l < x + w && r > x - w && t < y && b > y - d); };
export const hit = (list, x, y) => list.some(([a, b, w, d]) => Math.abs(x - a) < w + 5 && y > b - d - 1 && y < b + 4);
export const blocked = (x, y, yard) => { if (!land(x, y + 8) || !land(x - 9, y) || !land(x + 9, y) || !land(x, y - 10)) return true; if (pond(x, y) < 1.24 && !(Math.abs(x - 575) < 9 && y > 332)) return true; return hit(solids, x, y) || yard.some(f => solidAt(f, x, y)); };

// ---- small ground pieces
const tufts = [0, 1, 2].map(k => art(14, 9, 2, g => { const c = ['#5f9e5a', '#a8d67e', '#6fae60'][k]; for (const [x, h, b] of [[-3, 4, -1], [0, 6.4, 0], [3, 4.4, 1]]) line(g, `M${x * .6} 0Q${x * .7} ${-h * .6} ${x + b} ${-h}`, c, 1.3); }, { line: false }));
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
      else { const n = noise(x * .022, y * .028) * .62 + noise(x * .075 + 4, y * .09) * .38; k = pk(GRASS, n * 1.25 - .12); if (!land(x, y - 3) || !land(x - 2.5, y) || !land(x + 2.5, y)) k = '#c4e69a'; else if (!land(x, y + 3)) k = '#c4e69a'; } }
    else { const b = bot[px]; if (b > 0 && y > b) { const j = y - b, u = (x - CX) / RX, dep = (84 + noise(x * .035, 3) * 78) * Math.sqrt(Math.max(0, 1 - u * u)) + 6; if (j < 5 + noise(x * .35, 1) * 9) k = j < 1.4 ? '#8fc672' : j < 4 ? '#6da95e' : '#548f58'; else if (j < dep) { // chunky rocks: each one is lit from the top left
        const fx = x / 30, fy = y / 19, ci = Math.floor(fx), cj = Math.floor(fy); let d1 = 9, d2 = 9, bx = 0, by = 0, id = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = ci + a + .15 + hash(ci + a, cj + b) * .7, r = cj + b + .15 + hash(ci + a + 99, cj + b) * .7, e = Math.hypot(q - fx, r - fy); if (e < d1) { d2 = d1; d1 = e; bx = fx - q; by = fy - r; id = hash(ci + a, cj + b + 50); } else if (e < d2) d2 = e; }
        const e = d2 - d1; k = pk(ROCK, .74 - j / dep * .5 - u * .1 + (id - .5) * .16 + (e < .07 ? -.24 : -bx * .18 - by * .42) + (noise(x * .18, y * .18) - .5) * .06); } } }
    if (!k) continue; const q = rc[k] || (rc[k] = rgb(k)); d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }
  g.putImageData(I, 0, 0);
  for (let i = 0; i < 420; i++) { const x = hash(i, 1) * W, y = 170 + hash(i, 2) * 510; if (land(x, y + 8) && land(x, y - 8) && land(x + 10, y) && land(x - 10, y) && pond(x, y) > 1.4 && !(Math.abs(x - 400) < 118 && y < 352)) put(g, tufts[i % 3], x, y); }
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; let r = 20; while (r < 100 && pond(575 + Math.cos(a) * r, 305 + Math.sin(a) * r * .55) < 1) r++; const x = 575 + Math.cos(a) * r, y = 305 + Math.sin(a) * r * .55; if (Math.abs(x - 575) < 18 && y > 305) continue; put(g, shore[i % 3], x, y + 3); }
  return G = c;
}
/** things to find on the ground today */
export const finds = day => { const o = []; for (let i = 0; o.length < 9 && i < 200; i++) { const x = 60 + hash(i, day) * 680, y = 200 + hash(i, day + 1) * 440; if (blocked(x, y, []) || blocked(x, y + 14, []) || (Math.abs(x - 400) < 130 && y < 356) || Math.hypot(SHOP[0] - x, SHOP[1] - y) < 60 || o.some(p => Math.hypot(p.x - x, p.y - y) < 60)) continue; o.push({ id: day + '-' + i, x, y, k: ['wood', 'wood', 'stone', 'wood', 'stone', 'shell', 'wood', 'stone', 'wood'][o.length] }); } return o; };
