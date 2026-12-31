// The two of you. Every look is drawn from the choices below.
import { HATS, TOPS, GEAR, EXTRA_MORE, SHOES, lift, tail } from './wear.js';
import { art, cel, fill, line, inside, ell, bar, rr, P, ramp, mix } from './draw.js';
export const SKIN = ['#fbd9bd', '#f3bf98', '#dda075', '#b9784f', '#8a5439', '#5f3a2b'];
export const HAIR = ['#2e2430', '#5a3a30', '#94593a', '#c98448', '#efc56a', '#d9603f', '#c9c4d4', '#e58aa8', '#6f7fd0', '#4fa39a'];
export const EYES = ['#5a3826', '#8a5a2a', '#3f7f5c', '#3f74b8', '#7a5aa8', '#4a4a58'];
export const CLOTH = ['#5aa79c', '#e07a80', '#f0b050', '#7488d0', '#a878c0', '#78b060', '#e8dcc8', '#4a5274'];
export const STYLES = ['Messy', 'Long', 'Bob', 'Bun', 'Ponytail', 'Curly', 'Neat', 'Side part', 'Spiky', 'Fade', 'Buzz cut', 'Fluffy', 'Slicked back', 'Shaggy', 'Top knot', 'Afro', 'Pigtails', 'Braids', 'Wavy'], OUTFITS = ['Overalls', 'Dress', 'Jacket', 'Sweater', ...TOPS.map(q => q.n)], EXTRAS = ['Nothing', 'Glasses', 'Flower', 'Straw hat', 'Scarf', ...EXTRA_MORE.map(q => q[0])];
export { HATS, SHOES };
/** everything the town sells: kind, number, name, price */
export const SHOP = [...TOPS.map((q, i) => ['outfit', i + 4, q.n, q.c]), ...HATS.map((q, i) => ['hat', i, q[0], q[1]]).filter(q => q[3]), ...EXTRA_MORE.map((q, i) => ['extra', i + 5, q[0], q[1]]), ...SHOES.map((q, i) => ['shoe', i, q[0], q[1]]).filter(q => q[3])];
export const ownKey = (k, i) => `w${k}${i}`, STRAW_HAT = 5;
export const BODIES = ['Boy', 'Girl'];
/** looks saved before this choice existed get a sensible guess */
export const bodyOf = L => L.body ?? (L.outfit === 1 || [1, 3, 16, 17, 18].includes(L.style) ? 1 : 0);
export const starter = [{ name: '', body: 0, skin: 1, hair: 1, style: 0, eyes: 0, outfit: 0, cloth: 0, extra: 0 }, { name: '', body: 1, skin: 0, hair: 2, style: 1, eyes: 2, outfit: 1, cloth: 1, extra: 2 }];
/** the menu shows them in two groups */
export const HAIR_GROUPS = [['Short hair', [0, 6, 7, 8, 9, 10, 11, 12, 14, 5, 15]], ['Long hair', [1, 2, 13, 3, 4, 16, 17, 18]]];
// shapes for styles 6 and up: f front, s side, b back
const NEAT = { f: 'M-9.9 -27.5C-11.6 -36 -7 -41 0 -41C7 -41 11.6 -36 9.9 -27.5L8.7 -30.6C8 -33.4 5 -34.6 0 -34.4C-5 -34.6 -8 -33.4 -8.7 -30.6Z', s: 'M8.6 -31.6C9.4 -37 4.6 -41 -1 -41C-8.6 -41 -11.2 -35 -10 -27.4C-9 -24.6 -6.6 -23.6 -5 -24.4L-4.4 -28L-2.4 -28.4L-2 -31.4C1 -33.8 5 -33.8 8.6 -31.6Z', b: 'M-10 -27C-12 -36 -7 -41.2 0 -41.2C7 -41.2 12 -36 10 -27C9 -23 5 -22 0 -22C-5 -22 -9 -23 -10 -27Z' };
const LONGF = 'M-10.6 -21.6C-13.6 -36 -7 -41.8 0 -41.6C7 -41.8 13.6 -36 10.6 -21.6C9.8 -24 9.2 -27 8.4 -29.8C5 -30.6 2.2 -33 1 -36.4C-.8 -33 -4.6 -30.4 -8.4 -29.4C-9.2 -27 -9.8 -24 -10.6 -21.6Z', LONGS = 'M9.6 -29.4C11.4 -37 5 -42 -2 -41.6C-10.6 -41 -13 -33 -11.2 -24.6C-9 -21.6 -5.4 -21.4 -3.6 -24.4C-3 -27 -1.4 -29.8 1.6 -31.6C4.6 -31 8 -30.6 9.6 -29.4Z', LONGB = 'M-11 -26C-13 -37 -7 -42 0 -41.8C7 -42 13 -37 11 -26C10.6 -21 9 -19 6 -18.4L-6 -18.4C-9 -19 -10.6 -21 -11 -26Z';
const FADE = { f: 'M-8.8 -33C-10.2 -39 -6 -42.8 0 -42.8C7 -43.4 10.6 -39 8.8 -33C7 -34.8 4 -34.4 1 -35.4C-2 -34.2 -6 -34.4 -8.8 -33Z', s: 'M9.6 -33.2C11.8 -39.6 6 -43.6 -1 -43C-7.8 -42.6 -11.2 -39 -10.8 -34.8C-6 -34.4 0 -35.8 9.6 -33.2Z', b: 'M-10.6 -33C-11.8 -39.6 -7 -43 0 -43C7 -43 11.8 -39.6 10.6 -33C6 -31 -6 -31 -10.6 -33Z', shaved: 1 };
const MORE = { 6: NEAT,
  7: { f: 'M-10.2 -26.5C-12.4 -36 -8.4 -41.4 -4.6 -41.2L-3.6 -42.8C6 -44 13 -37.4 10.2 -26.5L8.8 -30.4C7.6 -32 5 -33 2 -33.8C-1 -34.6 -3.6 -36 -4.8 -38.6C-5.4 -35 -7.4 -32.4 -8.8 -30.6Z', s: 'M10 -32.4C11.6 -38.8 5.4 -43 -1 -42.2C-9.4 -41.2 -12 -34.6 -10.6 -27C-9.6 -24 -6.6 -23 -5 -24L-4.2 -28.4L-2.2 -28.6C-1.4 -31.6 2 -33.4 5 -32.8C7 -32.2 9 -31.8 10 -32.4Z', b: NEAT.b, l: ['M-4.6 -40.6C-4.4 -38.6 -5 -36.6 -6.4 -34.6'] },
  8: { f: 'M-10.2 -26C-12 -31 -12.6 -35 -12.4 -38.4L-8.8 -37.4L-8.6 -43L-4.4 -40.6L-1.4 -46L1.8 -41L6.4 -45L7.4 -39.6L12.4 -40.4C12.6 -35 11.6 -30 10.2 -26L8.6 -30.4L6 -28.4L4.4 -32.4L.6 -29L-1.6 -32.8L-5 -28.8L-6.6 -31.6L-8.8 -29.6Z', s: 'M9.4 -30C11.4 -33 12 -37 11.6 -40.4L7.4 -39.6L6.4 -45.2L2 -41.4L-1.6 -46L-4.6 -41.2L-9.6 -43.6L-9.6 -38L-14.4 -36.6L-11.6 -32.4L-14 -27.6L-10.4 -27L-10 -22.6L-6.4 -24.6L-4.4 -27.6L-2.4 -26.4L-1.4 -31L2.4 -29L3.8 -32.4L7 -29.4Z', b: 'M-10.6 -26C-12.4 -31 -12.6 -35 -12.4 -38.4L-8.8 -37.4L-8.6 -43L-4.4 -40.6L-1.4 -46L1.8 -41L6.4 -45L7.4 -39.6L12.4 -40.4C12.6 -35 12 -30 10.6 -26L11 -21.4L7.4 -23.4L5 -18.8L2.4 -22.4L0 -18L-2.6 -22.4L-5 -18.8L-7.4 -23.4L-11 -21.4Z' },
  9: FADE, 10: { buzz: 1, shaved: 1 },
  11: { f: 'M-11 -24.5C-14 -35 -8 -42.4 0 -42.2C8 -42.4 14 -35 11 -24.5C10.4 -26.4 9.6 -27.6 8.8 -28.8C7 -28 5.6 -29 4.6 -30.6C3.4 -29.2 1.4 -29.2 .2 -30.8C-1 -29 -3.2 -29.2 -4.4 -30.8C-5.6 -29 -7.4 -28 -8.8 -28.8C-9.8 -27.4 -10.4 -26.2 -11 -24.5Z', s: 'M10.2 -29.4C12.6 -36.6 6 -42.6 -1.4 -42.2C-11 -41.6 -14 -33 -12 -24C-10.4 -20.4 -6.4 -20.6 -4.6 -23.6C-3.6 -25 -3 -26 -1.6 -26.2C-.6 -28.6 1.4 -28.6 2.4 -30.2C4 -28.8 5.6 -29.2 6.6 -30.6C7.8 -29.2 9.2 -29 10.2 -29.4Z', b: 'M-11.4 -25C-14 -36 -8 -42.4 0 -42.2C8 -42.4 14 -36 11.4 -25C10.6 -20 6 -18.4 0 -18.6C-6 -18.4 -10.6 -20 -11.4 -25Z', l: ['M.2 -31.4Q-.4 -34 1 -36.6', 'M-4.8 -31.4Q-6 -33.6 -5.2 -36'] },
  12: { f: 'M-9.8 -28.5C-11.8 -37 -6.6 -42.4 0 -42.4C6.6 -42.4 11.8 -37 9.8 -28.5L8.9 -32.6C7.6 -36 4 -37.2 0 -37.2C-4 -37.2 -7.6 -36 -8.9 -32.6Z', s: 'M7.4 -35.4C6.6 -40.4 2.4 -42.4 -2 -42.2C-10 -41.8 -13.6 -34 -13.2 -26.4L-9.6 -23.6L-6.6 -22.6L-4.8 -25.4L-4.6 -29.4L-2.4 -32C0 -34.8 4 -36 7.4 -35.4Z', b: 'M-10.2 -27C-12.2 -37 -7 -42.4 0 -42.4C7 -42.4 12.2 -37 10.2 -27C9.4 -22 5 -19.6 0 -19.6C-5 -19.6 -9.4 -22 -10.2 -27Z', l: ['M-4 -37.8L-4.8 -41', 'M0 -37.8L0 -41.6', 'M4 -37.8L4.8 -41'], ls: ['M4 -37.4C-1 -38.4 -6 -35 -9 -29', 'M0 -34.6C-4 -34 -7 -30 -8.6 -26'], lb: ['M-4 -40C-5 -33 -4.6 -26 -2.6 -20.6', 'M0 -41L0 -20.6', 'M4 -40C5 -33 4.6 -26 2.6 -20.6'] },
  13: { f: 'M-10.8 -20C-13.4 -26 -13 -37 -7 -40.6C-3 -42.6 4 -42.6 7.4 -40.4C13 -37 13.4 -26 10.8 -20C9.4 -22.6 9.6 -26.4 8.6 -29.6C5.4 -30.2 2 -33 .2 -37C-1.8 -33 -5.4 -30.2 -8.6 -29.6C-9.6 -26.4 -9.4 -22.6 -10.8 -20Z', s: LONGS, b: 'M-11 -26C-13 -37 -7 -42 0 -41.8C7 -42 13 -37 11 -26L12 -17.6L8.6 -19L6 -14.8L3 -18L0 -14.2L-3 -18L-6 -14.8L-8.6 -19L-12 -17.6Z' },
  14: { ...FADE, knot: 1 }, 15: { afro: 1 }, 16: { f: LONGF, s: LONGS, b: LONGB }, 17: { f: LONGF, s: LONGS, b: LONGB }, 18: { f: LONGF, s: LONGS, b: LONGB } };
const curls = (g, H, a, r) => a.forEach(([x, y]) => cel(g, ell(x, y, r), H, r * .35, r * .9));
const flower = (g, x, y, k = 1) => { for (let i = 0; i < 5; i++) fill(g, ell(x + Math.cos(i * 1.257) * 2 * k, y + Math.sin(i * 1.257) * 2 * k, 1.5 * k), i > 2 ? '#fffdf0' : '#f6e4dc'); fill(g, ell(x, y, 1.2 * k), '#f5b740'); };

/** where the hands go: both in front, one out to the side, both up. All with ordinary short arms */
export const REACH = { hold: [0, -11.4], show: [13.6, -20.4], lift: [12, -29] };
const palms = {}; export const palm = L => palms[L.skin] || (palms[L.skin] = art(8, 6, 3, g => cel(g, ell(0, 0, 2.3, 2.2), ramp(SKIN[L.skin]), .7)));
function person(g, L, dir, pose, ph) {
  const S = ramp(SKIN[L.skin]), H = ramp(HAIR[L.hair]), C = ramp(CLOTH[L.cloth]), E = EYES[L.eyes], cream = ramp('#f6ead2'), SH = SHOES[L.shoe || 0] || SHOES[0], shoe = ramp(SH[2]), G = TOPS[L.outfit - 4], X2 = GEAR[L.extra - 5], hatN = L.hat || (L.extra === 3 ? STRAW_HAT : 0), HT = HATS[hatN] && HATS[hatN][2], st = L.style, of = L.outfit, girl = bodyOf(L) === 1, aw = girl ? 4.3 : 5.3, sx = girl ? 6 : 7.7, lw = girl ? 5 : 6, lx = girl ? 2.8 : 3.3;
  const walk = pose === 'walk', sw = walk ? Math.sin(ph) : 0, cw = walk ? Math.cos(ph) : 0, up = walk ? Math.abs(cw) * 1.3 : pose === 'in' ? .5 : 0, sit = pose === 'sit', hold = !!REACH[pose], use = pose === 'use', dn = sit ? -3 : 0;
  const pants = G ? (G.skirt || G.sk && girl ? ramp('#f3dccb') : G.p(C)) : of === 0 ? C : of === 2 ? ramp('#5a6490') : of === 3 ? ramp('#8a6a5c') : ramp('#f3dccb'), sleeve = G ? G.s(C) : of === 0 ? cream : of === 1 ? cream : C, long = st === 1, far = r => [r[0], mix(r[1], '#4a2c6c', .2), r[1], r[2], r[3]];
  g.save(); const Y = -up - dn * 0;
  const arm = (x0, y0, x1, y1, r) => { cel(g, ell(x1, y1 + .6, 2.1, 2), S, .7); cel(g, bar(x0, y0, x1, y1 - .6, aw, aw - .4), r, 1.1); line(g, `M${x1 - 1.7} ${y1 - .4}L${x1 + 1.7} ${y1 - .4}`, r[1], .7); };
  const cape = (d) => { if (long) cel(g, P(d === 2 ? 'M1 -39C-10 -40 -13.5 -30 -13 -20C-13 -13 -11.5 -9 -7.5 -8.4C-3.5 -8.6 -2 -15 -1.6 -24Z' : 'M-10.8 -31C-13.6 -22 -13 -13 -11 -8.6C-7 -6.6 7 -6.6 11 -8.6C13 -13 13.6 -22 10.8 -31Z'), H, 1.6, dir === 1 ? 17 : 8);
    if (st === 2) cel(g, P(d === 2 ? 'M1 -39C-10 -40 -13 -32 -12.4 -23C-12 -18 -9 -16.6 -5 -17.4L-1 -26Z' : 'M-10.6 -31C-12.8 -25 -12.6 -19 -11 -16.8C-6 -15 6 -15 11 -16.8C12.6 -19 12.8 -25 10.6 -31Z'), H, 1.5, dir === 1 ? 14 : 7);
    if (st === 13) cel(g, P(d === 2 ? 'M1 -39C-10 -40 -13.4 -32 -12.8 -22L-14 -16.4L-10.6 -17.6L-8.4 -13.6L-5.6 -17L-2.4 -16L-1 -26Z' : 'M-10.6 -31C-13 -25 -13 -20 -12.4 -15.6L-9.4 -17L-7 -13.4L-4 -16L0 -14.6L4 -16L7 -13.4L9.4 -17L12.4 -15.6C13 -20 13 -25 10.6 -31Z'), H, 1.4, 7);
    if (st === 18) cel(g, P(d === 2 ? 'M1 -39C-11 -40 -14.6 -33 -13 -27C-16 -23 -12.6 -20 -14.4 -16C-15.6 -12 -12 -8.6 -8 -8.8C-4 -9 -5 -13 -3 -16C-1.6 -19 -2.6 -21 -1.4 -25Z' : 'M-10.6 -32C-15 -28 -11.4 -24 -13.6 -20C-15.6 -16 -11.6 -14 -13 -10C-9 -6.4 9 -6.4 13 -10C11.6 -14 15.6 -16 13.6 -20C11.4 -24 15 -28 10.6 -32Z'), H, 1.6, 8);
    if (st === 15) { const x = d === 2 ? -3 : 0; cel(g, ell(x, -33, 15, 14), H, 2.2, 8); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / 26); const X = x + Math.cos(a) * q * 12.8, Y = -33 + Math.sin(a) * q * 11.8; line(g, `M${X - 1.6} ${Y + .6}q1.6 -2.4 3.2 0`, X + Y * .8 < x - 28 ? H[3] : H[1], .9); } }
    if (st === 16) for (const n of d === 2 ? [-1] : [-1, 1]) { const x = d === 2 ? -9 : n * 10; g.save(); g.translate(x, -33); g.scale(n, 1); cel(g, P('M-1 -2C6 -6 11 1 9.4 9C8.8 13 6.6 16.4 4.6 18.4C3.6 13 0 9 -1.6 3Z'), H, 1.3, 4); line(g, 'M3 0C6 4 6 10 5 14', H[1], .7); g.restore(); fill(g, ell(x + n * .6, -33, 1.9, 2.3), CLOTH[L.cloth]); }
    if (st === 4) { if (d === 2) { cel(g, P('M-8 -36C-15 -37 -18 -28 -16.5 -19C-16 -15 -14 -13 -13 -12.4C-11 -17 -10 -24 -7 -29Z'), H, 1.4, 5); fill(g, ell(-9.4, -34.4, 1.8, 2.4), CLOTH[L.cloth]); } else if (d === 0) cel(g, P('M7 -37C15 -38 17 -28 14.6 -18C12 -20 11 -26 8 -30Z'), H, 1.3, 4); } };
  /* hair is tucked under hats: above the edge of the hat no hair is drawn at all, and right below it hair can spread out again */
  const tuck = f => { const bun = HT && HT.bun && (st === 3 || st === 14); if (HT && !HT.y && !bun && (st === 0 || st === 8)) { g.save(); g.clip(P('M-24 6L-24 -24L-12.8 -26C-14 -36 -9 -41.8 0 -41.8C9 -41.8 13 -36 12 -26L24 -24L24 6Z')); f(); return g.restore(); } if (!HT || !(HT.y || bun)) return f(); const x = dir === 2 ? -.8 : 0, y = HT.y || -39.4, w = HT.y ? HT.w : 14; g.save(); g.clip(P(`M${x - w} ${y}L${x + w} ${y}C${x + w + .6} ${y + 3} ${x + w + 3} ${y + 6} ${x + w + 9} ${y + 10}L24 6L-24 6L${x - w - 9} ${y + 10}C${x - w - 3} ${y + 6} ${x - w - .6} ${y + 3} ${x - w} ${y}Z`)); f(); g.restore(); };
  if (X2 && X2.back) { g.translate(0, Y); X2.back(g, dir, C); g.translate(0, -Y); }
  // ---- hair hanging behind the body
  if (dir !== 1) { g.translate(0, Y); tuck(() => cape(dir)); if (G && G.tail) tail(g, dir); g.translate(0, -Y); }
  // ---- legs
  if (dir === 2) for (const n of [-1, 1]) { const a = sit ? .9 : sw * n * .62, li = walk ? Math.max(0, cw * n) * 2.6 : 0, r = n < 0 ? far(pants) : pants, fx = Math.sin(a) * 9 + .2, fy = sit ? -3 : -1.8 - li; cel(g, bar(0, -11, fx, fy - 1, lw + .1, lw - .6), r, 1.1); cel(g, P(`M${fx - 2.6} ${fy - 1.8}C${fx - 3} ${fy + 1.9} ${fx - 1} ${fy + 1.9} ${fx + 4.6} ${fy + 1.8}C${fx + 5.4} ${fy - .4} ${fx + 2.6} ${fy - 1.8} ${fx + 2} ${fy - 2.4}Z`), n < 0 ? far(shoe) : shoe, .8); if (SH[3]) cel(g, bar(fx * .5, (fy - 12) * .5, fx, fy - 1, lw + 1, lw + .8), n < 0 ? far(shoe) : shoe, .9); if (SH[4]) cel(g, ell(SH[3] ? fx * .5 : fx + .4, SH[3] ? (fy - 12) * .5 : fy - 1.8, SH[3] ? 3.4 : 3, 1.5), cream, .6); }
  else for (const n of [-1, 1]) { const li = walk ? Math.max(0, sw * n) * 2.8 : 0, y = -1.7 - li, k = sit ? 1.6 : 0; cel(g, bar(n * lx, -11, n * (lx + .2 + k * .3), y - 1, lw, lw - .5), pants, 1); if (sit) cel(g, ell(n * 3.4, -8.5, 3, 2.6), pants, .8, 2.4); cel(g, ell(n * (lx + .4), y, girl ? 3.2 : 3.6, 2.2 + (dir === 0 ? .2 : 0)), shoe, .8, 2.6); if (SH[3]) cel(g, bar(n * lx, Math.min(-6, y - 3.4), n * (lx + .3), y - .6, lw + .9, lw + 1), shoe, .9, 2.4); if (SH[4]) cel(g, ell(n * (lx + .2), SH[3] ? Math.min(-6, y - 3.4) : y - 2, 3.3, 1.4), cream, .6); }
  g.translate(0, Y);
  // ---- body
  const body = dir === 2 ? P(girl ? 'M-4.2 -19.4C-5 -16.4 -4.3 -13 -5.2 -7.6L5 -7.6C4.4 -12.6 5 -16.4 4 -19.4C2.2 -21.2 -2.4 -21.2 -4.2 -19.4Z' : 'M-5.2 -19.4C-6.4 -14 -5.9 -10.5 -5.4 -7.6L5.3 -7.6C5.9 -11 6.2 -16 5 -19.4C2.6 -21.6 -2.8 -21.6 -5.2 -19.4Z') : P(girl ? 'M-5.4 -19.6C-6 -16.4 -5 -13.4 -6.7 -7.6L6.7 -7.6C5 -13.4 6 -16.4 5.4 -19.6C2.6 -21.4 -2.6 -21.4 -5.4 -19.6Z' : 'M-7.6 -19.4C-8.4 -15 -7.4 -10.5 -7 -7.6L7 -7.6C7.4 -10.5 8.4 -15 7.6 -19.4C3.6 -21.8 -3.6 -21.8 -7.6 -19.4Z');
  if (dir === 2) { const a = use ? 1.15 : sit ? .8 : sw * .75; arm(.6, -17.2, .6 + Math.sin(a) * 8, -17.2 + Math.cos(a) * 7.6, far(sleeve)); }
  cel(g, body, G ? G.b(C) : of === 0 || of === 1 ? cream : C, 1.5, 6); if (G) { G.f(g, dir, body, C, girl); if (G.tail && dir === 1) tail(g, dir); }
  if (X2 && X2.front) X2.front(g, dir, C);
  if (of === 0) { inside(g, body, () => { cel(g, P(dir === 2 ? 'M-6 -13L6 -13L6 -5L-6 -5Z' : 'M-8 -11.4L-4.6 -12.4L-4.4 -16.4L4.4 -16.4L4.6 -12.4L8 -11.4L8 -5L-8 -5Z'), C, 1.4, 7); for (const n of dir === 2 ? [.4] : [-3.6, 3.6]) line(g, `M${n} -21L${n} -15.6`, C[2], 1.7); }); if (dir === 0) { fill(g, ell(-3.6, -15.4, .8), '#ffe08a'); fill(g, ell(3.6, -15.4, .8), '#ffe08a'); cel(g, rr(-2.2, -13.4, 4.4, 3.4, .9), [C[0], C[1], C[1], C[2], C[3]], .4); } }
  if (of === 1) { const k = dir === 2; const sk = P(k ? 'M-4.4 -15C-6 -11 -7.8 -7 -8.4 -4.6C-4 -2.8 4 -2.8 8 -4.6C7.4 -7 6 -11 4.6 -15Z' : 'M-5.6 -15.4C-7.4 -11 -9.4 -7 -10 -4.6C-5 -2.4 5 -2.4 10 -4.6C9.4 -7 7.4 -11 5.6 -15.4Z'); cel(g, sk, C, 1.8, 8); inside(g, sk, () => { for (const x of [-5, -1.6, 2, 5.4]) line(g, `M${x * .5} -11L${x * 1.2} -2`, C[1], .8); line(g, k ? 'M-9 -5.2C-4 -3.4 4 -3.4 9 -5.2' : 'M-11 -5.4C-5 -3.2 5 -3.2 11 -5.4', '#fff3df', 1.1); }); for (const n of k ? [0] : [-3.4, 3.4]) line(g, `M${n} -20.4L${n * .9} -14.8`, C[2], 1.9); if (dir === 0) { fill(g, P('M-4 -20.6C-3 -17.6 -1 -17.4 0 -19C1 -17.4 3 -17.6 4 -20.6Z'), '#fffaf0'); fill(g, ell(0, -18.2, .8), C[2]); } }
  if (of === 2 && dir !== 1) { const x = dir === 2 ? 2 : 0; inside(g, body, () => { fill(g, P(`M${x - 2.4} -22L${x + 2.4} -22L${x + 3} -6L${x - 3} -6Z`), '#f6ead2'); line(g, `M${x - 2.6} -21L${x - 3} -6`, C[1], .9); line(g, `M${x + 2.6} -21L${x + 3} -6`, C[1], .9); }); }
  if (of === 3) inside(g, body, () => { line(g, 'M-8 -8.4L8 -8.4', C[1], 1.8); if (dir !== 1) { for (let i = -3; i < 4; i++) fill(g, ell(i * 2.6, -14.4, .8), C[4]); line(g, 'M-8 -16.6L8 -16.6', C[3], .8); line(g, 'M-8 -12.2L8 -12.2', C[3], .8); } });
  if (dir === 2) { const a = use ? 1.25 : sit ? .75 : -sw * .75; arm(-.6, -17, -.6 + Math.sin(a) * 8.2, -17 + Math.cos(a) * 7.8, sleeve); }
  // ---- front or back arms
  if (hold) { const h = REACH[pose]; for (const n of [-1, 1]) { const [x, y] = pose === 'show' && n < 0 ? [-6.4, -11] : pose === 'hold' ? [3 + ph * 8 / Math.PI / 2, h[1]] : h; arm(n * sx, -17, pose === 'show' && n < 0 ? x : n * x, y, sleeve); } } else if (dir !== 2) for (const n of [-1, 1]) use ? (dir === 0 ? arm(n * sx, -17, n * 3, -11.4, sleeve) : arm(n * sx, -17, n * (sx + .8), -13, sleeve)) : sit ? arm(n * sx, -17, n * 5.2, -9.4, sleeve) : arm(n * sx, -17.4, n * (sx + 1.7), -10.2 + sw * n * 1.7, sleeve);
  if (L.extra === 4) { cel(g, ell(dir === 2 ? .4 : 0, -20, dir === 2 ? 5.6 : 6.8, 2.6), '#e8a848', .9, 3); if (dir !== 1) cel(g, bar(dir === 2 ? -3 : 3.4, -19, dir === 2 ? -6 : 4.4, -12.4, 3, 3.4), '#e8a848', .8); }
  // ---- hair down the back, over the body
  if (dir === 1 && (long || [2, 13, 16, 18].includes(st))) tuck(() => cape(0));
  const braid = (x, y, n) => { for (let i = 0; i < 5; i++) cel(g, ell(x + n * Math.sin(i * .7) * .8, y + i * 3, 2.7 - i * .2, 2.2), H, .8, 2); fill(g, ell(x + n * .4, y + 14.4, 1.7, 1.1), CLOTH[L.cloth]); cel(g, P(`M${x - 1.2} ${y + 15}L${x + 1.8} ${y + 15}L${x + n} ${y + 18.6}Z`), H, .5); };
  if (st === 17) { if (dir === 2) braid(-5.6, -23, -1); else for (const n of [-1, 1]) braid(n * 9.2, -23, n); }
  // ---- head
  if (dir === 2) {
    cel(g, P('M-8 -30.5C-8.6 -24 -5 -20.4 1 -20.2C6 -20.2 8.6 -22.8 8.9 -25.8C10.2 -26.2 10.2 -27.7 9 -28.6C9.4 -38 -8 -38.4 -8 -30.5Z'), S, 1.1);
    pose === 'blink' ? line(g, 'M3.4 -26.2Q5 -25.2 6.6 -26.2', H[0], .8) : (fill(g, ell(5.1, -27, 1.45, 2.5), '#2c1c30'), fill(g, ell(5.2, -26.1, 1.05, 1.5), E), fill(g, ell(4.7, -28.1, .65, .75), '#fff'), fill(g, ell(5.6, -25.6, .4), '#ffffff'));
    line(g, 'M3.4 -31.2Q5 -32 6.6 -31.4', H[1], girl ? .6 : 1.2); if (girl && pose !== 'blink') line(g, 'M3.8 -29Q5.2 -30 6.4 -29.2L7.4 -29.8', '#2c1c30', .8); fill(g, ell(3.4, -23.7, 1.7, .95), mix(SKIN[L.skin], '#f0606c', .42)); line(g, 'M5.8 -22.9Q6.8 -22.3 7.6 -23', S[0], .65); cel(g, ell(-1.8, -26.4, 1.7, 2.1), S, .5);
  } else if (dir === 0) {
    cel(g, ell(-9.2, -27, 1.8, 2.2), S, .5); cel(g, ell(9.2, -27, 1.8, 2.2), S, .5); cel(g, P(girl ? 'M-9.2 -31C-9.8 -24.4 -5.4 -20.2 0 -19.8C5.4 -20.2 9.8 -24.4 9.2 -31C9.2 -38.6 -9.2 -38.6 -9.2 -31Z' : 'M-9.2 -31C-9.8 -23.4 -7.4 -20 -3 -19.6L3 -19.6C7.4 -20 9.8 -23.4 9.2 -31C9.2 -38.6 -9.2 -38.6 -9.2 -31Z'), S, 1.1);
    for (const n of [-1, 1]) { const x = n * 4.1; if (pose === 'blink') line(g, `M${x - 1.6} -26.4Q${x} -25.2 ${x + 1.6} -26.4`, H[0], .8); else if (hold) line(g, `M${x - 2} -25.8Q${x} -29.6 ${x + 2} -25.8`, '#2c1c30', 1.15); else { fill(g, ell(x, -27, 1.65, 2.55), '#2c1c30'); fill(g, ell(x, -26, 1.2, 1.5), E); fill(g, ell(x - .5, -28.1, .72, .8), '#fff'); fill(g, ell(x + .6, -25.4, .42), '#ffffff'); if (girl) { line(g, `M${x - 1.5} -29Q${x} -29.9 ${x + 1.5} -29`, '#2c1c30', .45); line(g, `M${x + n * 1.3} -28.9L${x + n * 2.6} -29.8`, '#2c1c30', .8); } } line(g, `M${x - 1.5} ${-31.3 + (n < 0 ? .2 : -.1)}Q${x} -32 ${x + 1.5} ${-31.3 + (n < 0 ? -.1 : .2)}`, H[1], girl ? .6 : 1.2); fill(g, ell(n * 6.4, -23.8, 1.7, .95), mix(SKIN[L.skin], '#f0606c', .42)); }
    if (hold) { fill(g, P('M-2.5 -24.2C-2.4 -20.6 2.4 -20.6 2.5 -24.2C1 -23.7 -1 -23.7 -2.5 -24.2Z'), '#8a3444'); fill(g, ell(0, -22.2, 1.3, .7), '#f48c94'); } else line(g, 'M-1.2 -22.9Q0 -22 1.2 -22.9', S[0], .7);
  }
  if (X2 && X2.over && dir === 1) X2.over(g, dir, C);
  // ---- hair on top
  tuck(() => {
  const shine = (d) => line(g, d, H[3], 1.3);
  if (st > 5) {
    const X = MORE[st], k = ['f', 'b', 's'][dir];
    if (X.shaved) { const q = mix(HAIR[L.hair], SKIN[L.skin], X.buzz ? .3 : .42), z = ramp(q); cel(g, P(NEAT[k]), [z[0], z[1], z[2], mix(q, SKIN[L.skin], .2), z[3]], 1.2, X.buzz ? 9 : 0); }
    if (X.knot) { cel(g, ell(dir === 2 ? -4.6 : 0, -44.4, 4.4, 3.9), H, 1.1, 3); line(g, dir === 2 ? 'M-7 -45Q-4.6 -47 -2 -44.6' : 'M-2.4 -45Q0 -47 2.6 -44.6', H[1], .8); }
    if (X.afro) { if (dir === 1) { cape(1); } else if (dir === 2) { cel(g, P('M8.4 -32C9.6 -37 4 -41 -2 -40C-9 -39 -13 -34 -12 -27C-11 -23 -7 -22 -5 -24.4L-4 -28.6C-2 -31.6 4 -33.4 8.4 -32Z'), H, 1.2); } else cel(g, P('M-10 -26.6C-12.6 -35 -7 -40 0 -40C7 -40 12.6 -35 10 -26.6L8.8 -30.4C6 -33.4 3 -34 0 -34C-3 -34 -6 -33.4 -8.8 -30.4Z'), H, 1.2); }
    if (X[k]) { cel(g, P(X[k]), H, 1.4, dir === 1 ? 15 : 9); if (!X.shaved) shine(dir === 2 ? 'M-7 -36.4Q-2 -39.8 4 -38' : 'M-6.6 -36.4Q-3 -39.6 2 -38.8'); for (const q of X[dir === 2 ? 'ls' : dir === 1 ? 'lb' : 'l'] || []) line(g, q, H[1], .8); if (st === 17 && dir === 1) line(g, 'M0 -41L0 -20', H[1], .9); }
  } else if (dir === 1) { if (st === 5) { curls(g, H, [[-8, -24], [8, -24], [-3, -21.5], [3, -21.5], [-10, -30], [10, -30], [-5, -26], [5, -26], [0, -25], [-8, -36], [8, -36], [-5, -31], [5, -31], [0, -33], [0, -40], [-4, -38.5], [4, -38.5]], 4.4); } else { const bk = P(long || st === 2 ? 'M-11 -26C-13 -37 -7 -42 0 -41.8C7 -42 13 -37 11 -26C10.6 -20 10.4 -18 9.6 -15L-9.6 -15C-10.4 -18 -10.6 -20 -11 -26Z' : 'M-10.6 -25C-13 -37 -7 -42 0 -41.8C7 -42 13 -37 10.6 -25C9.6 -20.4 6 -19.4 4.4 -18.8L2.4 -20.4L0 -18.4L-2.4 -20.4L-4.4 -18.8C-6 -19.4 -9.6 -20.4 -10.6 -25Z'); cel(g, bk, H, 1.6, 15); line(g, 'M-6.6 -36.4Q-1 -39.6 5 -37', H[3], 1.3); line(g, 'M-4 -30Q-4.6 -25 -3.6 -21', H[1], .8); line(g, 'M3.6 -31Q4.4 -26 3.4 -21', H[1], .8); if (st === 4) { cel(g, P('M-3 -36C-6 -28 -5 -18 -1.4 -12C2.6 -15 6 -27 3 -36Z'), H, 1.3, 4); cel(g, ell(0, -35.4, 3.6, 1.8), CLOTH[L.cloth], .6); } if (st === 3) { cel(g, ell(0, -43.4, 5.6, 5), H, 1.4, 4); line(g, 'M-3 -44.6Q0 -47 3.4 -44.4', H[1], .8); cel(g, ell(0, -39.6, 4.2, 1.5), CLOTH[L.cloth], .5); } } }
  else if (dir === 2) {
    if (st === 3) { cel(g, ell(-6.4, -42.4, 5.4, 4.9), H, 1.4, 4); line(g, 'M-9 -43.4Q-6 -46 -3 -43', H[1], .8); }
    if (st === 5) curls(g, H, [[-7, -23], [-10, -28], [-5.4, -28], [-10.4, -34], [-6, -33], [-7, -39], [-1, -34], [-2, -41], [3, -39.6], [3.4, -34.6], [7, -36.4], [7.6, -32.6]], 4.1);
    else { const t = P(long || st === 2 || st === 4 || st === 3 ? 'M9.6 -29.4C11.4 -37 5 -42 -2 -41.6C-10.6 -41 -13 -33 -11.2 -24.6C-9 -21.6 -5.4 -21.4 -3.6 -24.4C-3 -27 -1.4 -29.8 1.6 -31.6C4.6 -31 8 -30.6 9.6 -29.4Z' : 'M9.8 -28.4C11.6 -36 7.4 -40 3.6 -41L4.6 -43.6L-.4 -41.8L-3.6 -43.4L-4.6 -41C-12 -39.4 -13 -31 -11 -25L-12.4 -22.6L-8.6 -22.4L-6.8 -20.6L-4.6 -23.8L-3.4 -27.2L-1.6 -25.2L-.8 -30L2.6 -28.6L3.4 -31.6L6.6 -28.8L7.4 -31Z'); cel(g, t, H, 1.5, 9); shine('M-7.4 -36Q-2 -39.6 4 -37.6'); line(g, 'M-6 -32Q-7.4 -28 -6.6 -24.6', H[1], .8); }
  } else {
    if (st === 3) { cel(g, ell(0, -44, 5.8, 5), H, 1.4, 4); line(g, 'M-3 -45Q0 -47.6 3.6 -44.8', H[1], .8); }
    if (st === 5) curls(g, H, [[-10, -25.6], [10, -25.6], [-11, -31], [11, -31], [-9, -36.4], [9, -36.4], [-5, -40.4], [5, -40.4], [0, -41.6], [-6, -34.4], [6, -34.4], [-1.6, -35.6], [2.6, -36]], 4.1);
    else { const t = st === 0 ? P('M-10.4 -24.6C-13.4 -35 -9 -39.6 -5.4 -41L-6 -43.8L-1.4 -41.8L2 -44.4L3.2 -41.6C10 -40.4 13.2 -35 10.4 -24.6L8.8 -28.8L7.2 -26.8L5.6 -31.6L2.2 -28.6L.6 -32.4L-2.8 -28L-4.4 -32L-7.4 -27.4L-8.6 -29.6Z') : P('M-10.6 -21.6C-13.6 -36 -7 -41.8 0 -41.6C7 -41.8 13.6 -36 10.6 -21.6C9.8 -24 9.2 -27 8.4 -29.8C5 -30.6 2.2 -33 1 -36.4C-.8 -33 -4.6 -30.4 -8.4 -29.4C-9.2 -27 -9.8 -24 -10.6 -21.6Z'); cel(g, t, H, 1.5, 9); shine('M-7 -35.8Q-3 -39.4 2 -38.4'); line(g, 'M5.6 -38Q8.4 -35.4 9 -31', H[1], .8); line(g, 'M-2.4 -40.6Q0 -39 .8 -36.8', H[1], .7); }
  }
  });
  // ---- little extras
  if (X2 && X2.face) X2.face(g, dir, C);
  if (L.extra === 1 && dir !== 1) { if (dir === 0) { for (const n of [-1, 1]) line(g, ell(n * 4.2, -26.8, 3.1, 3), '#5a3a48', .8); line(g, 'M-1.2 -27.2Q0 -28 1.2 -27.2', '#5a3a48', .8); } else { line(g, ell(5, -26.8, 2.8, 3), '#5a3a48', .8); line(g, 'M2.2 -27.4L-1.6 -28', '#5a3a48', .8); } }
  if (L.extra === 2 && !(HT && HT.y)) { if (dir === 0) flower(g, 8, -35.4, 1.25); else if (dir === 2) flower(g, -2.4, -34.4, 1.2); else flower(g, -8, -35.4, 1.15); }
  if (HT) { g.save(); if (!HT.y) g.translate(0, lift(st)); HT.f(g, dir, C, H); g.restore(); }
  g.restore();
}
const cache = new Map();
/** a frame of someone. dir: 0 front, 1 back, 2 right, 3 left */
export function frame(L, dir, pose = 'stand', n = 0) {
  const k = [bodyOf(L), L.skin, L.hair, L.style, L.eyes, L.outfit, L.cloth, L.extra, L.hat || 0, L.shoe || 0, dir === 3 ? 2 : dir, pose, n].join(); let s = cache.get(k);
  if (!s) { if (cache.size > 700) cache.clear(); s = art(L.hat || L.extra > 2 || L.outfit > 3 ? 54 : 40, L.hat ? 66 : 52, 4, g => person(g, L, dir === 3 ? 2 : dir, pose, n / 8 * Math.PI * 2)); cache.set(k, s); }
  return s;
}
