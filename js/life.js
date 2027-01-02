// What the neighbors do all day, and what they have from it: they fish, grow things, catch bugs, collect, bake and chop wood. They sell it for the same coins as you, and make things from the rest. Only numbers, no pictures.
import { hash } from './draw.js';
import { isGirl, VILLAGERS } from './critters.js';
import { CROPS, EXTRA, FISH } from './data.js';
import { GEMS } from './gems.js';
const num = k => [...k].reduce((a, q) => a * 31 + q.charCodeAt(0) | 0, 7) >>> 0;
/** what each kind likes to do with a day, the favorite first */
export const LIKE = { sweet: ['garden', 'forage', 'bake'], foodie: ['bake', 'fish', 'garden'], brainy: ['bugs', 'forage', 'fish'], fancy: ['forage', 'garden', 'bugs'], sleepy: ['fish', 'forage', 'bugs'], sporty: ['fish', 'wood', 'bugs'], shy: ['garden', 'bugs', 'forage'], cheeky: ['bugs', 'wood', 'fish'], grumpy: ['wood', 'fish', 'garden'] };
const kind = k => VILLAGERS[k]?.[7] || 'cheeky', A = {}, list = (n, f) => A[n] || (A[n] = f());
/** what there is to find: [what, how often]. Cheap things often, dear ones almost never */
const THERE = { fish: () => list('fish', () => Object.entries(FISH).filter(([, o]) => !o.leg && (!o.isle || o.isle === 'vil') && o.sell < 90).map(([q, o]) => [q, 1 / (4 + o.sell)])), bugs: () => list('bugs', () => Object.entries(EXTRA).filter(([, o]) => o.bug && ['out', 'any'].includes(o.at)).map(([q, o]) => [q, o.w || 1])), garden: () => [['radish', 3], ['carrot', 4], ['berry', 3], ['sun', 2], ['pumpkin', .7], ['lily', .5]], forage: () => [['apple', 4], ['shell', 3], ['acorn', 3], ['honey', 2], ['shroom', 2], ['nut', 2], ['pearl', .15]], bake: () => [['cookie', 4], ['pie', 3], ['omel', 2], ['fries', 2], ['cupc', .4]], wood: () => [['wood', 5], ['stone', 3]], cave: () => [['ore', 4], ['stone', 3], ['mooze', 3], ['mbone', 2], ['mfang', 2], ...list('gems', () => Object.entries(EXTRA).concat(Object.entries(GEMS)).filter(([, o]) => o.gem && !o.fossil && (o.floor || 0) < 14).map(([q, o]) => [q, (o.w || 1) * .25]))] };
/** one thing from a day's work. z: a number from 0 to 1 */
export const find = (act, z) => { const L = THERE[act]?.(); if (!L) return null; let q = z * L.reduce((a, b) => a + b[1], 0); return (L.find(b => (q -= b[1]) <= 0) || L[0])[0]; };
export const ACT = { fish: 'fishing', garden: 'gardening', bugs: 'catching bugs', forage: 'collecting things', bake: 'baking', wood: 'chopping wood', cave: 'exploring the dungeon' };
/** who dares to go down. Some can't wait, some would rather not */
export const BRAVE = { sporty: .16, grumpy: .12, cheeky: .14, brainy: .1, fancy: .04, foodie: .05, sleepy: .03, sweet: .03, shy: .02 };
/** what it's worth, exactly like when you sell it */
export const worthOf = q => q === 'wood' || q === 'stone' ? 0 : (CROPS[q] || EXTRA[q] || GEMS[q])?.sell || 0;
/** what something costs them to make: seeds for the garden, eggs and flour for baking */
const costs = (act, q) => act === 'garden' ? CROPS[q]?.seed || 0 : act === 'bake' ? Math.max(1, Math.round(worthOf(q) * .3)) : 0;
export const put = (e, q, n = 1) => { const g = e.g || (e.g = {}); g[q] = (g[q] || 0) + n; if (g[q] <= 0) delete g[q]; };
/** which pictures they keep: the two newest with one of you, and the newest of their own. Pictures from before frames stay as they are */
export const onWall = L => { const N = L.filter(p => p.p), K = new Set([...N.filter(p => p.l).slice(-2), ...N.filter(p => !p.l).slice(-1)]); return L.filter(p => !p.p || K.has(p)); };
/** remember it. They tell you about it later */
export const note = (e, day, t, k, n = 1, c = 0) => { e.j = [...(e.j || []), { d: day, t, k, n, c }].slice(-7); };
/** things they can make, with the same materials as you */
export const MAKE = { c_chair: { wood: 14 }, c_table: { wood: 22 }, c_shelf: { wood: 12 }, c_rocks: { stone: 20, wood: 6 }, k_path: { wood: 4, shell: 2 }, k_chime: { wood: 8, shell: 4 }, k_tower: { stone: 12 }, k_feeder: { wood: 14, acorn: 1 } };
/** how much somebody likes to work, from 0 to 1. It's who they are: some can't stop, some never start. Most are like others of their kind, and everybody is a little different */
const WORKS = { sporty: .68, grumpy: .64, brainy: .62, foodie: .54, sweet: .55, shy: .46, cheeky: .38, fancy: .34, sleepy: .17 };
export const drive = k => Math.max(.03, Math.min(1, (WORKS[kind(k)] ?? .5) + (hash(num(k) % 9973, 211) - .5) * .62));
/** how hard they go today. Everybody has good days and days off */
export const zeal = (k, day) => { const d = drive(k), r = z => hash(day % 99991, num(k) % 971 + z); return r(220) < .3 - d * .3 ? 0 : Math.max(.1, Math.min(1, d + (r(221) - .5) * .5)); };
/** in words: 3 can't stop, 2 works hard, 1 takes it easy, 0 hardly ever works */
export const worker = k => { const d = drive(k); return d > .78 ? 3 : d > .5 ? 2 : d > .24 ? 1 : 0; };
export const WORKER = ['Hardly ever works', 'Takes it easy', 'Works hard', 'Never stops working'];
/** the day of one of them: work, sell, and maybe make something */
export function liveDay(e, k, day) { const r = z => hash(day % 99991, num(k) % 967 + z), L = LIKE[kind(k)], done = e.cd === day ? e.cn || 0 : 0; let got = 0;
  /* how much they bring home depends on who they are, how they feel today and a bit of luck */ const Z = zeal(k, day), times = Z < .08 ? 0 : Z < .45 ? 1 : Z < .8 ? r(66) < .55 ? 2 : 1 : r(66) < .5 ? 3 : 2; if (!times) note(e, day, 'rest', '', 1); else if (times > 2) note(e, day, 'hard', '', 1);
  for (let i = 0; i < times; i++) { const act = r(60 + i) < .6 ? L[0] : L[1 + Math.floor(r(62 + i) * 2)], n = Math.max(0, 1 + Math.floor(r(64 + i) * (1.7 + Z * 1.5)) - (i ? 0 : done)), C = {}; for (let j = 0; j < n; j++) { const q = find(act, r((i > 1 ? 180 : 70 + i * 10) + j)); if (!q) continue; const c = costs(act, q); if (c > e.m) continue; e.m -= c; const m = q === 'wood' ? 3 : q === 'stone' ? 2 : 1; put(e, q, m); C[q] = (C[q] || 0) + m; got++; } const top = Object.keys(C).sort((a, b) => worthOf(b) - worthOf(a))[0]; if (top) note(e, day, act, top, C[top]); }
  /* a trip to the dungeon. They get a little further every time */ const down = times && r(95) < (BRAVE[kind(k)] ?? .06); if (down) { e.lv = Math.min(60, (e.lv || 0) + 1 + Math.floor(r(96) * 3)); const C = {}; for (let j = 0; j < 2 + Math.min(3, e.lv / 14); j++) { const q = find('cave', r(110 + j)); if (q) { put(e, q); C[q] = (C[q] || 0) + 1; } } const top = Object.keys(C).sort((a, b) => worthOf(b) - worthOf(a))[0]; note(e, day, 'cave', top, C[top], e.lv); }
  /* wood for the workbench: everybody picks some up on the way */ put(e, 'wood', 2 + Math.floor(r(90) * 3)); if (r(91) < .5) put(e, 'stone', 2);
  const keep = Object.keys(e.g || {}).sort((a, b) => hash(num(a) % 9973, num(k) % 97) - hash(num(b) % 9973, num(k) % 97))[0]; let c = 0, n = 0; for (const q of Object.keys(e.g || {})) { const w = worthOf(q), a = e.g[q], safe = ['shell', 'acorn'].includes(q) ? 4 : q === keep ? 1 : 0; if (!w || a <= safe) continue; c += w * (a - safe); n += a - safe; put(e, q, safe - a); } if (n) { e.m += c; note(e, day, 'sold', '', n, c); } /* and everybody has to eat */ e.m -= Math.min(Math.max(0, e.m - 5), 1 + Math.floor(r(97) * (1.5 + 4 * Z)));
  for (const q of ['wood', 'stone']) if (e.g?.[q] > 60) e.g[q] = 60;
  if (!e.todo && r(92) < .3) { const M = Object.keys(MAKE).filter(q => !(e.mk || []).includes(q) && (q[0] === 'k' || e.l > 0) && Object.entries(MAKE[q]).every(([i, a]) => (e.g?.[i] || 0) >= a)), q = M[Math.floor(r(93) * M.length)]; if (q) { for (const i in MAKE[q]) put(e, i, -MAKE[q][i]); e.mk = [...(e.mk || []), q]; e.todo = q; note(e, day, 'made', q); } }
  return down ? e.lv : 0; }
// ---- clothes. Tops: name, color, pattern, price. Hats and other things: name, which one, price. They cost what yours cost
export const TOPS = { t1: ['Cherry sweater', '#d84c5c', 'plain', 60], t2: ['Sailor shirt', '#4c7cc0', 'stripe', 70], t3: ['Mint cardigan', '#7cc8a8', 'plain', 60], t4: ['Starry hoodie', '#4c4c8c', 'star', 110], t5: ['Picnic shirt', '#e0705c', 'check', 80], t6: ['Lemon tee', '#f4cc4c', 'plain', 45], t7: ['Heart pullover', '#f090a8', 'heart', 95], t8: ['Forest flannel', '#5c8c54', 'check', 85], t9: ['Lilac blouse', '#b490dc', 'dots', 75], t10: ['Ocean two-tone', '#3c94b0', 'half', 80], t11: ['Cocoa knit', '#8c5c44', 'stripe', 70], t12: ['Peach polka tee', '#f8a880', 'dots', 65], t13: ['Midnight jacket', '#3c3450', 'plain', 120], t14: ['Snow sweater', '#dce8f4', 'star', 100], t15: ['Sunset two-tone', '#e88c4c', 'half', 80], t16: ['Plum flannel', '#8c4c7c', 'check', 85], t17: ['Sweetheart tee', '#5ca8dc', 'heart', 90], t18: ['Moss sweater', '#98a84c', 'stripe', 70] },
  HATS = { h1: ['Cozy beanie', 'beanie', 75], h2: ['Little crown', 'crown', 240], h3: ['Headphones', 'phones', 160], h4: ['Red beret', 'beret', 90], h5: ['Party hat', 'party', 55], h6: ['Straw hat', 'straw', 70], h7: ['Hair bow', 'bow', 50], h8: ['Round glasses', 'glasses', 85], h9: ['Baseball cap', 'cap', 60], h10: ['Warm scarf', 'scarf', 65], h11: ['Yellow tie', 'tie', 55], h12: ['Flower clip', 'flower', 40] };
/** who it's made for: g for girls, b for boys. Everything else is for everybody */
export const FIT = { t7: 'g', t9: 'g', t12: 'g', t17: 'g', h7: 'g', h12: 'g', t8: 'b', t10: 'b', t13: 'b', h9: 'b', h11: 'b' }, fits = (k, id) => !FIT[id] || FIT[id] === (isGirl(k) ? 'g' : 'b');
/** everybody has their own taste: 2 loves it, 1 it's fine, 0 not their thing. Some tell you, some are too polite */
export const taste = (k, id) => { const z = hash(num(k) % 9973, num(id) % 997 + 31); return z < .28 ? 0 : z < .62 ? 1 : 2; }, polite = (k, id) => hash(num(k) % 9973, num(id) % 991 + 57) < ({ sweet: .9, shy: .85, foodie: .6, sleepy: .5, sporty: .4, cheeky: .3, brainy: .2, fancy: .2, grumpy: .05 }[VILLAGERS[k]?.[7]] ?? .5), putsOn = (k, e, id) => fits(k, id) && !(e.gf?.includes(id) && !taste(k, id));
export const canWear = k => VILLAGERS[k]?.[1] !== 'monster';
/** what they feel like wearing today: something from their closet, or what they came in */
export const wears = (k, e, day) => { const C = e?.cl; if (!C?.length || !canWear(k)) return null; const r = z => hash(day % 99991, num(k) % 953 + z), now = e.on?.d === day && putsOn(k, e, e.on.id) ? e.on.id : '', T = now && TOPS[now] ? [now] : C.filter(q => TOPS[q] && putsOn(k, e, q)), H = now && HATS[now] ? [now] : C.filter(q => HATS[q] && putsOn(k, e, q)), t = T.length && (TOPS[now] || r(1) < .8) ? TOPS[T[Math.floor(r(2) * T.length)]] : null, h = H.length && (HATS[now] || r(3) < .7) ? HATS[H[Math.floor(r(4) * H.length)]] : null; return t || h ? [t?.[1] || '', t?.[2] || '', h?.[1] || ''] : null; };
// ---- jobs at the café
const JOBS = ['order', 'drink', 'cook', 'carry'], FAV = { sweet: 'order', foodie: 'cook', brainy: 'order', fancy: 'order', sleepy: 'drink', sporty: 'carry', shy: 'drink', cheeky: 'carry', grumpy: 'cook' };
/** the job somebody loves, and the one they can't stand. Most are like the others of their kind, some surprise you */
export const jobLove = k => hash(num(k) % 9973, 101) < .65 ? FAV[kind(k)] : JOBS[Math.floor(hash(num(k) % 9973, 102) * 4)], jobHate = k => { const L = JOBS.filter(j => j !== jobLove(k)); return L[Math.floor(hash(num(k) % 9973, 103) * 3)]; };
export const JOBSAY = { order: 'taking orders', drink: 'making drinks', cook: 'cooking', carry: 'carrying trays' };
