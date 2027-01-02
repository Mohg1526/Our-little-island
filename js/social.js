// Who likes whom in the village. Twice a day everybody's story moves on a little: friends, a crush, dates, fights, break-ups, weddings.
import { hash } from './draw.js';
import { VILLAGERS, isGirl } from './critters.js';
/* v.rel['a|b'] = { f: how well they get along, s: what they are, d: since when, n: dates, l: the last date, c: who has the crush, go: a date is coming, w: when the wedding started } */
export const pairKey = (a, b) => a < b ? a + '|' + b : b + '|' + a, other = (key, k) => { const [a, b] = key.split('|'); return a === k ? b : a; };
const num = k => [...k].reduce((a, q) => a * 31 + q.charCodeAt(0) | 0, 7) >>> 0, PAIR = ['crush', 'dating', 'engaged', 'married'];
/** half days since long ago */
export const slotOf = t => { const d = new Date(t); return Math.floor((t - d.getTimezoneOffset() * 6e4) / 432e5); };
/** how well two of them fit together, 0 to 1. Opposites can attract */
export const fits = (a, b) => { const A = VILLAGERS[a], B = VILLAGERS[b]; if (!A || !B) return 0; return Math.min(1, hash(num(a) % 9973 + num(b) % 9973, 77) * .75 + (A[7] === B[7] ? .12 : 0) + (A[8] === B[8] ? .18 : 0) + .07); };
export const relOf = (v, a, b) => v.rel?.[pairKey(a, b)], relsOf = (v, k) => Object.entries(v.rel || {}).filter(([q]) => q.split('|').includes(k)).map(([q, r]) => ({ key: q, k: other(q, k), ...r })), loveOf = (v, k) => relsOf(v, k).find(r => PAIR.includes(r.s));
export const news = (v, t, a, b, slot, n = 0) => { v.news = [...(v.news || []), { t, a, b, d: slot, n }].slice(-14); };
const set = (r, s, slot) => { r.s = s; r.d = slot; delete r.go; delete r.w; delete r.bv; delete r.bad; if (s !== 'crush') delete r.c; };
/** some are happy on their own, and never look for love */
export const alone = k => hash(num(k) % 9967, 31) < .3;
/** is there a spark between these two? There usually isn't, however well they get along */
/** couples in this village are always a girl and a boy */
export const pairs = (a, b) => isGirl(a) !== isGirl(b);
export const spark = (a, b) => pairs(a, b) && !alone(a) && !alone(b) && fits(a, b) > .34 && hash(num(pairKey(a, b)) % 9941, 47) < .34;
export const TROUBLE = 38;
/** one step of everybody's story. It is slow on purpose: first they get to know each other, and only now and then there is more */
export function step(v, slot) { const K = Object.keys(v.folk || {}).filter(k => VILLAGERS[k]).sort(), R = v.rel || (v.rel = {}), z = (key, n) => hash(slot % 99991, num(key) % 9949 + n * 131); for (const key in R) if (!key.split('|').every(k => K.includes(k))) delete R[key]; if (K.length < 2) return;
  for (const key in R) if (PAIR.includes(R[key].s) && !pairs(...key.split('|'))) { const r = R[key]; set(r, 'best', slot); r.h = 0; r.f = Math.max(70, r.f || 0); delete r.m; delete r.n; delete r.l; }
  const all = k => K.filter(q => q !== k).map(q => [q, R[pairKey(k, q)]]), taken = k => all(k).some(([, r]) => r && ['dating', 'engaged', 'married'].includes(r.s)), pining = k => all(k).some(([, r]) => r?.s === 'crush' && r.c === k), triangle = () => { const t = Object.entries(R).filter(([, r]) => r.s === 'crush' && r.c).map(([q, r]) => other(q, r.c)); return t.length > new Set(t).size; }, bests = k => all(k).filter(([, r]) => r?.s === 'best').length, inLove = () => Object.values(R).filter(r => ['crush', 'dating', 'engaged'].includes(r.s)).length, meet = Math.min(.75, .18 + 2.2 / (K.length - 1)), todo = [];
  for (let i = 0; i < K.length; i++) for (let j = i + 1; j < K.length; j++) { const key = pairKey(K[i], K[j]), r = R[key] || (R[key] = { f: 0, s: 'new', d: slot }), fit = fits(K[i], K[j]); if (r.s !== 'rival' && r.s !== 'ex' && z(key, 1) < meet) r.f = Math.min(100, r.f + Math.round(3 + fit * 9)); todo.push([key, r, fit, slot - r.d]); }
  let left = 1 + (z('n', 4) < .35); /* friends do things together all the time, and that is news too */
  { const F = todo.filter(([, r]) => ['friend', 'best'].includes(r.s)), q = F.length && F[Math.floor(z('n', 11) * F.length)]; if (q && z('n', 12) < .6) { const [a, b] = q[0].split('|'), x = K.find(k => k !== a && k !== b && ['friend', 'best'].includes(R[pairKey(k, a)]?.s) && ['friend', 'best'].includes(R[pairKey(k, b)]?.s)), tri = x && z('n', 13) < .3; news(v, tri ? 'trio' : 'fun', a, b, slot, Math.floor(z('n', 14) * 97)); if (tri) v.news.at(-1).x = x; q[1].f = Math.min(100, q[1].f + 6); if (!tri && slot - (v.lunch || 0) > 2) { v.lunch = slot; q[1].eat = slot; } } }
  const say = (t, key, A) => { news(v, t, A, other(key, A), slot, Math.floor(z(key, 9) * 97)); left--; };
  for (const [key, r, fit, age] of todo.sort((a, b) => z(a[0], 3) - z(b[0], 3))) { const [a, b] = key.split('|'), p = z(key, 5), A = z(key, 6) < .5 ? b : a;
    /* a couple has good days and bad days. You can see it coming, and you can help */
    if (['dating', 'engaged', 'married'].includes(r.s)) { if (r.m === undefined) r.m = 72; const was = r.m; r.m = Math.max(0, Math.min(100, r.m + Math.round((z(key, 2) - .56 + (fit - .5) * .22) * (r.s === 'married' ? 12 : 24)))); if (r.s === 'married') r.m = Math.max(24, r.m); if (left > 0 && was >= TROUBLE && r.m < TROUBLE) { say('rough', key, A); continue; } if (was < TROUBLE && r.m >= TROUBLE + 8) news(v, 'fine', a, b, slot); }
    if (left <= 0) continue;
    if (r.s === 'new') { if (r.f >= 20) { set(r, 'friend', slot); say('friend', key, A); } }
    else if (r.s === 'friend' || r.s === 'best') {
      /* love starts small: they spend more and more time together, and one day one of them notices */
      const free = !taken(a) && !taken(b), c = !pining(A) && !alone(A) ? A : other(key, A); if (spark(a, b) && free && r.f >= 42) { const was = r.h || 0; r.h = was + 1 + (p < .4); if (was < 3 && r.h >= 3) { say('close', key, A); continue; } if (r.h >= 8 && !pining(c) && inLove() < Math.max(1, Math.ceil(K.length / 4))) { set(r, 'crush', slot); r.c = c; r.h = 0; const rival = all(other(key, c)).find(([q, x]) => q !== c && x?.s === 'crush' && x.c === q); if (rival) { news(v, 'two', c, rival[0], slot, 0); v.news.at(-1).x = other(key, c); left--; } else say('crush', key, c); continue; } }
      /* now and then two of them like the same one */
      if (free && pairs(a, b) && !spark(a, b) && r.f >= 50 && K.length >= 4 && p < .03 && !triangle() && !pining(c) && !alone(c)) { const o = other(key, c), x = all(o).find(([q, w]) => q !== c && w?.s === 'crush' && w.c === q); if (x) { set(r, 'crush', slot); r.c = c; news(v, 'two', c, x[0], slot, 0); v.news.at(-1).x = o; left--; continue; } }
      if (r.s === 'friend' && r.f >= 70 && bests(a) < 2 && bests(b) < 2) { set(r, 'best', slot); say('best', key, A); } else if (age > 4 && p > (r.s === 'best' ? .996 : .986) && Object.values(R).filter(q => q.s === 'rival').length < Math.max(1, K.length / 5)) { set(r, 'rival', slot); r.f = Math.max(12, r.f - 20); say('rival', key, A); } }
    else if (r.s === 'crush') { const o = other(key, r.c); if (taken(o)) { set(r, 'friend', slot); r.h = -14; say('heart', key, r.c || a); } else if (age >= 9 && !r.go) { /* nobody helped, so they have to find the courage themselves, or get over it */ if (fit > .45 && p < .22) { if (r.bv) { set(r, 'dating', slot); r.m = 70; r.n = 1; r.l = slot; say('dating', key, A); } else { r.bv = 1; r.go = slot; say('brave', key, r.c); } } else if (p > .9) { set(r, 'friend', slot); r.h = -14; say('over', key, r.c || a); } } else if (r.go && slot - r.go > 5) { r.go = 0; } }
    else if (r.s === 'dating') { if (r.m < 9) { set(r, 'ex', slot); r.f = Math.max(10, r.f - 40); delete r.m; say('ex', key, A); } else if ((r.n || 0) >= 3 && age >= 12 && r.m > 62 && p < .16) { set(r, 'engaged', slot); say('engaged', key, A); } else if (slot - (r.l || 0) >= 3) r.go = slot; }
    else if (r.s === 'engaged' && r.m < 9) { set(r, 'dating', slot); r.m = 30; say('wait', key, A); }
    else if (r.s === 'married') { if (slot - (r.l || 0) >= 7) r.go = slot; }
    else if (r.s === 'ex') { if (age >= 10 && p < .16) { const both = pairs(a, b) && !taken(a) && !taken(b) && !pining(a) && !pining(b) && fit > .55 && z(key, 8) < .35; set(r, both ? 'dating' : 'friend', slot); if (both) r.m = 60; r.f = Math.max(r.f, 32); say(both ? 'back' : 'again', key, A); } }
    else if (r.s === 'rival') { if (age >= 6 && p < .2) { set(r, 'friend', slot); say('again', key, A); } } } }
/** everybody who likes this one right now */
export const fansOf = (v, k) => relsOf(v, k).filter(r => r.s === 'crush' && r.c === r.k);
/** what you can change, by talking to them or cooking for them */
export const act = { go: (v, key, slot) => { const r = v.rel?.[key]; if (r?.s !== 'crush') return false; r.go = slot; return true; }, stay: (v, key, slot) => { const r = v.rel?.[key]; if (r?.s !== 'crush') return false; set(r, 'friend', slot); r.h = -14; return true; }, peace: (v, key, slot) => { const r = v.rel?.[key], [a, b] = key.split('|'); if (r?.s !== 'rival') return false; set(r, 'friend', slot); news(v, 'again', a, b, slot); return true; },
  /* advice for a couple that is struggling: once a day each. Some advice fits better than other */
  mend: (v, key, n, slot, day) => { const r = v.rel?.[key]; if (!r || r.m === undefined || r.h2 === day) return false; r.h2 = day; r.m = Math.min(100, r.m + n); if (n > 15) r.go = slot; return { fine: r.m >= TROUBLE, m: r.m }; },
  dated: (v, key, good, slot) => { const r = v.rel?.[key], [a, b] = key.split('|'); if (!r || !['crush', 'dating', 'engaged', 'married'].includes(r.s)) return false; const first = r.s === 'crush', was = r.m; if (first && [a, b].some(k => relsOf(v, k).some(q => q.key !== key && ['dating', 'engaged', 'married'].includes(q.s)))) { set(r, 'friend', slot); r.h = -14; return false; } r.go = 0; r.l = slot; if (first && !good) { r.bad = (r.bad || 0) + 1; if (r.bad > 1) { set(r, 'friend', slot); r.h = -14; } return { first, good }; } if (first) { set(r, 'dating', slot); r.m = 76; news(v, 'dating', a, b, slot); } else r.m = Math.max(0, Math.min(100, (r.m ?? 70) + (good ? 22 : 4))); r.n = (r.n || 0) + 1; r.l = slot; return { first, good, saved: !first && was < TROUBLE && r.m >= TROUBLE }; },
  wed: (v, key, slot) => { const r = v.rel?.[key], [a, b] = key.split('|'); if (r?.s !== 'engaged') return false; set(r, 'married', slot); r.f = 100; r.m = 95; news(v, 'married', a, b, slot); return true; } };
/** the wedding that is waiting for you, if there is one */
export const wedding = (v, slot) => { const e = Object.entries(v.rel || {}).find(([, r]) => r.s === 'engaged' && (slot - r.d >= 2 || r.w)); return e ? { key: e[0], a: e[0].split('|')[0], b: e[0].split('|')[1], ...e[1] } : null; };
