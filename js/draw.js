// Drawing tools. Pictures are drawn as smooth shapes, shaded like a cartoon, then sampled down to pixels.
export const Z = 2; // screen pixels per world unit
export const rgb = h => h.length === 4 ? [1, 2, 3].map(i => parseInt(h[i] + h[i], 16)) : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const hash = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };
/** five tones from one colour: line, shadow, base, light, shine. Shadows lean purple, lights lean warm. */
const RC = {};
export const ramp = h => RC[h] || (RC[h] = [mix(h, '#2c1838', .66), mix(h, '#4a2c6c', .34), h, mix(h, '#fff0c0', .36), mix(h, '#fffbe8', .68)]);
export const P = d => new Path2D(d);
export const ell = (x, y, a, b = a, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), r, 0, 7); return p; };
export const rr = (x, y, w, h, r = 1) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
/** a rounded bar between two points, from width a to width b */
export const bar = (x0, y0, x1, y1, a, b = a) => { const t = Math.atan2(y1 - y0, x1 - x0), p = new Path2D(); p.arc(x0, y0, a / 2, t + Math.PI / 2, t - Math.PI / 2); p.arc(x1, y1, b / 2, t - Math.PI / 2, t + Math.PI / 2); p.closePath(); return p; };
/** the five tones of a ramp, and the ones in between */
const TW = {}; const tw = (r, i, j, t) => { const k = r[i] + r[j] + t; return TW[k] || (TW[k] = mix(r[i], r[j], t)); };
const cut = (p, x, y) => { const q = new Path2D(); q.rect(-999, -999, 1998, 1998); q.addPath(p, new DOMMatrix([1, 0, 0, 1, x, y])); return q; };
/** painted shading: light from the upper left. A soft turn into shadow, a thin bright edge, and warm bounce light low on the dark side. s: how deep the shadow is, h: how big the shape feels */
export const cel = (g, p, r, s = 1.2, h = 0) => {
  if (typeof r === 'string') r = ramp(r); const d = Math.max(.7, s), e = h ? Math.min(1.5, .45 + h * .1) : Math.min(.7, s * .5);
  g.save(); g.fillStyle = r[2]; g.fill(p); g.clip(p);
  if (h > 3) { g.fillStyle = tw(r, 2, 3, .38); g.fill(cut(p, h * .95, h * 1.15), 'nonzero'); g.save(); g.fillStyle = r[2]; g.translate(h * .95, h * 1.15); g.fill(p); g.restore(); }
  g.fillStyle = tw(r, 2, 1, .42); g.fill(cut(p, -d * 1.55, -d * 1.8), 'evenodd');
  g.fillStyle = r[1]; g.fill(cut(p, -d * .75, -d * .95), 'evenodd');
  if (d > 1.1) { g.fillStyle = tw(r, 1, 0, .3); g.fill(cut(p, -d * .28, -d * .4), 'evenodd'); }
  g.fillStyle = h ? r[3] : tw(r, 2, 3, .6); g.fill(cut(p, e * .8, e), 'evenodd');
  g.restore();
};
export const fill = (g, p, c) => { g.fillStyle = c; g.fill(p); };
export const line = (g, p, c, w = .8) => { if (typeof p === 'string') p = P(p); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(p); };
export const inside = (g, p, f) => { g.save(); g.clip(p); f(); g.restore(); };
/** rows of roof tiles inside a shape, some a little lighter or darker */
export const shingles = (g, p, c, x0, x1, y0, y1, w = 6, h = 6) => inside(g, p, () => { const r = ramp(c); for (let j = 0, y = y0; y < y1; j++, y += h) for (let i = 0, x = x0 - j % 2 * w / 2; x < x1; i++, x += w) { const z = hash(i + 7, j + 3); if (z > .82 || z < .16) { g.globalAlpha = .3; fill(g, rr(x + .3, y - h + .8, w - .6, h - .6, 1), z > .5 ? r[3] : r[1]); g.globalAlpha = 1; } g.globalAlpha = .8; line(g, `M${x} ${y - h * .4}Q${x} ${y} ${x + w * .5} ${y + h * .12}Q${x + w} ${y} ${x + w} ${y - h * .4}`, r[1], .8); g.globalAlpha = .45; line(g, `M${x + w * .25} ${y - h * .72}l${w * .4} 0`, r[3], .6); g.globalAlpha = 1; } });
/** grooves of bark running up a trunk */
export const bark = (g, h, c, w = 4) => { const r = ramp(c); for (let i = 0; i < h / 5.4; i++) { const y = -3 - i * 5.4, x = (hash(i, 31) - .5) * w * 1.5, l = 4 + hash(i, 32) * 5; if (-y + l > h) break; line(g, `M${x} ${y}q${hash(i, 33) - .5} ${-l / 2} ${(hash(i, 34) - .5) * 1.4} ${-l}`, i % 3 ? r[1] : r[3], .75); } line(g, `M-5.4 -1.6Q-3 -5 -2.6 -11M5.4 -1.8Q3 -5 2.8 -10`, r[1], .75); };
/** a few bricks showing through the plaster */
export const bricks = (g, p, c, list) => inside(g, p, () => { const r = ramp(c); for (const [x, y] of list) for (const [a, b] of [[0, 0], [6.4, 0], [3.2, 3.6], [-3.2, 3.6]]) { fill(g, rr(x + a, y + b, 5.6, 2.9, .7), r[2]); line(g, `M${x + a + .5} ${y + b + 2.8}l4.6 0`, r[1], .6); } });
/** what things are made of. Flat areas get wood grain, specks of stone, soft cloth or short fur, so nothing looks like plain plastic. kind: 'fur', 'soft', or found from the colour */
const material = (d, W, H, kind) => { const src = new Uint8ClampedArray(d), near = (a, b) => src[b + 3] && Math.abs(src[a] - src[b]) + Math.abs(src[a + 1] - src[b + 1]) + Math.abs(src[a + 2] - src[b + 2]) < 26;
  const HZ = new Uint8Array(W * H), VT = new Uint8Array(W * H); // how far the same colour runs each way
  for (let y = 0; y < H; y++) for (let x = 0; x < W;) { const b = (y * W + x) * 4; if (!src[b + 3]) { x++; continue; } let e = x + 1; while (e < W && near((y * W + e - 1) * 4, (y * W + e) * 4)) e++; for (let i = x; i < e; i++) HZ[y * W + i] = Math.min(250, e - x); x = e; }
  for (let x = 0; x < W; x++) for (let y = 0; y < H;) { const b = (y * W + x) * 4; if (!src[b + 3]) { y++; continue; } let e = y + 1; while (e < H && near(((e - 1) * W + x) * 4, (e * W + x) * 4)) e++; for (let i = y; i < e; i++) VT[i * W + x] = Math.min(250, e - y); y = e; }
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x, b = i * 4; if (!src[b + 3]) continue; const h = HZ[i], v = VT[i]; if (h < 4 || v < 4 || !near(b, b - 4) || !near(b, b + 4) || !near(b, b - W * 4) || !near(b, b + W * 4)) continue;
    const R = src[b], G = src[b + 1], B = src[b + 2], M = Math.max(R, G, B), m = Math.min(R, G, B), sat = M ? (M - m) / M : 0, lum = (R * .3 + G * .59 + B * .11) / 255; let k = 0, big = Math.min(1, (Math.min(h, v) - 3) / 5);
    if (kind === 'fur') { const q = noise(x * .55 + y * .3, y * .22 - x * .08), z = hash(x + (y >> 2), y >> 2); k = (q > .66 ? .07 : q < .32 ? -.055 : z > .93 ? -.05 : 0) * (lum > .8 ? .45 : 1); }
    else if (kind !== 'soft' && R > G && G > B && sat > .38 && sat < .68 && lum > .22 && lum < .76 && (R - G) < (G - B) * 2.1 && (R - G) > (G - B) * .42) { const al = h >= v, u = al ? x : y, w = al ? y : x, bend = noise(u * .05, w * .09) * 3.2, q = noise(u * .055 + 3, w * .62 + bend), z = noise(u * .13, w * 1.1 + 9); k = q > .7 ? -.11 : q > .6 ? -.055 : q < .26 ? .075 : z > .8 ? -.05 : 0; }
    else if (kind !== 'soft' && sat < .2 && lum > .26 && lum < .84) { const q = noise(x * .16, y * .2), z = hash(x, y); k = (q > .64 ? .06 : q < .34 ? -.06 : 0) + (z > .95 ? -.1 : z < .045 ? .1 : 0); }
    else { const q = noise(x * .2 + 11, y * .24), z = hash(x >> 1, y); k = lum > .84 ? (q < .24 ? -.014 : 0) : (q > .68 ? .026 : q < .3 ? -.026 : 0) + (z > .965 ? -.025 : 0); }
    k *= .45 + big * .55; if (!k) continue; for (let j = 0; j < 3; j++) d[b + j] = src[b + j] * (1 + k * (k < 0 ? [1, 1.12, .92][j] : [1, .96, .8][j])); } };
/** make a picture: w units wide, `up` above its foot point and `down` below. o.line=false leaves the outline off */
/* houses tell here where their door is, so it can swing open later */
export const mark = { door: null, smoke: null };
export const art = (w, up, down, f, o = {}) => {
  const W = Math.ceil(w * Z) + 4, H = Math.ceil((up + down) * Z) + 4, S = o.q || 5, big = mk(W * S, H * S), g = big.getContext('2d', { willReadFrequently: true });
  g.setTransform(S * Z, 0, 0, S * Z, W * S / 2, (up * Z + 2) * S); const was = mark.door; mark.door = null; const was2 = mark.smoke; mark.smoke = null; f(g); const sm = mark.smoke && mark.smoke.map(([m, x, y]) => [(m.a * x + m.e - W * S / 2) / (S * Z), (m.d * y + m.f - (up * Z + 2) * S) / (S * Z)]); mark.smoke = was2; const dq = mark.door, door = dq && { x: (dq.m.e - W * S / 2) / (S * Z), y: (dq.m.f - (up * Z + 2) * S) / (S * Z), w: dq.w * dq.m.a / (S * Z), h: dq.h * dq.m.d / (S * Z) }; mark.door = was;
  const src = g.getImageData(0, 0, W * S, H * S).data; /* the big sheet it was painted on is 25 times the size. Phones only give that back when it's folded up */ big.width = big.height = 0; const c = mk(W, H), q = c.getContext('2d'), I = q.createImageData(W, H), d = I.data, half = S >> 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ((y * S + half) * W * S + x * S + half) * 4, b = (y * W + x) * 4; if (src[a + 3] > 110) { d[b] = src[a]; d[b + 1] = src[a + 1]; d[b + 2] = src[a + 2]; d[b + 3] = 255; } }
  if (o.tex !== 0 && W > 34 && H > 26) material(d, W, H, o.tex);
  if (o.line !== false) { // a soft outline: a darker version of whatever it touches
    const k = o.dark || .42, add = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const b = (y * W + x) * 4; if (d[b + 3]) continue; for (const [i, j] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const n = (Y * W + X) * 4; if (d[n + 3]) { const q = j > 0 || i > 0 ? k + .13 : k; add.push([b, d[n] * q + 18, d[n + 1] * q + 6, d[n + 2] * q + 26]); break; } } }
    for (const [b, r, g2, b2] of add) { d[b] = r; d[b + 1] = g2; d[b + 2] = b2; d[b + 3] = 255; } }
  q.putImageData(I, 0, 0); return { c, ax: W / 2, ay: up * Z + 2, w, up, down, ...(door ? { door } : {}), ...(sm ? { smoke: sm } : {}) };
};
/** draw a picture with its foot at world point x,y */
export const put = (g, s, x, y) => g.drawImage(s.c, Math.round(x * Z - s.ax), Math.round(y * Z - s.ay));
/** the same, but the top leans to the side: `off` canvas dots at the very top and nothing at the foot */
export const sway = (g, s, x, y, off) => { const X = Math.round(x * Z - s.ax), Y = Math.round(y * Z - s.ay), n = Math.round(off), w = s.c.width, H = s.c.height, d = n < 0 ? -1 : 1, m = Math.min(5, Math.abs(n)); if (!m) return g.drawImage(s.c, X, Y); const foot = Math.min(H, s.ay); let top = 0; for (let k = m; k >= 0; k--) { const end = k ? Math.round(foot * (1 - (((k - .5) / m) ** .7) * .86)) : H; if (end > top) g.drawImage(s.c, 0, top, w, end - top, X + k * d, Y + top, w, end - top); top = Math.max(top, end); } };
export const flip = s => s.f || (s.f = (() => { const c = mk(s.c.width, s.c.height), g = c.getContext('2d'); g.scale(-1, 1); g.drawImage(s.c, -c.width, 0); return { ...s, c, ax: c.width - s.ax, f: s }; })());
/** a plain block in world units */
export const box = (g, c, x, y, w = 1 / Z, h = 1 / Z) => { const a = Math.round(x * Z), b = Math.round(y * Z); g.fillStyle = c; g.fillRect(a, b, Math.max(1, Math.round((x + w) * Z) - a), Math.max(1, Math.round((y + h) * Z) - b)); };
export const disc = (g, c, x, y, r, sq = 1) => { x *= Z; y *= Z; r *= Z; const R = r * sq; g.fillStyle = c; for (let j = -Math.floor(R); j <= R; j++) { const w = Math.round(Math.sqrt(Math.max(0, 1 - (j / R) ** 2)) * r); if (w) g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } };
/** leaves: clumps [x,y,r] painted leaf by leaf, back to front */
export const LEAF = ['#1f4a48', '#2c6c50', '#4c9654', '#84c05c', '#c8e47c'];
export const crown = (s, clumps, r = LEAF, o = {}) => {
  const g = s.c.getContext('2d'), L = o.leaf || 2.1; g.save(); g.translate(s.ax, s.ay);
  for (const [x, y, R] of clumps) disc(g, r[0], x, y + 1, R * 1.02, .94);
  clumps.forEach(([x, y, R], ci) => { const n = R * R * (o.many || .95) / (L * L) * 2.2 | 0; disc(g, r[1], x, y, R * .9, .92);
    for (let i = 0; i < n; i++) { const t = i / n, a = hash(i, ci * 7 + (o.seed || 1)) * 6.283, q = Math.sqrt(hash(i, ci * 7 + 3 + (o.seed || 1))), nx = Math.cos(a) * q, ny = Math.sin(a) * q * .95; const l = .46 - nx * .26 - ny * .46 + (hash(i, ci + 50) - .5) * .3 + (o.top ? (o.top - y) * .0035 : 0); const c = r[Math.max(1, Math.min(4, Math.floor(l * 4.7)))], k = L * (.75 + hash(i, ci + 9) * .5); disc(g, c, x + nx * R, y + ny * R, k, .68); } });
  if (o.dots) for (let i = 0; i < o.dots[1]; i++) { const [x, y, R] = clumps[hash(i, 77) * clumps.length | 0], a = hash(i, 78) * 6.283, q = hash(i, 79) * .8, X = x + Math.cos(a) * R * q, Y = y + Math.sin(a) * R * q, k = o.dots[2] || 1.8, c = ramp(o.dots[0]); disc(g, c[0], X + .3, Y + .4, k + .7); disc(g, c[2], X, Y, k); disc(g, c[4], X - k * .35, Y - k * .4, k * .4); }
  g.restore();
  if (o.line !== false) { const c = s.c, w = c.width, h = c.height, q = c.getContext('2d'), I = q.getImageData(0, 0, w, h), d = I.data, e = rgb(mix(r[0], '#1c1430', .45)), put = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const b = (y * w + x) * 4; if (!d[b + 3] && (d[b + 7] || d[b - 1] || d[b + w * 4 + 3] || d[b - w * 4 + 3])) put.push(b); } if (o.edge !== false) { for (const b of put) { d[b] = e[0]; d[b + 1] = e[1]; d[b + 2] = e[2]; d[b + 3] = 255; } q.putImageData(I, 0, 0); } }
  return s;
};
const GL = {};
/** soft light. x,y,r in world units */
export const light = (g, col, r, x, y, a = 1) => { if (a <= 0) return; const R = Math.max(2, Math.round(r * Z)), k = GL[col + R] || (GL[col + R] = (() => { const c = mk(R * 2, R * 2), q = c.getContext('2d'), G = q.createRadialGradient(R, R, 0, R, R, R), [A, B, C] = rgb(col); for (let i = 0; i <= 8; i++) G.addColorStop(i / 8, `rgba(${A},${B},${C},${Math.pow(1 - i / 8, 1.8) * .55})`); q.fillStyle = G; q.fillRect(0, 0, R * 2, R * 2); return c; })()); const o = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.drawImage(k, Math.round(x * Z - R), Math.round(y * Z - R)); g.globalAlpha = 1; g.globalCompositeOperation = o; };
