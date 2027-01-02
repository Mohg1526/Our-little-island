// Turning things. What lies on the ground turns with it, and everything else flips. Furniture and things with wheels have real drawings for every side, see decor.js and funreg.js.
import { Z, mk } from './draw.js';
import { YARD } from './yard.js';
const G2 = .56;
const tone = (s, l) => { const c = mk(s.c.width, s.c.height), g = c.getContext('2d'); g.drawImage(s.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(52,30,60,${l})`; g.fillRect(0, 0, c.width, c.height); return c; };
/* only what really is flat, like a rug, turns flat on the ground */
const lies = (k, flat) => !!flat && /\b(rug|mat)\b/i.test(YARD[k]?.name || k) || /rug/.test(k) && !YARD[k];
const ground = (s, r) => { const a = r * Math.PI / 4, c = Math.cos(a), n = Math.sin(a), w = s.c.width, h = s.c.height, mid = s.ay / 2 + 4, R2 = Math.ceil(Math.hypot(w / 2, h / 2 / G2)) + 8, o = mk(R2 * 2, Math.ceil(R2 * 2 * G2) + 12), g = o.getContext('2d'), X = R2, Y = o.height / 2, dark = tone(s, .3); g.imageSmoothingEnabled = false; for (let t = 4; t >= 0; t--) { g.setTransform(c, n * G2, -n / G2, c, X, Y + t); g.drawImage(t ? dark : s.c, -s.ax, -mid); } return { ...s, c: o, ax: X, ay: Math.round(Y + s.ay - mid), w: o.width / Z, f: undefined, fl: undefined, tn: undefined }; };
const other = s => { const o = mk(s.c.width, s.c.height), g = o.getContext('2d'); g.scale(-1, 1); g.drawImage(s.c, -o.width, 0); return { ...s, c: o, ax: o.width - s.ax, ...(s.door ? { door: { ...s.door, x: -s.door.x } } : {}), f: undefined, fl: undefined, tn: undefined }; };
/** things that are only drawn from the front stay that way, so you always see the door. Turning flips them, like in a mirror. They used to be stretched into slabs, and that looked bad */
const WORDS = /^(vcafe|vb_.*|vboard|t_(clock|phone|kiosk|tram)|o_clockp)$/, flipped = r => r > 1 && r < 6;
/** what turning does: 0 nothing (there is something to read on it), 1 it lies on the ground and turns, 2 it flips */
export const turnKind = k => WORDS.test(k) ? 0 : lies(k, YARD[k]?.flat) ? 1 : 2;
/** the next way it can face, or null */
export const nextWay = (k, r = 0) => [null, (r + 1) % 8, flipped(r) ? 0 : 4][turnKind(k)];
/** a picture turned around. r: 0 the front, 1 to 7 further around */
export const turnS = (s, k, r, hw, d, flat) => { if (!r || WORDS.test(k)) return s; const M = s.tn || (s.tn = {}); if (M[r]) return M[r]; return M[r] = lies(k, flat) ? ground(s, r) : flipped(r) ? other(s) : s; };
export const turnArt = (k, r) => { const o = YARD[k]; return turnS(o.s, k, r, o.wide || o.hw, o.d, o.flat); };
/** a seat on something that is turned */
export const turnSeat = (k, [x, y], r) => turnKind(k) === 2 && flipped(r) ? [-x, y] : [x, y];
