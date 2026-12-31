// The two of you. Every look is drawn from the choices below.
import { art, cel, fill, line, inside, ell, bar, rr, P, ramp, mix } from './draw.js';
export const SKIN = ['#fbd9bd', '#f3bf98', '#dda075', '#b9784f', '#8a5439', '#5f3a2b'];
export const HAIR = ['#2e2430', '#5a3a30', '#94593a', '#c98448', '#efc56a', '#d9603f', '#c9c4d4', '#e58aa8', '#6f7fd0', '#4fa39a'];
export const EYES = ['#5a3826', '#8a5a2a', '#3f7f5c', '#3f74b8', '#7a5aa8', '#4a4a58'];
export const CLOTH = ['#5aa79c', '#e07a80', '#f0b050', '#7488d0', '#a878c0', '#78b060', '#e8dcc8', '#4a5274'];
export const STYLES = ['Messy', 'Long', 'Bob', 'Bun', 'Ponytail', 'Curly'], OUTFITS = ['Overalls', 'Dress', 'Jacket', 'Sweater'], EXTRAS = ['Nothing', 'Glasses', 'Flower', 'Straw hat', 'Scarf'];
export const starter = [{ name: '', skin: 1, hair: 1, style: 0, eyes: 0, outfit: 0, cloth: 0, extra: 0 }, { name: '', skin: 0, hair: 2, style: 1, eyes: 2, outfit: 1, cloth: 1, extra: 2 }];
const curls = (g, H, a, r) => a.forEach(([x, y]) => cel(g, ell(x, y, r), H, r * .35, r * .9));
const flower = (g, x, y, k = 1) => { for (let i = 0; i < 5; i++) fill(g, ell(x + Math.cos(i * 1.257) * 2 * k, y + Math.sin(i * 1.257) * 2 * k, 1.5 * k), i > 2 ? '#fffdf0' : '#f6e4dc'); fill(g, ell(x, y, 1.2 * k), '#f5b740'); };

function person(g, L, dir, pose, ph) {
  const S = ramp(SKIN[L.skin]), H = ramp(HAIR[L.hair]), C = ramp(CLOTH[L.cloth]), E = EYES[L.eyes], cream = ramp('#f6ead2'), shoe = ramp('#8a5a48'), st = L.style, of = L.outfit;
  const walk = pose === 'walk', sw = walk ? Math.sin(ph) : 0, cw = walk ? Math.cos(ph) : 0, up = walk ? Math.abs(cw) * 1.3 : pose === 'in' ? .5 : 0, sit = pose === 'sit', use = pose === 'use', dn = sit ? -3 : 0;
  const pants = of === 0 ? C : of === 2 ? ramp('#5a6490') : of === 3 ? ramp('#8a6a5c') : ramp('#f3dccb'), sleeve = of === 0 ? cream : of === 1 ? cream : C, long = st === 1, far = r => [r[0], mix(r[1], '#4a2c6c', .2), r[1], r[2], r[3]];
  g.save(); const Y = -up - dn * 0;
  const arm = (x0, y0, x1, y1, r) => { cel(g, ell(x1, y1 + .6, 2.1, 2), S, .7); cel(g, bar(x0, y0, x1, y1 - .6, 4.9, 4.4), r, 1.1); line(g, `M${x1 - 1.7} ${y1 - .4}L${x1 + 1.7} ${y1 - .4}`, r[1], .7); };
  const cape = (d) => { if (long) cel(g, P(d === 2 ? 'M1 -39C-10 -40 -13.5 -30 -13 -20C-13 -13 -11.5 -9 -7.5 -8.4C-3.5 -8.6 -2 -15 -1.6 -24Z' : 'M-10.8 -31C-13.6 -22 -13 -13 -11 -8.6C-7 -6.6 7 -6.6 11 -8.6C13 -13 13.6 -22 10.8 -31Z'), H, 1.6, dir === 1 ? 17 : 8);
    if (st === 2) cel(g, P(d === 2 ? 'M1 -39C-10 -40 -13 -32 -12.4 -23C-12 -18 -9 -16.6 -5 -17.4L-1 -26Z' : 'M-10.6 -31C-12.8 -25 -12.6 -19 -11 -16.8C-6 -15 6 -15 11 -16.8C12.6 -19 12.8 -25 10.6 -31Z'), H, 1.5, dir === 1 ? 14 : 7);
    if (st === 4) { if (d === 2) { cel(g, P('M-8 -36C-15 -37 -18 -28 -16.5 -19C-16 -15 -14 -13 -13 -12.4C-11 -17 -10 -24 -7 -29Z'), H, 1.4, 5); fill(g, ell(-9.4, -34.4, 1.8, 2.4), CLOTH[L.cloth]); } else if (d === 0) cel(g, P('M7 -37C15 -38 17 -28 14.6 -18C12 -20 11 -26 8 -30Z'), H, 1.3, 4); } };
  // ---- hair hanging behind the body
  if (dir !== 1) { g.translate(0, Y); cape(dir); g.translate(0, -Y); }
  // ---- legs
  if (dir === 2) for (const n of [-1, 1]) { const a = sit ? .9 : sw * n * .62, li = walk ? Math.max(0, cw * n) * 2.6 : 0, r = n < 0 ? far(pants) : pants, fx = Math.sin(a) * 9 + .2, fy = sit ? -3 : -1.8 - li; cel(g, bar(0, -11, fx, fy - 1, 5.6, 4.8), r, 1.1); cel(g, P(`M${fx - 2.6} ${fy - 1.8}C${fx - 3} ${fy + 1.9} ${fx - 1} ${fy + 1.9} ${fx + 4.6} ${fy + 1.8}C${fx + 5.4} ${fy - .4} ${fx + 2.6} ${fy - 1.8} ${fx + 2} ${fy - 2.4}Z`), n < 0 ? far(shoe) : shoe, .8); }
  else for (const n of [-1, 1]) { const li = walk ? Math.max(0, sw * n) * 2.8 : 0, y = -1.7 - li, k = sit ? 1.6 : 0; cel(g, bar(n * 3, -11, n * (3.2 + k * .3), y - 1, 5.6, 5), pants, 1); if (sit) cel(g, ell(n * 3.4, -8.5, 3, 2.6), pants, .8, 2.4); cel(g, ell(n * 3.5, y, 3.4, 2.2 + (dir === 0 ? .2 : 0)), shoe, .8, 2.6); }
  g.translate(0, Y);
  // ---- body
  const body = dir === 2 ? P('M-4.7 -19.4C-5.9 -14 -5.7 -10.5 -5.3 -7.6L5.2 -7.6C5.8 -11 5.6 -16 4.5 -19.4C2.4 -21.4 -2.6 -21.4 -4.7 -19.4Z') : P('M-6.3 -19.6C-7.3 -15 -7 -10.5 -6.7 -7.6L6.7 -7.6C7 -10.5 7.3 -15 6.3 -19.6C3 -21.6 -3 -21.6 -6.3 -19.6Z');
  if (dir === 2) { const a = use ? 1.15 : sit ? .8 : sw * .75; arm(.6, -17.2, .6 + Math.sin(a) * 8, -17.2 + Math.cos(a) * 7.6, far(sleeve)); }
  cel(g, body, of === 0 || of === 1 ? cream : C, 1.5, 6);
  if (of === 0) { inside(g, body, () => { cel(g, P(dir === 2 ? 'M-6 -13L6 -13L6 -5L-6 -5Z' : 'M-8 -11.4L-4.6 -12.4L-4.4 -16.4L4.4 -16.4L4.6 -12.4L8 -11.4L8 -5L-8 -5Z'), C, 1.4, 7); for (const n of dir === 2 ? [.4] : [-3.6, 3.6]) line(g, `M${n} -21L${n} -15.6`, C[2], 1.7); }); if (dir === 0) { fill(g, ell(-3.6, -15.4, .8), '#ffe08a'); fill(g, ell(3.6, -15.4, .8), '#ffe08a'); cel(g, rr(-2.2, -13.4, 4.4, 3.4, .9), [C[0], C[1], C[1], C[2], C[3]], .4); } }
  if (of === 1) { const k = dir === 2; const sk = P(k ? 'M-4.4 -15C-6 -11 -7.8 -7 -8.4 -4.6C-4 -2.8 4 -2.8 8 -4.6C7.4 -7 6 -11 4.6 -15Z' : 'M-5.6 -15.4C-7.4 -11 -9.4 -7 -10 -4.6C-5 -2.4 5 -2.4 10 -4.6C9.4 -7 7.4 -11 5.6 -15.4Z'); cel(g, sk, C, 1.8, 8); inside(g, sk, () => { for (const x of [-5, -1.6, 2, 5.4]) line(g, `M${x * .5} -11L${x * 1.2} -2`, C[1], .8); line(g, k ? 'M-9 -5.2C-4 -3.4 4 -3.4 9 -5.2' : 'M-11 -5.4C-5 -3.2 5 -3.2 11 -5.4', '#fff3df', 1.1); }); for (const n of k ? [0] : [-3.4, 3.4]) line(g, `M${n} -20.4L${n * .9} -14.8`, C[2], 1.9); if (dir === 0) { fill(g, P('M-4 -20.6C-3 -17.6 -1 -17.4 0 -19C1 -17.4 3 -17.6 4 -20.6Z'), '#fffaf0'); fill(g, ell(0, -18.2, .8), C[2]); } }
  if (of === 2 && dir !== 1) { const x = dir === 2 ? 2 : 0; inside(g, body, () => { fill(g, P(`M${x - 2.4} -22L${x + 2.4} -22L${x + 3} -6L${x - 3} -6Z`), '#f6ead2'); line(g, `M${x - 2.6} -21L${x - 3} -6`, C[1], .9); line(g, `M${x + 2.6} -21L${x + 3} -6`, C[1], .9); }); }
  if (of === 3) inside(g, body, () => { line(g, 'M-8 -8.4L8 -8.4', C[1], 1.8); if (dir !== 1) { for (let i = -3; i < 4; i++) fill(g, ell(i * 2.6, -14.4, .8), C[4]); line(g, 'M-8 -16.6L8 -16.6', C[3], .8); line(g, 'M-8 -12.2L8 -12.2', C[3], .8); } });
  if (dir === 2) { const a = use ? 1.25 : sit ? .75 : -sw * .75; arm(-.6, -17, -.6 + Math.sin(a) * 8.2, -17 + Math.cos(a) * 7.8, sleeve); }
  // ---- front or back arms
  if (dir !== 2) for (const n of [-1, 1]) use ? (dir === 0 ? arm(n * 6.6, -17, n * 3, -11.4, sleeve) : arm(n * 6.6, -17, n * 7.4, -13, sleeve)) : sit ? arm(n * 6.8, -17, n * 5.2, -9.4, sleeve) : arm(n * 6.9, -17.4, n * 8.6, -10.2 + sw * n * 1.7, sleeve);
  if (L.extra === 4) { cel(g, ell(dir === 2 ? .4 : 0, -20, dir === 2 ? 5.6 : 6.8, 2.6), '#e8a848', .9, 3); if (dir !== 1) cel(g, bar(dir === 2 ? -3 : 3.4, -19, dir === 2 ? -6 : 4.4, -12.4, 3, 3.4), '#e8a848', .8); }
  // ---- hair down the back, over the body
  if (dir === 1) { if (long || st === 2) cape(0); }
  // ---- head
  if (dir === 2) {
    cel(g, P('M-8 -30.5C-8.6 -24 -5 -20.4 1 -20.2C6 -20.2 8.6 -22.8 8.9 -25.8C10.2 -26.2 10.2 -27.7 9 -28.6C9.4 -38 -8 -38.4 -8 -30.5Z'), S, 1.1);
    pose === 'blink' ? line(g, 'M3.4 -26.2Q5 -25.2 6.6 -26.2', H[0], .8) : (fill(g, ell(5.1, -27, 1.45, 2.5), '#2c1c30'), fill(g, ell(5.2, -26.1, 1.05, 1.5), E), fill(g, ell(4.7, -28.1, .65, .75), '#fff'), fill(g, ell(5.6, -25.6, .4), '#ffffff'));
    line(g, 'M3.4 -31.2Q5 -32 6.6 -31.4', H[1], .7); fill(g, ell(3.4, -23.7, 1.7, .95), mix(SKIN[L.skin], '#f0606c', .42)); line(g, 'M5.8 -22.9Q6.8 -22.3 7.6 -23', S[0], .65); cel(g, ell(-1.8, -26.4, 1.7, 2.1), S, .5);
  } else if (dir === 0) {
    cel(g, ell(-9.2, -27, 1.8, 2.2), S, .5); cel(g, ell(9.2, -27, 1.8, 2.2), S, .5); cel(g, P('M-9.2 -31C-9.8 -24 -6 -20.2 0 -20C6 -20.2 9.8 -24 9.2 -31C9.2 -38.6 -9.2 -38.6 -9.2 -31Z'), S, 1.1);
    for (const n of [-1, 1]) { const x = n * 4.1; if (pose === 'blink') line(g, `M${x - 1.6} -26.4Q${x} -25.2 ${x + 1.6} -26.4`, H[0], .8); else { fill(g, ell(x, -27, 1.65, 2.55), '#2c1c30'); fill(g, ell(x, -26, 1.2, 1.5), E); fill(g, ell(x - .5, -28.1, .72, .8), '#fff'); fill(g, ell(x + .6, -25.4, .42), '#ffffff'); if (L.outfit === 1 || long || st === 3) line(g, `M${x + n * 1.3} -28.8L${x + n * 2.3} -29.5`, '#2c1c30', .7); } line(g, `M${x - 1.5} ${-31.3 + (n < 0 ? .2 : -.1)}Q${x} -32 ${x + 1.5} ${-31.3 + (n < 0 ? -.1 : .2)}`, H[1], .7); fill(g, ell(n * 6.4, -23.8, 1.7, .95), mix(SKIN[L.skin], '#f0606c', .42)); }
    line(g, 'M-1.2 -22.9Q0 -22 1.2 -22.9', S[0], .7);
  }
  // ---- hair on top
  const shine = (d) => line(g, d, H[3], 1.3);
  if (dir === 1) { if (st === 5) { curls(g, H, [[-8, -24], [8, -24], [-3, -21.5], [3, -21.5], [-10, -30], [10, -30], [-5, -26], [5, -26], [0, -25], [-8, -36], [8, -36], [-5, -31], [5, -31], [0, -33], [0, -40], [-4, -38.5], [4, -38.5]], 4.4); } else { const bk = P(long || st === 2 ? 'M-11 -26C-13 -37 -7 -42 0 -41.8C7 -42 13 -37 11 -26C10.6 -20 10.4 -18 9.6 -15L-9.6 -15C-10.4 -18 -10.6 -20 -11 -26Z' : 'M-10.6 -25C-13 -37 -7 -42 0 -41.8C7 -42 13 -37 10.6 -25C9.6 -20.4 6 -19.4 4.4 -18.8L2.4 -20.4L0 -18.4L-2.4 -20.4L-4.4 -18.8C-6 -19.4 -9.6 -20.4 -10.6 -25Z'); cel(g, bk, H, 1.6, 15); line(g, 'M-6.6 -36.4Q-1 -39.6 5 -37', H[3], 1.3); line(g, 'M-4 -30Q-4.6 -25 -3.6 -21', H[1], .8); line(g, 'M3.6 -31Q4.4 -26 3.4 -21', H[1], .8); if (st === 4) { cel(g, P('M-3 -36C-6 -28 -5 -18 -1.4 -12C2.6 -15 6 -27 3 -36Z'), H, 1.3, 4); cel(g, ell(0, -35.4, 3.6, 1.8), CLOTH[L.cloth], .6); } if (st === 3) { cel(g, ell(0, -43.4, 5.6, 5), H, 1.4, 4); line(g, 'M-3 -44.6Q0 -47 3.4 -44.4', H[1], .8); cel(g, ell(0, -39.6, 4.2, 1.5), CLOTH[L.cloth], .5); } } }
  else if (dir === 2) {
    if (st === 3) { cel(g, ell(-6.4, -42.4, 5.4, 4.9), H, 1.4, 4); line(g, 'M-9 -43.4Q-6 -46 -3 -43', H[1], .8); }
    if (st === 5) curls(g, H, [[-7, -23], [-10, -28], [-5.4, -28], [-10.4, -34], [-6, -33], [-7, -39], [-1, -34], [-2, -41], [3, -39.6], [3.4, -34.6], [7, -36.4], [7.6, -32.6]], 4.1);
    else { const t = P(long || st === 2 || st === 4 || st === 3 ? 'M9.6 -29.4C11.4 -37 5 -42 -2 -41.6C-10.6 -41 -13 -33 -11.2 -24.6C-9 -21.6 -5.4 -21.4 -3.6 -24.4C-3 -27 -1.4 -29.8 1.6 -31.6C4.6 -31 8 -30.6 9.6 -29.4Z' : 'M9.8 -28.4C11.6 -36 7.4 -40 3.6 -41L4.6 -43.6L-.4 -41.8L-3.6 -43.4L-4.6 -41C-12 -39.4 -13 -31 -11 -25L-12.4 -22.6L-8.6 -22.4L-6.8 -20.6L-4.6 -23.8L-3.4 -27.2L-1.6 -25.2L-.8 -30L2.6 -28.6L3.4 -31.6L6.6 -28.8L7.4 -31Z'); cel(g, t, H, 1.5, 9); shine('M-7.4 -36Q-2 -39.6 4 -37.6'); line(g, 'M-6 -32Q-7.4 -28 -6.6 -24.6', H[1], .8); }
  } else {
    if (st === 3) { cel(g, ell(0, -44, 5.8, 5), H, 1.4, 4); line(g, 'M-3 -45Q0 -47.6 3.6 -44.8', H[1], .8); }
    if (st === 5) curls(g, H, [[-10, -25.6], [10, -25.6], [-11, -31], [11, -31], [-9, -36.4], [9, -36.4], [-5, -40.4], [5, -40.4], [0, -41.6], [-6, -34.4], [6, -34.4], [-1.6, -35.6], [2.6, -36]], 4.1);
    else { const t = st === 0 ? P('M-10.4 -24.6C-13.4 -35 -9 -39.6 -5.4 -41L-6 -43.8L-1.4 -41.8L2 -44.4L3.2 -41.6C10 -40.4 13.2 -35 10.4 -24.6L8.8 -28.8L7.2 -26.8L5.6 -31.6L2.2 -28.6L.6 -32.4L-2.8 -28L-4.4 -32L-7.4 -27.4L-8.6 -29.6Z') : P('M-10.6 -21.6C-13.6 -36 -7 -41.8 0 -41.6C7 -41.8 13.6 -36 10.6 -21.6C9.8 -24 9.2 -27 8.4 -29.8C5 -30.6 2.2 -33 1 -36.4C-.8 -33 -4.6 -30.4 -8.4 -29.4C-9.2 -27 -9.8 -24 -10.6 -21.6Z'); cel(g, t, H, 1.5, 9); shine('M-7 -35.8Q-3 -39.4 2 -38.4'); line(g, 'M5.6 -38Q8.4 -35.4 9 -31', H[1], .8); line(g, 'M-2.4 -40.6Q0 -39 .8 -36.8', H[1], .7); }
  }
  // ---- little extras
  if (L.extra === 1 && dir !== 1) { if (dir === 0) { for (const n of [-1, 1]) line(g, ell(n * 4.2, -26.8, 3.1, 3), '#5a3a48', .8); line(g, 'M-1.2 -27.2Q0 -28 1.2 -27.2', '#5a3a48', .8); } else { line(g, ell(5, -26.8, 2.8, 3), '#5a3a48', .8); line(g, 'M2.2 -27.4L-1.6 -28', '#5a3a48', .8); } }
  if (L.extra === 2) { if (dir === 0) flower(g, 8, -35.4, 1.25); else if (dir === 2) flower(g, -2.4, -34.4, 1.2); else flower(g, -8, -35.4, 1.15); }
  if (L.extra === 3) { const h = ramp('#efc878'); cel(g, ell(dir === 2 ? -.6 : 0, -35.4, 15.4, 4.4), h, 1.3, 7); const t = P('M-8.4 -36C-8.6 -44 -4 -46.6 0 -46.4C4 -46.6 8.6 -44 8.4 -36C4 -34 -4 -34 -8.4 -36Z'); g.save(); if (dir === 2) g.translate(-.8, 0); cel(g, t, h, 1.6, 7); inside(g, t, () => { line(g, 'M-9 -37.4C-4 -35.4 4 -35.4 9 -37.4', CLOTH[L.cloth], 2.8); line(g, 'M-6 -42Q0 -40 6 -42', h[1], .6); }); g.restore(); line(g, 'M-13 -35Q-7 -32.4 0 -32.2', h[1], .7); }
  g.restore();
}
const cache = new Map();
/** a frame of someone. dir: 0 front, 1 back, 2 right, 3 left */
export function frame(L, dir, pose = 'stand', n = 0) {
  const k = [L.skin, L.hair, L.style, L.eyes, L.outfit, L.cloth, L.extra, dir === 3 ? 2 : dir, pose, n].join(); let s = cache.get(k);
  if (!s) { if (cache.size > 400) cache.clear(); s = art(40, 52, 4, g => person(g, L, dir === 3 ? 2 : dir, pose, n / 8 * Math.PI * 2)); cache.set(k, s); }
  return s;
}
