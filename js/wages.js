// Money of the neighbors: what they earn, what they pay each other, and who works when. Only numbers, no pictures.
import { hash } from './draw.js';
import { dayNow } from './sites.js';
import { news, slotOf } from './social.js';
import { VILLAGERS } from './critters.js';
import { liveDay, jobLove, note, zeal } from './life.js';
const num = k => [...k].reduce((a, q) => a * 31 + q.charCodeAt(0) | 0, 7) >>> 0;
/** everybody starts with a little. m: coins, n: how many wishes came true, l: how big the house got, in: what they bought for it */
export const eco = (f, k) => f.eco || (f.eco = { m: 20 + Math.floor(hash(num(k) % 9973, 3) * 50), n: 0 });
export const coinsOf = (f, k) => f ? f.eco?.m ?? 20 + Math.floor(hash(num(k) % 9973, 3) * 50) : 0;
/** the size of somebody's house. What they ordered today is finished tomorrow */
export const homeSize = f => { const e = f?.eco; return e ? Math.max(0, (e.l || 0) - (e.lw > dayNow() ? 1 : 0)) : 0; };
export const WAGE = { order: 2, make: 3, carry: 3, clean: 2 }, HOMES = [260, 700];
/** what part of the money of one guest is yours: a little always, the rest only for what one of you two did. by: the helper who carried the tray */
export const HELPED = .12, HELPMAX = 40, shareOf = (o, by) => { const L = o.it || [], own = L.filter(q => q.w || !String(q.c || '').startsWith('h:')).length / (L.length || 1); return HELPED + (o.h ? 0 : .25) + .33 * own + (by ? 0 : .3); };
/** everybody is tired at some point. Hard workers later than the others, and every day is different */
export const tiredAt = (k, day) => Math.round(12 + 34 * zeal(k, day) + 8 * hash(day % 99991, num(k) % 977));
/** n coins for work. Counts what they made today, too */
export const earn = (v, k, n) => { const f = v.folk?.[k]; if (!f || !(n > 0)) return; const e = eco(f, k), d = dayNow(); if (e.d !== d) { e.d = d; e.t = 0; } n = Math.min(n, Math.max(0, tiredAt(k, d) - (e.t || 0))); e.m = Math.min(99999, e.m + n); e.t = (e.t || 0) + n; };
/** money for real work: about n, more for whoever works hard, and never quite the same */
export const pay = (v, k, n) => { const e = v.folk?.[k] && eco(v.folk[k], k), d = dayNow(); if (!e) return; const z = hash((e.m * 7 + (e.t || 0) * 13 + d) % 99991, num(k) % 983), x = n * (.5 + .9 * zeal(k, d)) * (.75 + z * .5); earn(v, k, Math.floor(x + hash((e.m + d) % 99991, num(k) % 967 + 7))); };
/** they work here, and they are not at home today */
export const works = (v, k, t = Date.now()) => !!v.help?.[k] && !(v.off?.[k] > t) && !(v.till?.[k] < t);
/** four in the morning: then the next working day begins */
export const nextDay = (t = Date.now()) => { const d = new Date(t); if (d.getHours() >= 4) d.setDate(d.getDate() + 1); d.setHours(4, 0, 0, 0); return d.getTime(); };
/** who was only here for a day goes, and old notes are thrown away */
export const tidy = v => { const t = Date.now(); for (const k in v.till || {}) if (v.till[k] < t || !v.folk[k]) { delete v.till[k]; if (v.help) delete v.help[k]; } for (const k in v.off || {}) if (v.off[k] < t || !v.folk[k]) delete v.off[k]; };
/** once a day: little jobs, and shopping at each other's shops. costs: what the shops are saving up for */
export const payday = (v, day, costs) => { if ((v.ecd || 0) >= day) return false; const first = !v.ecd; v.ecd = day; tidy(v); const K = Object.keys(v.folk || {}).sort(), B = Object.entries(v.biz || {}).filter(([, q]) => q.l > 0 && v.folk[q.who]);
  const cave = {}; for (const k of K) { const f = v.folk[k], e = eco(f, k); /* a day of real work, and they sell what they don't need */ const lv = liveDay(e, k, day); if (lv) cave[k] = lv; void f; }
  v.cave = { day, who: cave };
  /* one of them is rich. Very rich. Nobody knows why */ if (K.length >= 5 && !v.folk[v.rich]) { const top = K.filter(k => VILLAGERS[k]?.[7] === 'fancy'), L = top.length ? top : K; v.rich = L[Math.floor(hash(num(K[0]) % 9973, 81) * L.length)]; eco(v.folk[v.rich], v.rich).m += 2500; } if (v.rich && !first) eco(v.folk[v.rich], v.rich).m += 18 + Math.floor(hash(day % 99991, 83) * 30);
  if (!first) for (const [, q] of B) { const T = Object.keys(q.st || {}).filter(w => v.folk[w] && w !== q.who); pay(v, q.who, 7 * q.l + 2 * T.length); for (const w of T) pay(v, w, 8 + 2 * q.l); }
  if (B.length && !first) for (const k of K) { const r = z => hash(day % 99991, num(k) % 991 + z), [, q] = B[Math.floor(r(1) * B.length)], e = eco(v.folk[k], k), n = Math.min(6 + Math.floor(r(2) * 12), Math.floor(e.m / 3)); if (q.who === k || r(3) > .4 || n < 3) continue; e.m -= n; earn(v, q.who, n); }
  const close = (a, b) => v.rel?.[a < b ? a + '|' + b : b + '|' + a]?.s, kind = (a, b) => /^(friend|best|dating|engaged|married)$/.test(close(a, b)), slot = slotOf(Date.now()), r = (k, z) => hash(day % 99991, num(k) % 991 + z), told = []; if (first) return [];
  /* whoever saves for a shop puts in half of what they have, and now and then somebody helps. Once the coins are there they buy wood and stone */
  const done = []; for (const s in v.biz || {}) { const q = v.biz[s], need = costs?.[s], f = v.folk[q.who]; if (!q.on || !need) continue; const got = q.got = { ...q.got }, put = n => { let left = n; for (const [i, c] of [['coins', 1], ['wood', 3], ['stone', 3]]) { const m = Math.min(Math.floor(left / c), (need[i] || 0) - (got[i] || 0)); if (m > 0) { got[i] = (got[i] || 0) + m; left -= m * c; } } return n - left; };
    if (f) { const e = eco(f, q.who); e.m -= put(Math.floor(e.m / 2)); } let best = null; q.t = (q.t || 0) + 1; const gave = q.gave = { ...q.gave };
    /* a friend gives a little, once for every shop, and only if they feel like it */
    for (const k of K) { if (k === q.who || gave[k] || !kind(k, q.who) || hash(num(k + s) % 9973, 61 + q.l) < .45 || r(k + s, 51) > .2) continue; const e = eco(v.folk[k], k), m = put(Math.min(15 + Math.floor(hash(num(k) % 9973, 62) * 45), Math.floor(e.m / 3))); if (m < 1) continue; e.m -= m; gave[k] = 1; if (!best || m > best[1]) best = [k, m]; }
    /* and the rich one sometimes pays for all the rest */
    const R = v.rich, left = ['coins', 'wood', 'stone'].reduce((a, i) => a + Math.max(0, (need[i] || 0) - (got[i] || 0)) * (i === 'coins' ? 1 : 3), 0); if (f && q.self && R && R !== q.who && q.t > 2 && left > 0 && hash(num(R + s) % 9973, 71 + q.l) < .4 && eco(v.folk[R], R).m >= left) { eco(v.folk[R], R).m -= put(left); told.push(['patron', R, q.who]); best = null; }
    if (best && f) told.push(['chip', best[0], q.who]); else if (f && r(s, 22) < .3) { const a = K.filter(k => k !== q.who)[Math.floor(r(s, 23) * (K.length - 1))]; if (a) { put(30); told.push(['idea', a, q.who]); } }
    if (q.self && Object.keys(need).every(i => (got[i] || 0) >= need[i])) { done.push(s); if (f) told.unshift(['built', q.who, q.who]); } }
  /* somebody has nothing left: a friend helps out */
  for (const k of K) { const e = eco(v.folk[k], k); if (e.m > 12) continue; const a = K.find(q => q !== k && kind(q, k) && eco(v.folk[q], q).m > 100); if (!a) continue; eco(v.folk[a], a).m -= 15; e.m += 15; told.push(['lend', a, k]); break; }
  /* a day in Merryport: they sell what they made at home, and some bring a present back */
  const T = K.filter(k => !v.help?.[k] && !B.some(([, q]) => q.who === k || q.st?.[k]) && r(k, 31) < .16).slice(0, 3), who = {}; for (const k of T) { const e = eco(v.folk[k], k), n = 10 + Math.floor(r(k, 32) * (12 + 22 * zeal(k, day))); who[k] = n; e.m += n; const b = K.find(q => q !== k && kind(k, q)); if (b && r(k, 33) < .5 && e.m > 20) { e.m -= 10; who[k] = n - 10; told.push(['gift', k, b]); } else told.push(['trip', k, k]); } v.trip = { day, who };
  for (const [t, a, b] of told.slice(0, 2)) news(v, t, a, b, slot, Math.floor(r(a, 41) * 97));
  return done; };
/** who is down in the dungeon right now */
export const below = (v, k, day, hour) => v.cave?.day === day && !!v.cave.who?.[k] && !v.help?.[k] && hour >= 11 && hour < 16;
/** who is in Merryport right now */
export const away = (v, k, day, hour) => v.trip?.day === day && !!v.trip.who?.[k] && hour >= 10 && hour < 17;
