/** what things cost and what they sell for. Everything is tuned here, in one place */
import { CROPS, EXTRA, FISH, MEALS, GOALS, PLANS, BIGGER, STAIRS, BRIDGE, GROW } from './data.js';
import { FURN } from './home.js';
import { PAY } from './legends3.js';
import { YARD } from './yard.js';
import { SHOP } from './people.js';
import './sets.js';
import './decor.js';
import './more.js';
import './shelves.js';
import './funreg.js';
import './fences.js';
import './homes.js';
import './craft.js';
import './ducks.js';
import './lumber.js';
import './drifts.js';
import './pets.js';

const EARN = .36, SEED = .5, COST = 3, HOUSE = 6.3, OUT = 2.5, BIG = 14.25; /* BIG: rooms, a bigger house, everything that stays forever */
/** a tidy price: 5s, then 10s, then 50s */
export const tidy = n => { const q = n < 20 ? 1 : n < 200 ? 5 : n < 1000 ? 10 : 50; return Math.max(1, Math.round(n / q) * q); };
const once = new Set(), scale = (o, k, n, f = tidy) => { if (!o || !(o[k] > 0) || once.has(o)) return; once.add(o); o[k] = f(o[k] * n); };
const plain = n => Math.max(1, Math.round(n));
for (const o of Object.values(CROPS)) { if (o.seed) o.seed = plain(o.seed * SEED); o.sell = plain(o.sell * EARN); }
for (const o of Object.values(EXTRA)) scale(o, 'sell', o.bug ? EARN * .32 : EARN, plain); /* bugs: there is always another one, so they only pay a little */
/* fish are quick to catch, so they don't pay much. Cooking makes things a little more valuable, never a lot */
for (const o of Object.values(FISH)) o.sell = plain(o.sell * (o.leg ? .32 : .55));
/* the ones you hardly ever see are worth the wait. base: what they would cost otherwise, for how hard they fight and for the extra coins */
const LEGEND = { lstar: 1000, lphx: 1000, lpearl: 1200, lfrost: 1200, ldiam: 1200, lwish: 2500, ldrag: 3000, lsiren: 1500, ltiny: 1500, ...PAY };
for (const [k, o] of Object.entries(FISH)) { o.base = o.sell; if (LEGEND[k]) o.sell = LEGEND[k]; else if (o.w <= 5) o.sell = plain(o.sell * 2); }
for (const o of Object.values(MEALS)) { const in_ = Object.entries(o.of).reduce((n, [k, c]) => n + c * ((CROPS[k] || EXTRA[k])?.sell || 1), 0); o.sell = plain(Math.min(o.sell, Math.max(o.sell * .5, in_ * 1.12 + 2))); }
for (const o of Object.values(FURN)) scale(o, 'price', COST);
for (const o of Object.values(YARD)) scale(o, 'price', o.tag === 'pet' ? COST : OUT);
for (const q of SHOP) scale(q, 3, COST);
/* tickets cost what it says in isles.js: 300 to 900 */
for (const o of [STAIRS, ...PLANS.map(q => q.c), ...Object.values(BIGGER).flat()]) scale(o, 'coins', BIG);
for (const o of Object.values(BRIDGE).flat()) scale(o, 'coins', 8);
/* building takes time: more wood and stone for rooms, bridges and bigger islands */
const more = (o, n) => { for (const k of ['wood', 'stone']) if (o[k]) o[k] = Math.round(o[k] * n); };
for (const o of Object.values(BRIDGE).flat()) more(o, 3.6); for (const q of PLANS) more(q.c, 4.5); more(STAIRS, 4); for (const o of Object.values(BIGGER).flat()) more(o, 4.5); for (const o of Object.values(GROW).flat()) { more(o, 3); o.coins = tidy(o.coins * 1.6); }
/* a village house costs about as much as a room. was: the price before, which is what an old one is still worth */
for (const o of Object.values(YARD)) if (o.house && o.vil && o.cost) { o.was = o.cost.coins; scale(o.cost, 'coins', HOUSE * 1.5); more(o.cost, 4.5); }
/** every house you already have makes the next one cost a quarter more (up to four times as much), and take a little more wood and stone */
export const houseCost = (k, s) => { const n = (s.vyard || []).filter(f => YARD[f.k]?.house).length + Object.keys(s.bag).reduce((a, q) => a + (YARD[q]?.house ? s.bag[q] : 0), 0), c = YARD[k].cost; const m = Math.min(12, Math.max(0, n - 1)); return { ...c, coins: tidy(c.coins * (1 + m * .25)), wood: Math.round(c.wood * (1 + m * .08)), stone: Math.round(c.stone * (1 + m * .08)) }; };
for (const q of GOALS) scale(q, 3, .5, plain);
