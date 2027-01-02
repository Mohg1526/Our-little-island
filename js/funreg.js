// Puts all the things you can tap into the game: inside, outside and in the shops.
import { FURN, addF } from './home.js';
import { setFun } from './decor.js';
import './more.js';
import { YARD } from './yard.js';
import { FUN } from './funkit.js';
import { build, boxOf } from './model.js';
import { argsOf } from './funkit.js';
import { now, soon } from './funpic.js';
/* small enough for a table */
const DESK = /^u_(pin|soccer|basket|tenb|dice|cube|troph|pomp|mega|gacha|cash|ophone|espre|atm|lantc|cryst|toyx|mbox|radio|jackb|matry|robot|blocks|fan|lava|saltl|toast|blend|typew|globe|ftank|sglob|lovel|starw|presents|pumpk|toads|gnome|fdoor|hamst)$/;
let modeOf = () => 'i'; /** the game tells what everything is doing right now */ export const setMode = f => { modeOf = f; };
const boxes = {}, sizeOf = (k, r) => boxes[k + r] || (boxes[k + r] = boxOf(build(m => FUN[k].f(m, ...argsOf(FUN[k], 'i', 0)), 0), r, FUN[k].fd / 4));
const OLD = YARD.o_swing, YARDS = ['o_swing', 'o_bike', 'o_scoot'];
for (const [k, q] of Object.entries(FUN)) { const was = FURN[k], price = was ? was.price : q.price, desk = DESK.test(k) ? 1 : 0;
  addF(k, was?.name || (k === 'o_swing' ? OLD.name : q.n), YARDS.includes(k) ? 0 : price, 1, 1, q.fw, Math.max(6, Math.round(q.fd * .5)), () => { }, { fun: 1, ...(k === 'swing' || YARDS.includes(k) ? {} : { more: 1 }), ...(YARDS.includes(k) ? { yard: 1 } : {}), ...(desk ? { desk: 1 } : {}), ...(q.flat ? { rug: 1 } : {}) });
  const o = FURN[k], g = (n, f) => Object.defineProperty(o, n, { get: f, enumerable: true, configurable: true }); g('s', () => now(k)); g('clear', () => now(k)); g('mini', () => now(k)); g('w', () => sizeOf(k, 0)[0]); g('up', () => sizeOf(k, 0)[1]); }
const base = {}, baseOf = (k, r) => { const id = k + r; if (base[id]) return base[id]; const o = FURN[k], q = FUN[k], v = Object.create(o), def = (n, x) => Object.defineProperty(v, n, { value: x, enumerable: true }); def('r', r); def('fw', r % 2 ? q.fd : q.fw); def('fh', Math.max(6, Math.round((r % 2 ? q.fw : q.fd) * .5))); for (const [n, i] of [['w', 0], ['up', 1]]) Object.defineProperty(v, n, { get: () => sizeOf(k, r)[i], enumerable: true }); return base[id] = v; };
export const sideOf = f => (f.r || 0) % 4;
/** one of these things, the way it looks right now: turned, in its color, and moving */
export const funView = f => { const r = sideOf(f), v = Object.create(baseOf(f.k, r)), s = () => f.on || !f.id ? now(f.k, f.v || 0, r, f.id && f.on ? modeOf(f) : 'i') : soon(f.k, f.v || 0, r, modeOf(f)); Object.defineProperty(v, 's', { get: s, enumerable: true }); Object.defineProperty(v, 'clear', { get: s }); Object.defineProperty(v, 'mini', { get: s }); return v; };
setFun(funView);
/* the old swing set, the bicycle and the pink scooter: now ones that swing and ride */
for (const k of YARDS) { const o = YARD[k], hw = k === 'o_swing' ? 32 : FUN[k].fw / 2; Object.assign(o, { furn: 1, hw, d: k === 'o_swing' ? 16 : 8, dim: r => { const q = funView({ k, r }); return [q.fw / 2, q.fh]; } }); delete o.tag; delete o.sit; Object.defineProperty(o, 's', { get: () => now(k), configurable: true, enumerable: true }); }
