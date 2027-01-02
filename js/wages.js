// Money of the neighbors: what they earn, what they pay each other, and who works when. Only numbers, no pictures.
import { hash } from './draw.js';
import { dayNow, tomorrow } from './sites.js';
const num = k => [...k].reduce((a, q) => a * 31 + q.charCodeAt(0) | 0, 7) >>> 0;
/** everybody starts with a little. m: coins, n: how many wishes came true, l: how big the house got, in: what they bought for it */
export const eco = (f, k) => f.eco || (f.eco = { m: 20 + Math.floor(hash(num(k) % 9973, 3) * 50), n: 0 });
export const coinsOf = (f, k) => f ? f.eco?.m ?? 20 + Math.floor(hash(num(k) % 9973, 3) * 50) : 0;
/** the size of somebody's house. What they ordered today is finished tomorrow */
export const homeSize = f => { const e = f?.eco; return e ? Math.max(0, (e.l || 0) - (e.lw > dayNow() ? 1 : 0)) : 0; };
export const WAGE = { order: 2, make: 3, carry: 3, clean: 2 }, HOMES = [260, 700];
/** n coins for work. Counts what they made today, too */
export const earn = (v, k, n) => { const f = v.folk?.[k]; if (!f || !(n > 0)) return; const e = eco(f, k), d = dayNow(); e.m = Math.min(99999, e.m + n); if (e.d !== d) { e.d = d; e.t = 0; } e.t = (e.t || 0) + n; };
/** they work here, and they are not at home today */
export const works = (v, k, t = Date.now()) => !!v.help?.[k] && !(v.off?.[k] > t) && !(v.till?.[k] < t);
/** four in the morning: then the next working day begins */
export const nextDay = (t = Date.now()) => { const d = new Date(t); if (d.getHours() >= 4) d.setDate(d.getDate() + 1); d.setHours(4, 0, 0, 0); return d.getTime(); };
/** who was only here for a day goes, and old notes are thrown away */
export const tidy = v => { const t = Date.now(); for (const k in v.till || {}) if (v.till[k] < t || !v.folk[k]) { delete v.till[k]; if (v.help) delete v.help[k]; } for (const k in v.off || {}) if (v.off[k] < t || !v.folk[k]) delete v.off[k]; };
/** once a day: little jobs, and shopping at each other's shops. costs: what the shops are saving up for */
export const payday = (v, day, costs) => { if ((v.ecd || 0) >= day) return false; const first = !v.ecd; v.ecd = day; tidy(v); const K = Object.keys(v.folk || {}).sort(), B = Object.entries(v.biz || {}).filter(([, q]) => q.l > 0 && v.folk[q.who]);
  for (const k of K) { const f = v.folk[k], e = eco(f, k); if (!first) e.m += 12 + Math.floor(hash(day % 99991, num(k) % 997) * 14); }
  if (!first) for (const [, q] of B) { const T = Object.keys(q.st || {}).filter(w => v.folk[w] && w !== q.who); earn(v, q.who, 10 * q.l + 4 * T.length); for (const w of T) earn(v, w, 14 + 3 * q.l); }
  if (B.length && !first) for (const k of K) { const r = z => hash(day % 99991, num(k) % 991 + z), [, q] = B[Math.floor(r(1) * B.length)], e = eco(v.folk[k], k), n = Math.min(6 + Math.floor(r(2) * 12), Math.floor(e.m / 3)); if (q.who === k || r(3) > .4 || n < 3) continue; e.m -= n; earn(v, q.who, n); }
  /* whoever saves for a shop puts in some of their own */
  for (const s in v.biz || {}) { const q = v.biz[s], f = v.folk[q.who], need = costs?.[s]; if (!q.on || !f || !need) continue; const e = eco(f, q.who), n = Math.min(Math.floor(e.m / 2), Math.floor(need / 10), need - (q.got?.coins || 0)); if (n < 5) continue; e.m -= n; q.got = { ...q.got, coins: (q.got?.coins || 0) + n }; }
  return true; };
