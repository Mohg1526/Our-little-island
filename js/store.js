// The shared island. Every change goes through act(), so the two-phone version can run the very same changes safely.
import { step as socialStep, act as BOND } from './social.js';
import { PROJ, bonus } from './project.js';
import { tomorrow, waiting } from './sites.js';
import { START_SEEDS, START_BAG, WALLED, MEALS, fresh, upgrade, bedCost, growMs, leftMs, stageOf, CROPS, EXTRA, GOALS, STAIRS, BRIDGE, PLANS, BIGGER, GROW, PANTRY, cafeLevel } from './data.js';
import { YARD } from './yard.js';
import { PIECES, halve, lineUp } from './fences.js';
import { VSTART } from './homes.js';
import { FURN } from './home.js';
import './decor.js';
import './sets.js';
import './more.js';
import { hash } from './draw.js';
import { MOVED, land as onIsle } from './isles.js';
import { SKILLS, WORTH, levelOf, paidTo, coinsAt, trophyAt, lv } from './skills.js';
import './trophies.js';
const BARE_W = 14, BARE_F = 10, KEY = 'our-little-island', ME = 'our-little-island-me';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export let me = read(ME) || { id: 'p' + Math.random().toString(36).slice(2, 10), look: null };
/* you said who you are on this new phone: from now on this phone is that person. See whoAmI in game.js */
{ const b = read('our-little-island-be'); if (b && b.id) { me = { ...me, id: b.id, look: b.l || me.look, code: b.code }; try { localStorage.setItem(ME, JSON.stringify(me)); localStorage.removeItem('our-little-island-be'); } catch { } } }
/* ---- bags. Each of you has your own: s.mine[who] = { seeds, crops, bag }. s.box is the chest you share.
   Everywhere in the game s.seeds, s.crops and s.bag mean the bag of whoever plays on this phone. They are only links to s.mine, and are left empty when the island is saved */
const PARTS = ['seeds', 'crops', 'bag'], pour = (from, to) => { for (const k in from) if (from[k] > 0) to[k] = (to[k] || 0) + from[k]; };
export const pack = s => { if (s.mine?.[me.id]) for (const p of PARTS) s.mine[me.id][p] = s[p]; return JSON.stringify({ ...s, seeds: {}, crops: {}, bag: {} }); };
const pocket = (s, id) => { if (!s.mine) s.mine = {}; if (!s.mine[id]) s.mine[id] = { seeds: { ...START_SEEDS }, crops: {}, bag: s.nb === 1 ? { ...START_BAG } : {} }; for (const p of PARTS) if (!s.mine[id][p]) s.mine[id][p] = {}; return s.mine[id]; };
/** frames in a bag remember which photo is in them: pics = { frame: [photos] } */
const printed = (b, k, ...ids) => { if (!b.pics) b.pics = {}; b.pics[k] = [...ids, ...(b.pics[k] || [])]; };
/** some frames left a bag for another one. Photos only go along once there are fewer frames than photos */
const carry = (from, to, k) => { const L = from.pics?.[k]; if (!L) return; const over = L.length - (from.bag[k] || 0); if (over > 0) { const go = L.splice(0, over); if (to) printed(to, k, ...go); } if (!L.length) delete from.pics[k]; };
const CHEST = [[524, 408], [560, 412], [500, 420], [346, 410], [320, 420], [470, 412], [300, 420], [560, 420], [380, 440], [440, 440]];
const bags = (s, was, alone) => { if (!s.box) s.box = {}; for (const p of PARTS) if (!s.box[p]) s.box[p] = {}; if (!was.nb) { s.nb = 2; if (alone) s.mine = { [me.id]: { seeds: {}, crops: {}, bag: {} } }; else s.moved = 1; }
  const to = alone ? pocket(s, me.id) : s.box, m = pocket(s, me.id); for (const p of PARTS) { pour(s[p], to[p]); s[p] = m[p]; }
  if (!s.yard.some(f => f.k === 'share')) { const [x, y] = CHEST.find(([x, y]) => !s.yard.some(f => Math.abs(f.x - x) < 34 && Math.abs(f.y - y) < 24)) || CHEST[0]; s.yard = [...s.yard, { id: 'share', k: 'share', x, y }]; } return s; };
/* two things once shared a name with something else */
/** soil that was dug a few steps off moves into the row and the column of what is next to it */
const evenSoil = L => { const A = L.map(f => ({ ...f })), B = A.filter(f => YARD[f.k]?.bed), done = B.filter(f => f.k !== 'soil'), rest = B.filter(f => f.k === 'soil').sort((a, b) => a.y - b.y || a.x - b.x), hw = f => f.k === 'soil' ? 15 : YARD[f.k].hw;
  const side = f => done.filter(q => (q.m || '') === (f.m || '') && Math.abs(q.y - f.y) < 6 && Math.abs(q.x - f.x) < hw(q) + 24).sort((a, b) => (a.k === 'soil') - (b.k === 'soil'))[0], over = f => done.find(q => q.k === 'soil' && (q.m || '') === (f.m || '') && Math.abs(q.x - f.x) < 6 && Math.abs(q.y - f.y) > 15 && Math.abs(q.y - f.y) < 32);
  while (rest.length) { let i = rest.findIndex(f => side(f)?.k !== 'soil' && side(f)); if (i < 0) i = rest.findIndex(side); if (i < 0) i = rest.findIndex(over); const [f] = rest.splice(Math.max(0, i), 1), a = side(f), b = over(f); if (a) { f.y = a.y; if (a.k === 'soil') f.x = a.x + Math.sign(f.x - a.x) * 30; } else if (b && Math.abs(b.y - f.y) < 24) f.y = b.y + Math.sign(f.y - b.y) * 24; if (b) f.x = b.x; done.push(f); } return A; };
const whole = (w, alone) => { const s = { ...fresh(), ...upgrade(w) }; /* the café used to grow by itself: it keeps the size it has */ if (s.vil && s.vil.lvl === undefined) s.vil = { ...s.vil, lvl: cafeLevel(s.vil.pts || 0) }; for (const o of [s.crops, s.book]) for (const [a, b] of [['gold', 'gkoi'], ['tea', 'btea']]) if (o[a]) { o[b] = (o[b] || 0) + o[a]; delete o[a]; } if (!s.soilv) { s.yard = evenSoil(s.yard); if (s.fields) s.fields = evenSoil(s.fields); s.soilv = 1; } if (!s.bedv) { s.furn = s.furn.map(f => /(^|_)bed$/.test(f.k) && !f.r && f.y > 170 && f.y < 181 ? { ...f, y: 153 } : f); s.bedv = 1; } if (!w.wallv) { s.furn = [...s.furn, ...WALLED()]; s.wallv = 1; }   // the islands grew: gardens and buildings on them move along to where the old part of the island is now
  if (!w.wide) { s.wide = 1; for (const f of s.fields || []) if (MOVED[f.m]) { f.x += MOVED[f.m][0]; f.y += MOVED[f.m][1]; } for (const k in s.build || {}) { const b = s.build[k]; if (MOVED[b.m]) { b.x += MOVED[b.m][0]; b.y += MOVED[b.m][1]; } } for (const k in s.cut || {}) if (MOVED[k.split(':')[0]]) delete s.cut[k]; }
  // things used to pay far too much. What was saved up back then is worth less now, once
  if (!w.cents) { s.cents = 1; if (s.coins > 200) s.coins = Math.max(200, Math.round(s.coins * .4)); }
  bags(s, w, alone);
  // for a moment the four islands were big from the start. Whatever stood on land that isn't there yet comes back
  if (!w.grow) { s.grow = {}; const off = (m, x, y) => MOVED[m] && [[-18, 0], [18, 0], [0, -14], [0, 16]].some(([a, b]) => !onIsle(m, x + a, y + b, 0)); s.fields = (s.fields || []).filter(f => { if (!off(f.m, f.x, f.y)) return true; const p = s.plots[f.id + '0']; if (p) { s.box.seeds[p.k] = (s.box.seeds[p.k] || 0) + 1; delete s.plots[f.id + '0']; } return false; }); for (const k in s.build || {}) if (off(s.build[k].m, s.build[k].x, s.build[k].y)) delete s.build[k]; }
  // the animal village
  if (!s.isles.vil) s.isles = { ...s.isles, vil: 1 }; if (!s.vyard || !s.vyard.some(f => f.k === 'vcafe')) s.vyard = [...(s.vyard || []), ...VSTART.filter(q => !(s.vyard || []).some(f => f.id === q[0])).map(([id, k, x, y]) => ({ id, k, x, y }))]; if (!s.vpaths) s.vpaths = {};
  // the docks are yours now: move them, turn them, put them away
  if (!w.docks) { s.docks = 1; s.yard = [...s.yard, { id: 'dock0', k: 'dock', x: 575, y: 368 }]; s.vyard = [...s.vyard, { id: 'dock1', k: 'dock', x: 742, y: 378 }]; } if (!s.pool) s.pool = {}; if (!s.vpool) s.vpool = {};
  // fences and gates are on the same squares as the paths now
  if (!w.lined) { s.lined = 1; s.bag = { ...s.bag }; s.yard = lineUp(s.yard, s.bag); s.vyard = lineUp(s.vyard, s.bag); }
  // turning goes in steps of 45 degrees now: what was the other way around is half way around
  if (!w.turned) { s.turned = 1; for (const f of [...s.yard, ...s.vyard]) if (f.r) f.r = 4; }
  // a piece of fence is one square now: each old one turns into two, in the bags too
  if (!w.halved) { s.halved = 1; s.yard = halve(s.yard); s.vyard = halve(s.vyard); if (w.mine) for (const b of new Set([s.bag, s.box?.bag, ...Object.keys(s.mine || {}).filter(k => k !== me.id).map(k => s.mine[k].bag)])) if (b) for (const k of PIECES) if (b[k] > 0) b[k] *= 2; }
  return s; };
const saved = read(KEY); export let S = whole(saved || fresh(), true);
/* Things this version doesn't know are kept aside, never thrown away, and come back as soon as it knows them. Only works once every file is loaded, so game.js gives the sign */
let allIn = 0; const known = s => { if (!allIn || !s) return; const ok = f => YARD[f.k] || FURN[f.k], K = s.unk || [], list = w => w === 'yard' ? s.yard : w === 'furn' ? s.furn : w === 'vyard' ? s.vyard || (s.vyard = []) : (s.iyard || (s.iyard = {}))[w.slice(2)] || (s.iyard[w.slice(2)] = []), left = []; for (const [w, f] of K) if (ok(f)) { if (!list(w).some(q => q.id === f.id)) list(w).push(f); } else left.push([w, f]); const sift = (w, L) => (L || []).filter(f => ok(f) || (left.push([w, f]), false)); s.yard = sift('yard', s.yard); s.furn = sift('furn', s.furn); s.vyard = sift('vyard', s.vyard); for (const k in s.iyard || {}) s.iyard[k] = sift('i:' + k, s.iyard[k]); if (left.length) s.unk = left; else delete s.unk; };
export const loaded = () => { allIn = 1; known(S); };
export const saveMe = () => write(ME, me);
const subs = []; export const onChange = f => subs.push(f);
const save = (k, s, code) => { try { localStorage.setItem(k, code ? `{"code":${JSON.stringify(code)},"S":${pack(s)}}` : pack(s)); } catch { } };
let remote = null, wait = false, late = null; const SHARED = KEY + '-shared';
/** make a change. On a shared island the same change is also sent off to run there. */
const newId = c => c + Math.random().toString(36).slice(2, 9);
export const act = f => { if (wait) { late && late(); return false; } const n = structuredClone(S), r = f(n); if (r === false || r === undefined) return r; if (remote && guard && !guard()) return false; S = n; if (remote) remote(f); else save(KEY, S); subs.forEach(q => q()); return r; };
/** a newer version of the shared island arrived */
export const open = w => whole(JSON.parse(w)); let guard = null; export const guarded = f => { guard = f; };
export const apply = (w, code) => { S = w; known(S); save(SHARED, S, code); subs.forEach(q => q()); };
export const share = f => { remote = f; wait = false; if (!f) { const w = read(KEY); S = whole(w || fresh(), true); subs.forEach(q => q()); } };
/** show the last shared island we saw while the phone connects. Nothing can change until it has. */
export const peek = (code, f) => { const c = read(SHARED); wait = true; late = f; if (c && c.code === code) { S = whole(c.S); subs.forEach(q => q()); } };
const dayGap = (a, b) => { const t = d => new Date(Math.floor(d / 10000), Math.floor(d / 100) % 100 - 1, d % 100, 12).getTime(); return a ? Math.round((t(b) - t(a)) / 864e5) : 99; };
const log = (s, a, k) => { const n = (me.look && me.look.name) || 'Someone', l = s.log || (s.log = []), z = l[l.length - 1]; if (z && z.w === me.id && z.a === a && z.k === k && Date.now() - z.t < 6e5) { z.c = (z.c || 1) + 1; z.t = Date.now(); } else l.push({ w: me.id, n, a, k: k || '', t: Date.now() }); while (l.length > 40) l.shift(); };
const add = (o, k, n) => { o[k] = (o[k] || 0) + n; if (o[k] <= 0) delete o[k]; };
const got = (s, k, n = 1) => { add(s.crops, k, n); s.book[k] = (s.book[k] || 0) + n; };
const got2 = (s, k) => add(s.crops, k, 1);
const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
/** the first time something ever happens is kept as a memory */
const mem = (s, k) => { if (!s.mem) s.mem = {}; if (s.mem[k]) return false; s.mem[k] = [Date.now(), (me.look && me.look.name) || '']; return true; };
/** practice makes better. A good meal gives you a quarter more for a while */
/** everything put up outside: at home, in the village, and on each island once its bridge is there */
const yards = s => [s.yard, s.vyard || [], ...Object.values(s.iyard || {})], yardOf = (s, m) => m === 'vil' ? s.vyard : !m || m === 'out' ? s.yard : (s.iyard || (s.iyard = {}))[m] || (s.iyard[m] = []), pathOf = (s, m) => m === 'vil' ? s.vpaths : !m || m === 'out' ? s.paths : (s.ipaths || (s.ipaths = {}))[m] || (s.ipaths[m] = {});
const both = s => yards(s).flat(), vil = s => s.vil || (s.vil = { lvl: 0, folk: {}, seen: {}, pts: 0, q: [], last: 0 });
/** hands out every prize there are enough stars for. Clothes belong to both, the rest goes in your bag */
const igWon = (s, q, goals, prize) => { const won = []; if (!q.w) q.w = {}; goals.forEach((g, i) => { if (q.n >= g && !q.w[i]) { const [t, k, n] = prize[i]; q.w[i] = 1; if (t === 'own') s.own[k] = 1; else add(s[t], k, n); won.push(i); } }); return won; };
/** hearts for somebody in the village. Some levels come with a present */
/** once a day counts for each of you: your own key for a thing. Before, it was shared */
export const mineK = id => me.id + '|' + id, own = D => { const o = {}, p = me.id + '|'; for (const k in D) if (k.startsWith(p)) o[k.slice(p.length)] = D[k]; return o; };
/** your own friendship with a neighbor: f how close, g, fd, bd, tea and ch the last day of a gift, a favor, a birthday wish, a tea and a hug. Everybody starts with what you two had together before */
export const myBond = f => f?.me?.[me.id] || f || {};
const bond = f => { const M = f.me || (f.me = {}); return M[me.id] || (M[me.id] = Object.fromEntries(['f', 'g', 'fd', 'bd', 'tea', 'ch'].filter(q => f[q]).map(q => [q, f[q]]))); };
const fond = (s, k, n) => { const f0 = vil(s).folk[k]; if (!f0) return {}; const f = bond(f0), a = rankOf2(f.f || 0); f.f = (f.f || 0) + n; const b = rankOf2(f.f); if (b <= a) return {}; const what = ['', 'o_tul3', 'o_tul2', 'o_birdc', 'o_theart'][b]; if (what && YARD[what]) add(s.bag, what, 1); return { up: b, what }; }, rankOf2 = f => [5, 14, 28, 50].filter(n => f >= n).length;
const gear = s => { const A = s.arms || (s.arms = {}); return A[me.id] || (A[me.id] = { w: { stick: 1 }, on: 'stick', pick: 0, lamp: 0, mail: 0, pot: 2, mpot: 0, bomb: 0 }); };
const gain = (s, k, n) => { if (!s.xp) s.xp = {}; const X = s.xp[me.id] || (s.xp[me.id] = {}), a = paidTo(X, k); X.n = (me.look && me.look.name) || ''; X[k] = (X[k] || 0) + Math.round(n * (me.fed && me.fed.t > Date.now() ? 1.25 : 1)); for (let l = a + 1; l <= levelOf(X[k]); l++) { s.coins += coinsAt(l); const t = trophyAt(k, l); if (t) add(s.bag, t, 1); } (X.paid || (X.paid = {}))[k] = Math.max(a, levelOf(X[k])); };
const did = (s, k, n = 1) => { if (WORTH[k]) gain(s, WORTH[k][0], WORTH[k][1] * n); if (!s.did[k]) mem(s, k); s.did[k] = (s.did[k] || 0) + n; const d = today(); if (s.today.day !== d) s.today = { day: d, n: {}, got: {} }; const m = s.today.n[me.id] || (s.today.n[me.id] = {}); m[k] = (m[k] || 0) + n; };
/** smaller beds count as a part of a big one */ const PART = { bed4: 1, bed3: 1, bed2: .5, bed1: .25 };
/** what the next one costs: n places for plants */ export const bedPrice = (s, n) => { const c = bedCost(Math.max(1, Math.round(bedsOwned(s)))); return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, k === 'coins' ? Math.round(v * n / 40) * 10 : Math.ceil(v * n / 4)])); };
export const bedsOwned = s => s.yard.reduce((n, f) => n + (PART[f.k] || 0), 0) + [s.box, ...Object.values(s.mine)].reduce((n, q) => n + Object.keys(PART).reduce((m, k) => m + (q.bag[k] || 0) * PART[k], 0), 0);
export const can = (s, c) => Object.keys(c).every(k => (s[k] || 0) >= c[k]);
const pay = (s, c) => { if (!can(s, c)) return false; for (const k in c) s[k] -= c[k]; return true; };
export const Do = {
  plant: (id, k) => act(s => { if (s.plots[id] || !(s.seeds[k] > 0)) return false; if ((CROPS[k].isle || '') !== ((s.fields || []).find(f => f.id === id.slice(0, -1))?.m || '')) return false; add(s.seeds, k, -1); const mx = s.soil?.[id]; if (mx) delete s.soil[id]; s.plots[id] = { k, t: Date.now(), w: mx === 'moist' ? { rain: 1, [me.id]: 1 } : {}, ...(mx ? { m: mx } : {}), ...(s.proj?.amber?.n ? { b: s.proj.amber.n } : {}), ...((q => q ? { in: 1, ...(q.m === 'green' ? { g: 1 } : {}) } : {})(s.furn.find(q => q.id === id.slice(0, -1)))) }; did(s, 'plant'); log(s, 'planted', k); return true; }),
  water: id => act(s => { const p = s.plots[id]; if (!p || p.w[me.id] || leftMs(p, Date.now()) <= 0) return false; p.w[me.id] = 1; did(s, 'water'); log(s, 'watered', p.k); return true; }),
  pick: (id, full) => act(s => { const p = s.plots[id]; if (!p || stageOf(p, Date.now()) < 3) return false; const n = 1 + (Object.keys(p.w).filter(k => k !== 'rain').length > 1 ? 1 : 0) + (full && CROPS[p.k].moon ? 1 : 0) + (hash(p.t % 1e6 | 0, 17) < (lv(s, me.id, 'farm') - 1) * .01 ? 1 : 0) + (p.m === 'more' ? 1 : 0), what = p.m === 'gold' ? 'au_' + p.k : p.k, seed = p.k === 'star' ? 0 : hash(p.t % 1e6 | 0, 5) < .45 ? 1 : 0; got(s, what, n); if (seed) add(s.seeds, p.k, 1); delete s.plots[id]; did(s, 'harvest'); log(s, 'picked', p.k); return { k: what, n, seed }; }),
  /** a soil mix goes into empty ground. ids: where, as far as it lasts */
  mixIn: (ids, k) => act(s => { let n = 0; const M = s.soil || (s.soil = {}); for (const id of ids) { if (s.plots[id] || M[id] || !(s.kit?.['s_' + k] > 0)) continue; s.kit['s_' + k]--; M[id] = k; n++; } return n || false; }),
  // ---- the shops of the neighbors. v.biz[kind] = { who, l: size, on: still collecting, got, lw: day the bigger one is finished, b: it stood somewhere once, sold }
  /** you promised to help: now you can both put things in. l 0: a new shop, more: a bigger one */
  bizOn: (k, who) => act(s => { const v = vil(s), B = v.biz || (v.biz = {}), q = B[k]; if (q) { if (q.on || !q.b || q.l > 2 || waiting({ w: q.lw })) return false; q.on = 1; q.got = {}; return true; } B[k] = { who, l: 0, on: 1, got: {} }; log(s, 'helps with a new shop', k); return true; }),
  bizGive: (k, c, need) => act(s => { const q = vil(s).biz?.[k]; if (!q || !q.on || !(need[c] > 0)) return false; const n = Math.min(s[c] || 0, need[c] - (q.got[c] || 0)); if (n <= 0) return false; s[c] -= n; q.got = { ...q.got, [c]: (q.got[c] || 0) + n }; if (!Object.keys(need).every(i => (q.got[i] || 0) >= need[i])) return { n }; q.on = 0; q.got = {}; q.l += 1; if (q.l === 1) add(s.bag, 'vb_' + k, 1); else q.lw = tomorrow(); did(s, 'bigger'); log(s, q.l > 1 ? 'made a shop bigger' : 'helped to open a shop', k); return { n, full: q.l }; }),
  bizWho: (k, was, who) => act(s => { const q = vil(s).biz?.[k]; if (!q || q.who !== was) return false; q.who = who; return true; }),
  /** the little shop you built after the first bridge moves into the village */
  bizOld: () => act(s => { if (!s.build?.shop) return false; s.build = { ...s.build }; delete s.build.shop; const v = vil(s), B = v.biz || (v.biz = {}); if (B.deco && B.deco.l) return { had: 1 }; B.deco = { who: 'tansy', l: 1, on: 0, got: {} }; add(s.bag, 'vb_deco', 1); return true; }),
  /** things in there are sold once a day to each of you. give: what you get */
  bizBuy: (k, day, id, pay, give, many) => act(s => { const q = vil(s).biz?.[k]; if (!q || s.coins < pay) return false; if (q.sold?.day !== day) q.sold = { day, n: {} }; const me1 = mineK(id); if (!many && q.sold.n[me1] || give.own && s.own[give.own]) return false; s.coins -= pay; if (!many) q.sold.n[me1] = 1; if (give.own) s.own[give.own] = 1; if (give.bag) add(s.bag, give.bag, give.n || 1); if (give.kit) { const K = s.kit || (s.kit = {}); K[give.kit] = (K[give.kit] || 0) + (give.n || 1); } did(s, 'furn'); return true; }),
  buyKit: (k, n, pay) => act(s => { if (s.coins < pay) return false; s.coins -= pay; const K = s.kit || (s.kit = {}); K[k] = (K[k] || 0) + n; return true; }),
  find: (day, id, k) => act(s => { if (s.found.day !== day) s.found = { day, ids: {} }; if (s.found.ids[mineK(id)]) return false; s.found.ids[mineK(id)] = 1; if (k === 'log' || k === 'bould' || k.startsWith('tree:')) { const q = k === 'bould' ? 'stone' : 'wood'; s[q] = (s[q] || 0) + (k[0] === 't' ? 6 : 8); gain(s, 'chop', 8); } else if (k !== 'wood' && k !== 'stone') got(s, k, 1); else s[k] = (s[k] || 0) + (k === 'wood' ? 3 : 2); did(s, 'find'); return true; }),
  /** a tree or rock comes down. key: on another island, id: in your own yard */
  chop: (key, id, k, tree, n, back, sap) => act(s => { const now = Date.now(), f = key ? null : s.yard.find(q => q.id === id); if (key ? s.cut?.[key] && (s.cut[key][1] || now - s.cut[key][0] < back) : !f || f.cut && now - f.cut < back) return false; if (key) (s.cut || (s.cut = {}))[key] = [now]; else f.cut = now; s[tree ? 'wood' : 'stone'] = (s[tree ? 'wood' : 'stone'] || 0) + n; const got2 = sap && hash(now % 1e6 | 0, 9) < .3 ? sap : 0; if (got2) add(s.bag, got2, 1); did(s, tree ? 'chop' : 'break'); log(s, tree ? 'chopped a tree' : 'broke a rock'); return { sap: got2 }; }),
  uproot: (key, id) => act(s => { if (key) { if (!s.cut?.[key] || s.cut[key][1]) return false; s.cut[key] = [s.cut[key][0], 1]; } else { const i = s.yard.findIndex(q => q.id === id); if (i < 0) return false; s.yard.splice(i, 1); } s.wood = (s.wood || 0) + 1; return true; }),
  /** saplings that are old enough become real trees */
  ripen: grown => act(s => { let n = 0; for (const f of both(s)) { const o = grown(f.k); if (o && Date.now() - f.t > o.hours * 36e5) { f.k = o.grow; delete f.t; delete f.w; n++; log(s, 'grew a tree'); } } return n || false; }),
  nurse: (id, day) => act(s => { const f = s.yard.find(q => q.id === id); if (!f || !f.t || f.w?.[me.id] === day) return false; (f.w || (f.w = {}))[me.id] = day; f.t -= 5 * 36e5; did(s, 'water'); return true; }),
  // ---- the workbench, plates on tables, and surprises
  craft: (what, need, n) => act(s => { for (const k in need) if ((k === 'wood' || k === 'stone' || k === 'coins' ? s[k] || 0 : s.crops[k] || 0) < need[k]) return false; const [a, b] = what.split(':'); if (a === 't' && s.tools?.[b] || a === 'w' && gear(s).w[b]) return false; for (const k in need) k === 'wood' || k === 'stone' || k === 'coins' ? s[k] -= need[k] : add(s.crops, k, -need[k]); if (!b) add(s.bag, a, n); else if (a === 'k') { const K = s.kit || (s.kit = {}); K[b] = (K[b] || 0) + n; } else if (a === 't') (s.tools || (s.tools = {}))[b] = 1; else if (a === 'w') { gear(s).w[b] = 1; gear(s).on = b; } else { const g = gear(s); g[b] = (g[b] || 0) + n; } gain(s, 'work', 12); did(s, 'craft'); log(s, 'made', what); return true; }),
  useKit: k => act(s => { if (!(s.kit?.[k] > 0)) return false; s.kit[k]--; return true; }),
  feedPlant: id => act(s => { const p = s.plots[id]; if (!p || p.fed || !(s.kit?.grow > 0) || leftMs(p, Date.now()) <= 0) return false; s.kit.grow--; p.fed = 1; p.t -= growMs(p) / 2; did(s, 'water'); return true; }),
  waterAll: ids => act(s => { let n = 0; for (const id of ids) { const p = s.plots[id]; if (!p || p.w[me.id] || leftMs(p, Date.now()) <= 0) continue; p.w[me.id] = 1; n++; } if (!n) return false; did(s, 'water', n); return n; }),
  /** a plate of food on a table: { id, t: which table, i: which place, k: what, e: when somebody started eating, w: who } */
  setPlate: (t, i, k, id = newId('e')) => act(s => { const A = s.plates || (s.plates = []); if (!(s.crops[k] > 0) || A.some(q => q.t === t && q.i === i) || A.length > 40) return false; add(s.crops, k, -1); A.push({ id, t, i, k }); did(s, 'table'); return id; }),
  takePlate: id => act(s => { const A = s.plates || [], i = A.findIndex(q => q.id === id && !q.e); if (i < 0) return false; add(s.crops, A[i].k, 1); A.splice(i, 1); return true; }),
  startPlate: id => act(s => { const q = (s.plates || []).find(z => z.id === id); if (!q || q.e) return false; q.e = Date.now(); q.w = me.id; return true; }),
  endPlate: id => act(s => { const A = s.plates || [], i = A.findIndex(q => q.id === id); if (i < 0) return false; A.splice(i, 1); did(s, 'eat'); return true; }),
  surprise: (day, k, give = {}) => act(s => { if (!s.surp || s.surp.day !== day) s.surp = { day, done: {} }; if (s.surp.done[mineK(k)]) return false; s.surp.done[mineK(k)] = 1; s.coins += give.coins || 0; s.wood += give.wood || 0; s.stone += give.stone || 0; for (const q in give.crops || {}) got(s, q, give.crops[q]); for (const q in give.bag || {}) add(s.bag, q, give.bag[q]); for (const q in give.seeds || {}) add(s.seeds, q, give.seeds[q]); did(s, 'surprise'); return true; }),
  petDig: (id, day, k, n) => act(s => { const q = s.pets.find(z => z.id === id); if (!q) return false; if (q.dg?.day !== day) q.dg = { day, by: {} }; if ((q.dg.by[me.id] || 0) >= 5) return false; q.dg.by[me.id] = (q.dg.by[me.id] || 0) + 1; if (k === 'wood' || k === 'stone') s[k] += n; else got(s, k, n); return true; }),
  vparty: (day, ks) => act(s => { const v = vil(s); if (v.party === day) return false; v.party = day; for (const k of ks) fond(s, k, 2); return true; }),
  /* ---- the village. An order is { i: number, who, s: seat, t: when they came, a: when you took the order, e: when they got it, it: what they want }
     and each thing they want is { k: dish or drink, c: who has it on their tray, r: how well it was made, f: made with the café's food } */
  vOrder: (i, who, ks, seat) => Number.isInteger(seat) && act(s => { const v = vil(s), q = v.q || (v.q = []); if (i - (v.last || 0) < 6 || q.some(o => (o.s2 ?? o.s) === seat || o.who === who)) return false; v.last = i; q.push({ i, who, d: ks[0], it: ks.map(k => ({ k })), /* only ever up to 6, so an older copy of the game finds a table too */ s: seat % 7, ...(seat > 6 ? { s2: seat } : {}), t: Date.now() }); return true; }),
  /* one of you orders at the café and the other one makes it. Kept apart from the neighbors' orders */
  pOrder: (i, n, ks) => act(s => { const v = vil(s), Q = (v.pq || []).filter(o => o.who !== me.id); Q.push({ i, who: me.id, n, it: ks.map(k => ({ k })), t: Date.now() }); v.pq = Q; return true; }),
  pTray: (i, n, k, rank, bag) => act(s => { const o = (vil(s).pq || []).find(q => q.i === i), q = o && o.it[n]; if (!q || o.e || q.c || !(s.crops[k] > 0)) return false; add(s.crops, k, -1); q.c = me.id; q.r = rank; if (bag) q.b = 1; return true; }),
  pServe: i => act(s => { const o = (vil(s).pq || []).find(q => q.i === i); if (!o || o.e || o.it.some(q => !q.c)) return false; o.e = Date.now(); gain(s, 'cook', 14); did(s, 'served'); log(s, 'served a meal to ' + (o.n || 'a friend')); return true; }),
  pClear: i => act(s => { const v = vil(s), o = (v.pq || []).find(q => q.i === i); if (!o) return false; if (!o.e) for (const q of o.it) if (q.c) got(s, q.k); v.pq = v.pq.filter(q => q !== o); return true; }),
  vTake: i => act(s => { const Q = vil(s).q || [], o = Q.find(q => q.i === i); if (!o || o.a) return false; for (const q of Q) if (q === o || o.dt && q.dt === o.dt) q.a = Date.now(); return true; }),
  /** two of them come to eat together, at one table */
  vDate: (i, key, ka, kb, seat) => Number.isInteger(seat) && act(s => { const v = vil(s), q = v.q || (v.q = []), [a, b] = key.split('|'); if (i - (v.last || 0) < 6 || q.some(o => o.s === seat || o.who === a || o.who === b || o.dt)) return false; v.last = i + 1; [[a, ka, -1], [b, kb, 1]].forEach(([who, ks, side], n) => q.push({ i: i + n * .5, who, d: ks[0], it: ks.map(k => ({ k })), s: seat, side, dt: key, t: Date.now() })); return true; }),
  /** the stories of the village: once every half day, whoever is there first */
  vSocial: slot => act(s => { const v = vil(s); if ((v.soc || 0) >= slot) return false; const from = v.soc ? Math.max(v.soc + 1, slot - 5) : slot; for (let i = from; i <= slot; i++) socialStep(v, i); v.soc = slot; return true; }),
  vBond: (what, key, ...a) => act(s => { const r = BOND[what](vil(s), key, ...(what === 'mend' ? [a[1], a[0], a[2]] : what === 'dated' ? [a[1], a[0]] : a)); if (r && what !== 'dated') for (const k of key.split('|')) fond(s, k, 1); return r; }),
  vLunch: (key, slot) => act(s => { const r = vil(s).rel?.[key]; if (!r) return false; delete r.eat; r.f = Math.min(100, r.f + 8); void slot; return true; }),
  vCheer: (k, day) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).ch === day) return false; bond(f).ch = day; fond(s, k, 2); return true; }),
  vWedGo: key => act(s => { const r = vil(s).rel?.[key]; if (r?.s !== 'engaged' || r.w) return false; r.w = Date.now(); return true; }),
  vWed: (key, slot) => act(s => { if (!BOND.wed(vil(s), key, slot)) return false; const pay = 60; s.coins += pay; got(s, 'cake'); for (const k of key.split('|')) fond(s, k, 3); did(s, 'wedding'); return { pay }; }),
  /** the table is clean again. Whoever did it gets a small tip */ vClean: (id, pay) => act(s => { const v = vil(s), n = (v.dirt || []).length; v.dirt = (v.dirt || []).filter(q => q.id !== id); if (v.dirt.length === n) return false; s.coins += pay; gain(s, 'cook', 3); return true; }),
  vClear: (i, mess) => act(s => { const v = vil(s), n = (v.q || []).length, o = (v.q || []).find(q => q.i === i); /* what was already on a tray goes in the bag */ if (o && !o.e) for (const q of o.it || []) if (q.c && !q.f) got(s, q.k); v.q = (v.q || []).filter(o => o.i !== i); if (mess && o?.e && v.q.length < n) { const D = v.dirt || (v.dirt = []); if (!D.some(q => q.id === i)) D.push({ id: i, m: mess[0], x: mess[1], y: mess[2] }); } return v.q.length < n; }),
  /** from your bag onto your tray */
  vTray: (i, n, k, rank, free) => act(s => { const o = (vil(s).q || []).find(q => q.i === i); if (!o || o.e || !(s.crops[k] > 0)) return false; if (!o.it) o.it = [{ k: o.d }]; const q = o.it[n]; if (!q || q.c) return false; add(s.crops, k, -1); q.k = k; q.c = me.id; q.r = rank; if (free) q.f = 1; else delete q.f; return true; }),
  vServe: (i, day, pay) => act(s => { const v = vil(s), o = (v.q || []).find(q => q.i === i); if (!o || o.e || !(o.it || []).length || o.it.some(q => !q.c)) return false; o.e = Date.now(); if (v.day !== day) { v.day = day; v.n = 0; } v.n++; v.pts = (v.pts || 0) + 1; const less = v.n > 18; /* 18 guests a day pay in full, 18 more pay half, and after that it's only a tip */ if (v.n > 36) pay = Math.min(pay, 3); else if (less) pay = Math.max(1, Math.round(pay / 2)); s.coins += pay; if (!v.seen) v.seen = {}; v.seen[o.who] = (v.seen[o.who] || 0) + 1; fond(s, o.who, 1); gain(s, 'cook', 9); did(s, 'served'); return { pay, less }; }),
  /** who lives here, so you can come back as yourself on another phone */
  iam: () => act(s => { const W = s.who || (s.who = {}), l = JSON.stringify(me.look); if (!me.look || W[me.id] && W[me.id].l === l && Date.now() - (W[me.id].at || 0) < 4 * 6e4) return false; W[me.id] = { n: String(me.look.name || '').slice(0, 12), l, at: Date.now() }; return true; }),
  // the diary and the hidden notes
  diary: (day, x, m) => act(s => { const A = s.diary || (s.diary = []), q = A.find(z => z.d === day && z.w === me.id), v = String(x).slice(0, 400); if (q) { q.x = v; q.m = m; } else A.push({ d: day, w: me.id, n: (me.look?.name || '').slice(0, 12), x: v, m, t: Date.now() }); if (A.length > 150) A.splice(0, A.length - 150); return true; }),
  hide: (m, x0, y0, x) => act(s => { const A = s.hid || (s.hid = []); A.push({ id: newId('h'), w: me.id, n: (me.look?.name || '').slice(0, 12), m, x0, y0, x: String(x).slice(0, 160), t: Date.now() }); const old = A.filter(q => q.r); if (old.length > 30) s.hid = A.filter(q => q !== old[0]); return true; }),
  found: id => act(s => { const q = (s.hid || []).find(z => z.id === id); if (!q || q.r || q.w === me.id) return false; q.r = Date.now(); did(s, 'note'); return true; }),
  unhide: id => act(s => { const n = (s.hid || []).length; s.hid = (s.hid || []).filter(q => q.id !== id || q.r); return s.hid.length < n; }),
  /** a big moment: only the first phone that sees it takes the picture */
  moment: key => act(s => { const M = s.moms || (s.moms = {}); if (M[key]) return false; M[key] = Date.now(); const K = Object.keys(M); if (K.length > 80) delete M[K[0]]; return true; }),
  vTea: (k, day, treat) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).tea === day) return false; bond(f).tea = day; got(s, treat); did(s, 'tea'); fond(s, k, 1); return true; }),
  /** a married couple moves into one house, and the other one is free again */
  vMove: (a, b) => act(s => { const v = vil(s), A = v.folk[a], B = v.folk[b]; if (!A || !B || A.h === B.h) return false; B.h = A.h; log(s, 'moved in', b); return true; }),
  // birthdays and festivals in the village
  vBirth: (k, day) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).bd === day) return false; bond(f).bd = day; fond(s, k, 4); got(s, 'cupc'); return true; }),
  vContest: (day, dish, pts, place, pay) => act(s => { const v = vil(s); if (v.fest?.day !== day) v.fest = { day, who: {} }; if (!v.fest.who) v.fest.who = {}; if (v.fest.who[me.id]) return false; add(s.crops, dish, -1); v.fest.who[me.id] = { dish, pts, place, pay }; s.coins += pay; did(s, 'contest'); return true; }),
  /** a day in town: how you did, and what you won. gifts: the prize for your first win, and for more */
  vEvent: (day, r, gifts) => act(s => { const v = vil(s); if (v.ev?.day !== day) v.ev = { day, who: {} }; if (!v.ev.who) v.ev.who = {}; if (v.ev.who[me.id]) return false; v.ev.who[me.id] = r; s.coins += r.pay; did(s, 'contest'); let n = 0, g = ''; if (r.place === 1) { const W = v.evw || (v.evw = {}); n = W[r.k] = (W[r.k] || 0) + 1; g = gifts[n] || ''; if (g) add(s.bag, g, 1); } return { n, g }; }),
  vLamp: (day, i) => act(s => { const v = vil(s); if (v.fest?.day !== day) v.fest = { day, who: {} }; if (!v.fest.who) v.fest.who = {}; if (v.fest.who[me.id]) return false; v.fest.who[me.id] = { lamp: i }; s.coins += 20; return true; }),
  vName: t => act(s => { const v = vil(s), n = String(t || '').replace(/\s+/g, ' ').trim().slice(0, 20); if (n) v.name = n; else delete v.name; return true; }),
  /** a game on a daily island. The stars belong to both of you, and the prizes go in your shared things */
igame: (k, day, sc, stars, goals, prize, more) => act(s => { const I = s.ig || (s.ig = {}), q = I[k] || (I[k] = { n: 0, got: {}, best: {} }); for (const f of ['best', 'day']) if (!q[f]) q[f] = {}; const b = q.best[me.id]; if (!b || sc > b.s) q.best[me.id] = { s: sc, n: (me.look && me.look.name) || '' }; else b.n = (me.look && me.look.name) || b.n; const d = q.day[me.id]?.d === day ? q.day[me.id] : (q.day[me.id] = { d: day, n: 0 }); d.n++; const pay = d.n <= 5 ? stars * 3 : 0, was = q.n || 0, top = goals[goals.length - 1]; s.coins += pay; q.n = was + stars; const won = igWon(s, q, goals, prize), seeds = (Math.max(0, Math.floor((q.n - top) / more)) - Math.max(0, Math.floor((was - top) / more))) * 2; if (seeds > 0) add(s.seeds, prize[0][1], seeds); did(s, 'igame'); return { pay, won, seeds }; }),
  /** prizes for stars that were already there */
  igClaim: (k, goals, prize) => { const q0 = S.ig?.[k]; if (!q0 || !goals.some((g, i) => (q0.n || 0) >= g && !q0.w?.[i])) return []; return act(s => { const q = s.ig?.[k]; return q ? igWon(s, q, goals, prize) : false; }) || []; },
  /** open or close the café. Whoever is still waiting goes home, whoever is eating can finish */
  vShut: on => act(s => { const v = vil(s); if (!!v.shut === !!on) return false; if (on) { v.shut = 1; for (const o of v.q || []) if (!o.e) for (const q of o.it || []) if (q.c && !q.f) got(s, q.k); v.q = (v.q || []).filter(o => o.e); } else { delete v.shut; v.last = Math.floor(Date.now() / 1000) - 4; } return true; }),
  /** nobody was here for a while, so nobody kept waiting */
  vLate: before => act(s => { const v = vil(s), n = (v.q || []).length; v.q = (v.q || []).filter(o => o.e ? Date.now() - o.e < 2e4 : (o.a || o.t) > before); return v.q.length < n; }),
  // helpers at the café, its menu and its tables
  vHire: (k, job, room = 9) => act(s => { const v = vil(s), H = v.help || (v.help = {}); for (const q in H) if (!v.folk[q]) delete H[q]; if (!job) { if (!H[k]) return false; delete H[k]; return true; } if (!v.folk[k] || !H[k] && Object.keys(H).length >= room) return false; H[k] = job; return true; }),
  vHelp: (i, n, k) => act(s => { const o = (vil(s).q || []).find(q => q.i === i), q = o && !o.e && (o.it || [])[n]; if (!q || q.c) return false; q.c = 'h:' + k; q.r = 2; q.f = 1; return true; }),
  vCarry: (i, k) => act(s => { const o = (vil(s).q || []).find(q => q.i === i); if (!o || o.e) return false; for (const q of o.it || []) if (q.c) q.c = 'h:' + k; return true; }),
  vMenu: k => act(s => { const v = vil(s); if (k) v.menu = k; else delete v.menu; return true; }),
  /** the room gets its first tables. L: what stands where */
  /** the café got smaller inside: everything moves closer together, and what has no room goes into your bag. from, to: [w, h], kind: 'rug', 'hang' or '' */
  cafeSmall: (from, to, L1, kind) => act(s => { const v = vil(s); if (v.cz || !v.inn) return false; v.cz = 1; const [W0, H0] = from, [W1, H1] = to, All = s.furn.filter(f => f.m === 'cafe'), base = All.filter(f => !f.on), lost = new Set(), put = [], was = Object.fromEntries(base.map(f => [f.id, [f.x, f.y]])); if (!All.some(f => f.x > W1 - 12 || f.y > H1 - 12)) return true;
    const mv = (f, x, y) => { f.x = Math.round(x); f.y = Math.round(y); }, sx = x => 24 + (x - 24) * (W1 - 48) / (W0 - 48), sy = y => y < 150 ? y : 150 + (y - 150) * (H1 - 22 - 150) / (H0 - 22 - 150);
    const T = base.filter(f => f.k === 'cf_table').sort((a, b) => a.y - b.y || a.x - b.x), chairs = base.filter(f => f.k === 'cf_chair'), spot = L1.filter(q => q.k === 'cf_table'), used = new Set(), count = base.find(f => f.k === 'cf_count');
    if (L1.length) { if (count) mv(count, W1 / 2, 138); /* as many tables as fit, each with its chair */ T.forEach((t, i) => { const c = chairs.find(q => !used.has(q) && Math.abs(q.x - t.x) < 34 && Math.abs(q.y - t.y) < 30); if (c) used.add(c); const q = spot[i]; if (!q) { lost.add(t.id); if (c) lost.add(c.id); } else { mv(t, q.x, q.y); if (c) mv(c, q.x, q.y - 14); } }); }
    for (const f of base) { if (L1.length && (f === count || f.k === 'cf_table' || used.has(f)) ) continue; const k = kind(f.k), x = f.x === W0 / 2 ? W1 / 2 : sx(f.x), y = k === 'hang' ? f.y : sy(f.y); if (k !== 'rug' && (put.some(q => q.h === (k === 'hang') && Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 26) || L1.length && k !== 'hang' && (Math.abs(x - W1 / 2) < 56 && y < 176 || spot.some(q => Math.abs(q.x - x) < 30 && Math.abs(q.y - y) < 24) || Math.abs(x - W1 / 2) < 26 && y > H1 - 46))) lost.add(f.id); else { mv(f, x, y); if (k !== 'rug') put.push({ x, y, h: k === 'hang' }); } }
    for (const f of All) if (f.on && lost.has(f.on)) lost.add(f.id); else if (f.on) { const b = base.find(q => q.id === f.on); if (b) { f.x += b.x - was[b.id][0]; f.y += b.y - was[b.id][1]; } }
    for (const f of All) if (lost.has(f.id)) add(s.bag, f.k, 1); s.furn = s.furn.filter(f => !lost.has(f.id)); return true; }),
  /** the stove for the café. lvl 1: it stands in the café, 2: the kitchen is a room of its own */
  cafeStove: (lvl, L, spot) => act(s => { const v = vil(s); if ((v.kit || 0) >= lvl || !v.inn) return false; const had = s.furn.filter(f => f.k === 'cf_stove'); if (lvl === 1) { if (!had.length) { if (spot) s.furn.push({ id: newId('f'), m: 'cafe', k: 'cf_stove', x: spot[0], y: spot[1] }); else add(s.bag, 'cf_stove', 1); } } else { s.furn = s.furn.filter(f => f.k !== 'cf_stove'); for (let i = 1; i < had.length; i++) add(s.bag, 'cf_stove', 1); for (const q of L) s.furn.push({ id: newId('f'), ...q }); if (!s.floor.cafek) { s.floor.cafek = 4; s.wall.cafek = 1; } } v.kit = lvl; return true; }),
  /** brings back the tables and the counter if they ever got lost */
  cafeFix: L => act(s => { const v = vil(s); if (!v.inn || s.furn.some(f => f.k === 'cf_count') || s.bag.cf_count > 0) return false; for (const q of L) s.furn.push({ id: newId('f'), m: 'cafe', ...q }); delete v.kit; return true; }),
  cafeIn: (L, n) => act(s => { const v = vil(s); if ((v.inn || 0) >= n) return false; for (const q of L) s.furn.push({ id: newId('f'), m: 'cafe', ...q }); if (n === 1) v.cz = 1; if (n === 2) { add(s.bag, 'cf_table', 2); add(s.bag, 'cf_chair', 2); } v.inn = n; return true; }),
  /** a bigger café: paid today, finished tomorrow */
  vGrowCafe: C => act(s => { const v = vil(s), n = (v.lvl ?? cafeLevel(v.pts || 0)) + 1, q = C[n]; if (!q || waiting({ w: v.lw }) || s.coins < q.coins || s.wood < q.wood || s.stone < q.stone) return false; s.coins -= q.coins; s.wood -= q.wood; s.stone -= q.stone; v.lvl = n; v.lw = tomorrow(); log(s, 'made the café bigger'); return true; }),
  vLook: (a, i) => act(s => { const v = vil(s); v.look = { ...v.look, [a]: i }; return true; }),
  /** everything a recipe is missing, straight from the café's shelf */
  buyFor: (q, cost) => act(s => { if (s.coins < cost) return false; s.coins -= cost; for (const k in q) got(s, k, q[k]); return true; }),
  pantry: q => act(s => { let c = 0; for (const k in q) c += PANTRY[k] * q[k]; if (!c || s.coins < c) return false; s.coins -= c; for (const k in q) got(s, k, q[k]); return true; }),
  vBuy: (k, c) => act(s => { const v = vil(s); if (v.free) { if (s.coins < c.coins || s.wood < c.wood || s.stone < c.stone) return false; s.coins -= c.coins; s.wood -= c.wood; s.stone -= c.stone; (v.paid || (v.paid = {}))[k] = c.coins; } if (v.free) { const W = v.nw || (v.nw = {}); W[k] = (W[k] || 0) + 1; } /* this one still has to be built */ v.free = 1; add(s.bag, k, 1); return true; }),
  /** somebody leaves their house again. Everything about your friendship is kept for when they come back */
  vOutH: h => act(s => { const v = vil(s), k = Object.keys(v.folk).find(q => v.folk[q].h === h), p = (s.pals || []).find(q => q.h === h); if (p) { p.h = ''; return true; } if (!k) return false; (v.away || (v.away = {}))[k] = { ...v.folk[k] }; delete v.away[k].h; delete v.folk[k]; (v.seen || (v.seen = {}))[k] = Math.max(3, v.seen[k] || 0); return true; }),
  /** the village reached its next size. The new things for it are normal things: put up where there is room, or in your bag */
  vGrow: (n, put, bag) => act(s => { if (!s.grow) s.grow = {}; if ((s.grow.vil || 0) >= n) return false; s.grow.vil = n; for (const [k, x, y] of put) s.vyard.push({ id: newId('y'), k, x, y }); for (const [k, c] of bag) add(s.bag, k, c); did(s, 'bigger'); return true; }),
  vIn: (k, h) => act(s => { const v = vil(s); if (!s.vyard.some(f => f.id === h) || Object.values(v.folk).some(q => q.h === h) || (s.pals || []).some(q => q.h === h)) return false; const p = (s.pals || []).find(q => q.id === k); if (p) { p.h = h; return true; } if (v.folk[k]) return false; v.folk[k] = { h, f: 0, t: Date.now(), ...(v.away?.[k] || {}), h }; if (v.away) delete v.away[k]; log(s, 'moved in', k); return true; }),
  vOut: k => act(s => { const v = vil(s); if (!v.folk[k]) return false; if (v.folk[k].pet) (s.petBox || (s.petBox = [])).push({ ...v.folk[k].pet, h: '' }); delete v.folk[k]; if (v.help) delete v.help[k]; for (const q in v.rel || {}) if (q.split('|').includes(k)) delete v.rel[q]; v.news = (v.news || []).filter(n => n.a !== k && n.b !== k && n.x !== k); return true; }),
  /** something you made by hand, for a neighbor. They always love it */
  vGiftToy: (k, day, item, n) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).g === day || !(s.bag[item] > 0)) return false; const b = bond(f); b.g = day; if (b.bd === day) n *= 2; add(s.bag, item, -1); f.toy = item; return fond(s, k, n); }),
  vGift: (k, day, item, n) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).g === day || !(s.crops[item] > 0)) return false; const b = bond(f); b.g = day; if (b.bd === day) n *= 2; add(s.crops, item, -1); return fond(s, k, n); }),
  /** a real talk. id: what kind, n: how much they liked it, mem: [what, words] they remember, key: what they came back to */
  vChat: (k, day, id, n, mem, key) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).ct === day) return false; const b = bond(f); b.ct = day; if (id === 'story') { b.st = (b.st || 0) + 1; b.sd = day; } if (id === 'small') b.sm = (b.sm || 0) + 1; if (id === 'sad' && n > 0) b.ok = day; const M = b.mem || (b.mem = {}); if (mem) M[mem[0]] = [mem[1], day]; if (key && M[key]) M[key][2] = 1; did(s, 'chat'); return fond(s, k, n); }),
  /** time spent together, once a day */
  vHang: (k, day, n) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).hg === day) return false; bond(f).hg = day; return n ? fond(s, k, n) : {}; }),
  vFavor: (k, day, item, n, pay) => act(s => { const f = vil(s).folk[k]; if (!f || myBond(f).fd === day || !(s.crops[item] >= n)) return false; bond(f).fd = day; add(s.crops, item, -n); s.coins += pay; did(s, 'favor'); return fond(s, k, 2); }),
  // ---- the cave: what you carry down there. Everybody has their own
  firstArms: () => act(s => { if (s.arms?.[me.id]) return false; gear(s); return true; }),
  holdArm: k => act(s => { const g = gear(s); if (!g.w[k]) return false; g.on = k; return true; }),
  gotArm: k => act(s => { gear(s).w[k] = 1; log(s, 'found', 'w:' + k); return true; }),
  buyArm: (k, c) => act(s => { const g = gear(s); if (g.w[k] || s.coins < c) return false; s.coins -= c; g.w[k] = 1; g.on = k; return true; }),
  buyGear: (k, i, c) => act(s => { const g = gear(s); if ((g[k] || 0) !== i - 1 || s.coins < c) return false; s.coins -= c; g[k] = i; if (g.eq) delete g.eq[k]; return true; }),
  buyGood: (k, c) => act(s => { if (s.coins < c) return false; s.coins -= c; const g = gear(s); g[k] = (g[k] || 0) + 1; return true; }),
  oreGear: (k, i, n) => act(s => { const g = gear(s); if ((g[k] || 0) !== i - 1 || (s.crops.ore || 0) < n) return false; add(s.crops, 'ore', -n); g[k] = i; if (g.eq) delete g.eq[k]; return true; }),
  wearGear: (k, i) => act(s => { const g = gear(s); if (i > (g[k] || 0)) return false; (g.eq || (g.eq = {}))[k] = i; return true; }),
  gotAcc: id => act(s => { const g = gear(s), A = g.acc || (g.acc = { own: {}, on: {} }); A.own[id] = (A.own[id] || 0) + 1; log(s, 'found an accessory'); return true; }),
  wearAcc: (slot, id) => act(s => { const g = gear(s), A = g.acc || (g.acc = { own: {}, on: {} }); if (!A.on) A.on = {}; if (id && !(A.own?.[id] > 0)) return false; if (id) A.on[slot] = id; else delete A.on[slot]; return true; }),
  mixAcc: (id, to, slot) => act(s => { const A = gear(s).acc; if (!(A?.own?.[id] >= 3)) return false; A.own[id] -= 3; A.own[to] = (A.own[to] || 0) + 1; if (A.on?.[slot] === id) A.on[slot] = to; return true; }),
  makeAcc: (id, n) => act(s => { if ((s.crops.ore || 0) < n) return false; add(s.crops, 'ore', -n); const g = gear(s), A = g.acc || (g.acc = { own: {}, on: {} }); A.own[id] = (A.own[id] || 0) + 1; return true; }),
  champ: () => act(s => { const g = gear(s), first = !g.champ; g.champ = (g.champ || 0) + 1; g.w.reign = 1; log(s, 'beat the Nameless King'); return { first }; }),
  sip: k => act(s => { const g = gear(s); if (!(g[k] > 0)) return false; g[k]--; return true; }),
  haul: q => act(s => { const g = gear(s); for (const k in q) { if (k === 'coin') s.coins += q[k]; else if (k === 'pot' || k === 'bomb' || k === 'mpot') g[k] = (g[k] || 0) + q[k]; else if (k[0] === '#') { const d = today(), T = g.slay?.day === d ? g.slay : (g.slay = { day: d, n: {}, got: {} }); T.n[k.slice(1)] = (T.n[k.slice(1)] || 0) + q[k]; } else got(s, k, q[k]); } return true; }),
  won: (day, l, boss) => act(s => { const g = gear(s); if (boss) { (g.beat || (g.beat = {}))[boss] = (g.beat[boss] || 0) + 1; const c = s.cave || (s.cave = { depth: 1 }), R = c.star || (c.star = {}), q = R[boss] || (R[boss] = { n: 0, day: 0 }); if (q.day !== day) { q.day = day; q.n = Math.min(10, q.n + 1); } } if (!g.won || g.won.day !== day) g.won = { day, L: {} }; g.won.L[l] = 1; did(s, 'won'); return true; }),
  upArm: (k, n, p, c) => act(s => { const g = gear(s); if (!g.w[k] || (g.up?.[k] || 0) !== n || s.coins < c || Object.entries(p).some(([q, m]) => (s.crops[q] || 0) < m)) return false; s.coins -= c; for (const q in p) add(s.crops, q, -p[q]); (g.up || (g.up = {}))[k] = n + 1; log(s, 'made stronger', 'w:' + k); return true; }),
  rareArm: (k, n) => act(s => { const g = gear(s); if (g.w[k] || (s.crops.ore || 0) < n) return false; add(s.crops, 'ore', -n); g.w[k] = 1; g.on = k; return true; }),
  bounty: (day, b, ore) => act(s => { const g = gear(s), T = g.slay; if (!T || T.day !== day || T.got[b.i] || (T.n[b.id] || 0) < b.n) return false; T.got[b.i] = 1; s.coins += b.pay; got(s, 'ore', ore); return true; }),
  /** a floor of the pit is done. Gives the ore for it, if this is the first time this week */
  pitFloor: (day, w, f, miles, easy) => act(s => { const g = gear(s), camp = easy && f < 200 && f % 10 === 0 && f > (g.cp || 0); if (camp) g.cp = f; const T = g.slay?.day === day ? g.slay : (g.slay = { day, n: {}, got: {} }); T.n.pit = Math.max(T.n.pit || 0, f); const P = g.pw?.w === w ? g.pw : (g.pw = { w, n: 0 }), ore = P.n < f && miles[f] || 0; P.n = Math.max(P.n, f); const B = easy ? 'pit' : 'rog', best = f > (g[B] || 0); g[B] = Math.max(g[B] || 0, f); if (ore) got(s, 'ore', ore); did(s, 'won'); return { ore, best, camp }; }),
  deeperNow: l => act(s => { const c = s.cave || (s.cave = { depth: 1 }); if ((c.depth || 1) !== l || l >= 30) return false; c.depth = l + 1; delete c.next; return true; }),
  /** a monster that became a friend. It moves into the village one day */
  pal: (k, n) => act(s => { (s.pals || (s.pals = [])).push({ id: newId('p'), k, n, by: me.id, t: Date.now() }); return true; }),
  /** a hive fills up again in eight hours. More flowers around it, more honey */
  honey: (id, n) => act(s => { const h = s.hive || (s.hive = {}); if (Date.now() - (h[id] || 0) < 8 * 36e5) return false; h[id] = Date.now(); got(s, 'honey', n); gain(s, 'farm', 6); did(s, 'honey'); return n; }),
  shakeOff: (day, n, k, m) => act(s => { const q0 = mineK(n); if (s.apples[q0] === day) return false; s.apples[q0] = day; if (k === 'stone' || k === 'wood') s[k] = (s[k] || 0) + m; else if (k) got(s, k, m); return true; }),
  shake: (day, n) => act(s => { const q0 = mineK(n); if (s.apples[q0] === day) return false; s.apples[q0] = day; got(s, 'apple', 3); did(s, 'apple'); return true; }),
  buySeed: (k, n, half) => act(s => { const c = Math.ceil(CROPS[k].seed * (half ? .5 : 1)) * n; if (s.coins < c) return false; s.coins -= c; add(s.seeds, k, n); return true; }),
  freeSeed: () => act(s => { if (Object.keys(s.seeds).length || s.coins >= 4) return false; add(s.seeds, 'radish', 2); return true; }),
  sell: (k, n) => act(s => { n = Math.min(n, s.crops[k] || 0); if (!n) return false; const c = (CROPS[k] || EXTRA[k]).sell * n; add(s.crops, k, -n); s.coins += c; did(s, 'sell'); return c; }),
  buyFurn: (k, price) => act(s => { if (s.coins < price) return false; s.coins -= price; add(s.bag, k, 1); did(s, 'furn'); return true; }),
  place: (k, m, x, y, id = newId('f')) => act(s => { if (!(s.bag[k] > 0)) return false; add(s.bag, k, -1); const w = pocket(s, me.id).pics?.[k]; s.furn.push({ id, k, m, x, y, ...(w?.length ? { p: w.shift() } : {}) }); log(s, 'placed', k); return id; }),
  /** on: the table it stands on, h: how high. What stands on a table moves along with it */
  move: (id, x, y, on, h) => act(s => { const f = s.furn.find(q => q.id === id); if (!f) return false; for (const q of s.furn) if (q.on === id) { q.x += x - f.x; q.y = y; } f.x = x; f.y = y; if (on && s.furn.some(q => q.id === on)) { f.on = on; f.h = h; delete f.r; } else { delete f.on; delete f.h; } return true; }),
  store: id => act(s => { const i = s.furn.findIndex(q => q.id === id); if (i < 0 || Object.keys(s.plots).some(k => k.slice(0, -1) === id)) return false; const back = q => { add(s.bag, q.k, 1); if (q.p) printed(pocket(s, me.id), q.k, q.p); }; back(s.furn[i]); s.furn.splice(i, 1); for (const q of s.furn.filter(q => q.on === id)) { back(q); s.furn.splice(s.furn.indexOf(q), 1); } return true; }),
  /** how a garden bed or a planter looks */
  bedLook: (id, st, pay) => act(s => { const f = [...s.furn, ...s.yard].find(q => q.id === id); if (!f || !s.own['bd_' + st] && s.coins < pay) return false; if (pay && !s.own['bd_' + st]) { s.coins -= pay; s.own['bd_' + st] = 1; } if (st === 'wood') delete f.st; else f.st = st; return true; }),
  /** one long bed becomes two short ones. Nothing may grow in it */
  /** switch something on or off, for both of you */ funSet: (id, z) => act(s => { const f = [...s.furn, ...both(s)].find(q => q.id === id); if (!f) return false; f.z = z ? 1 : 0; return true; }),
  /** a new color. Each one is bought once and stays yours */ funLook: (id, v, pay) => act(s => { const f = [...s.furn, ...both(s)].find(q => q.id === id); if (!f) return false; const k = 'fc_' + f.k + '_' + v; if (v && !s.own[k]) { if (s.coins < pay) return false; s.coins -= pay; s.own[k] = 1; } if (v) f.v = v; else delete f.v; return true; }),
  /** a few coins for the first game of the day */ funPay: n => act(s => { s.coins += Math.min(12, Math.max(0, n)); return true; }),
  /** the best anybody did in a game. low: fewer is better */ funBest: (g, n, low) => act(s => { const B = s.fbest || (s.fbest = {}), q = B[g] || (B[g] = {}); if (q[me.id] !== undefined && (low ? q[me.id] <= n : q[me.id] >= n)) return false; q[me.id] = n; return true; }),
  bedCut: (id, a, b) => act(s => { const f = [...s.furn, ...s.yard].find(q => q.id === id); if (!f || Object.keys(s.plots).some(k => k.slice(0, -1) === id)) return false; for (const k in s.soil || {}) if (k.slice(0, -1) === id) { const K = s.kit || (s.kit = {}); K['s_' + s.soil[k]] = (K['s_' + s.soil[k]] || 0) + 1; delete s.soil[k]; } f.k = a; add(s.bag, b, 1); return true; }),
  buyBed: (n = 4) => act(s => { if (!pay(s, bedPrice(s, n))) return false; add(s.bag, 'bed' + n, 1); did(s, 'build'); return true; }),
  buyYard: (k, n = 1) => act(s => { const c = YARD[k].price * n; if (!YARD[k].price || s.coins < c) return false; s.coins -= c; add(s.bag, k, n); return true; }),
  yplace: (k, x, y, id = newId('y'), m = 'out', as = k) => act(s => { if (!(s.bag[k] > 0)) return false; const W = s.vil?.nw, z = YARD[k].biz && vil(s).biz?.[YARD[k].biz], site = YARD[k].house && W?.[k] > 0 || z && !z.b; if (z) z.b = 1; if (site && YARD[k].house) { W[k] = Math.min(W[k], s.bag[k]) - 1; if (!W[k]) delete W[k]; } add(s.bag, k, -1); yardOf(s, m).push({ id, k: as, x, y, ...(site ? { w: tomorrow() } : {}), ...(YARD[k].sap ? { t: Date.now() } : {}) }); did(s, YARD[k].sap ? 'grove' : 'yard'); log(s, 'placed', k); return id; }),
  /** many things at once, like a whole fence */ moveMany: L => act(s => { const A = both(s); let n = 0; for (const [id, x, y] of L) { const f = A.find(q => q.id === id); if (f) { f.x = x; f.y = y; n++; } } return n || false; }),
  ymove: (id, x, y) => act(s => { const f = both(s).find(q => q.id === id); if (!f) return false; f.x = x; f.y = y; return true; }),
  /** turn a fence or an arch the other way */
  yturn: (id, k, x, y) => act(s => { const f = both(s).find(q => q.id === id); if (!f || !YARD[k]) return false; f.k = k; f.x = x; f.y = y; delete f.r; return true; }),
  /** where Rusty, Barnaby and the traveler stand */
  stand: (who, x, y) => act(s => { (s.stand || (s.stand = {}))[who] = [x, y]; return true; }),
  /** any fish, straight on the grill */
  grill: k => act(s => { const n = 'gr_' + k; if (!(s.crops[k] > 0) || !MEALS[n]) return false; add(s.crops, k, -1); const first = !s.book[n]; got(s, n, 1); gain(s, 'cook', 8); did(s, 'cook'); log(s, 'cooked', n); return { first }; }),
  ystore: id => act(s => { const A = yards(s).find(L => L.some(q => q.id === id)) || [], i = A.findIndex(q => q.id === id); if (i < 0 || YARD[A[i].k].keep || s.pets.some(q => q.h === id) || Object.values(s.vil?.folk || {}).some(q => q.h === id) || (s.pals || []).some(q => q.h === id) || Object.keys(s.plots).some(k => k.slice(0, -1) === id)) return false; if (A[i].k !== 'soil') add(s.bag, YARD[A[i].k].base || A[i].k, 1); if (waiting(A[i])) { const v = vil(s), W = v.nw || (v.nw = {}); W[A[i].k] = (W[A[i].k] || 0) + 1; } A.splice(i, 1); return true; }),
  /** a new spot of soil, dug with the hoe. Up to 60 of them */
  till: (x, y, id = newId('g')) => act(s => { const L = s.yard.filter(f => f.k === 'soil'); if (L.length >= 60 || L.some(f => f.x === x && f.y === y)) return false; s.yard.push({ id, k: 'soil', x, y }); did(s, 'till'); return id; }),
  /** soil on another island. Only that island's own seeds grow there. Up to 24 spots each */
  tillFar: (m, x, y, id = newId('q')) => act(s => { const L = (s.fields || (s.fields = [])).filter(f => f.m === m); if (L.length >= 24 || L.some(f => f.x === x && f.y === y)) return false; s.fields.push({ id, k: 'soil', m, x, y }); did(s, 'till'); return id; }),
  /** the shovel takes a plant out, or fills the spot in when nothing grows there */
  unplant: id => act(s => { if (!s.plots[id]) return false; delete s.plots[id]; return true; }),
  fillIn: id => act(s => { if (s.soil) delete s.soil[id + '0']; const j = (s.fields || []).findIndex(f => f.id === id); if (j >= 0) { delete s.plots[id + '0']; s.fields.splice(j, 1); return true; } const i = s.yard.findIndex(f => f.id === id && f.k === 'soil'); if (i < 0) return false; delete s.plots[id + '0']; s.yard.splice(i, 1); return true; }),
  /** put up a lot of fence at once, and take down what was in the way. A: [{ k, x, y }], out: ids */
  fence: (A, out, m) => act(s => { const Y = yardOf(s, m); let n = 0; for (const id of out) { const i = Y.findIndex(q => q.id === id); if (i < 0 || !YARD[Y[i].k].wall) continue; const k = Y[i].k; add(s.bag, YARD[k].base || k, 1); Y.splice(i, 1); n++; } for (const q of A) { const k = YARD[q.k].base || q.k; if (!(s.bag[k] > 0)) continue; add(s.bag, k, -1); Y.push({ id: newId('y'), k: q.k, x: q.x, y: q.y }); n++; } if (A.length) did(s, 'yard'); return n || false; }),
  /** something from the water that isn't a fish */
  loot: q => act(s => { s.coins += q.coins || 0; s.wood += q.wood || 0; s.stone += q.stone || 0; for (const k in q.crops || {}) got(s, k, q.crops[k]); for (const k in q.bag || {}) { add(s.bag, k, q.bag[k]); if (k.startsWith('d_duck')) { if (!s.ducks) s.ducks = {}; s.ducks[k] = 1; } } for (const k in q.seeds || {}) add(s.seeds, k, q.seeds[k]); did(s, 'loot'); return true; }),
  /** party decorations: where you moved them, or 0 when they are put away */
  fest: (kind, i, at) => act(s => { if (!s.fest || s.fest.kind !== kind) s.fest = { kind, at: {} }; if (i === 'all') s.fest.at = {}; else s.fest.at[i] = at; return true; }),
  /** how a pond looks. old: what it was called before, by its spot */
  pondLook: (m, old, q) => act(s => { s.looks = { ...(s.looks || {}) }; s.looks[m] = (s.looks[m] || []).filter(z => !old || z.x !== old.x || z.y !== old.y); s.looks[m].push(q); return true; }),
  bank: (ch, m) => act(s => { const P = { ...(s.bank?.[m] || {}) }; for (const q in ch) ch[q] ? P[q] = ch[q] : delete P[q]; s.bank = { ...(s.bank || {}), [m]: P }; return true; }),
  gate: (id, on) => act(s => { const f = yards(s).flat().find(q => q.id === id); if (!f) return false; if (on) f.o = +on; else delete f.o; return true; }),
  shore: (ch, m) => act(s => { const k = m === 'vil' ? 'vshore' : 'shore', P = { ...(s[k] || {}) }; for (const q in ch) P[q] = ch[q]; s[k] = P; return true; }),
  /** dig water (1), fill it in (2), or leave a square as the island made it (0) */
  pool: (ch, m) => act(s => { const k = m === 'vil' ? 'vpool' : 'pool', P = { ...s[k] }, W = m === 'vil' ? s.vpaths : s.paths; for (const q in ch) { if (ch[q]) P[q] = ch[q]; else delete P[q]; if (ch[q] === 1) delete W[q]; } s[k] = P; return true; }),
  /** wild flowers. ch: squares that change. all: 1 takes away everything that grows by itself, 0 brings it back */ wild: (m, ch, all) => act(s => { const W = s.wild || (s.wild = {}), P = all !== undefined ? {} : { ...(W[m] || {}) }; if (all) P.all = 1; for (const k in ch || {}) { if (ch[k]) P[k] = ch[k]; else if (P.all) delete P[k]; else P[k] = 0; } if (Object.keys(P).length) W[m] = P; else delete W[m]; return true; }),
  /** stepping stones. from: one that was there, to: where it goes now, or null */ rock: (m, from, to) => act(s => { const R = s.rocks || (s.rocks = {}), L = R[m] || (R[m] = []); if (from) { const i = L.findIndex(q => q[0] === from[0] && q[1] === from[1]); if (i < 0) return false; L.splice(i, 1); } if (to) L.push(to); if (!L.length) delete R[m]; return true; }),
  path: (ch, m) => act(s => { const P = pathOf(s, m); for (const k in ch) ch[k] ? P[k] = ch[k] : delete P[k]; return true; }),
  stairs: () => act(s => { if (s.up || !pay(s, STAIRS)) return false; s.up = 1; (s.rw || (s.rw = {})).bed = tomorrow(); did(s, 'stairs'); log(s, 'started to build the bedroom'); return true; }),
  /** add a room to the house. It starts empty. x: where its door goes, on the new stretch of wall */
  room: (id, x) => act(s => { const p = PLANS.find(q => q.id === id); if (!s.house) s.house = {}; if (!p || s.house[id] || !(p.from === 'home' || (p.from === 'bed' ? s.up : s.house[p.from]) && !waiting({ w: s.rw?.[p.from] })) || !pay(s, p.c)) return false; s.house[id] = x; (s.rw || (s.rw = {}))[id] = tomorrow(); s.wall[id] = BARE_W; s.floor[id] = BARE_F; s.own['w' + BARE_W] = 1; s.own['f' + BARE_F] = 1; if (id === 'green') add(s.bag, 'planter', 2); did(s, 'room'); log(s, 'started to build the ' + p.n.toLowerCase()); return true; }),
  bigger: id => act(s => { if (!s.size) s.size = {}; const n = s.size[id] || 0; if (n >= BIGGER.length || !(id === 'home' || (id === 'bed' ? s.up : s.house?.[id]) && !waiting({ w: s.rw?.[id] })) || !pay(s, BIGGER[n])) return false; s.size[id] = n + 1; did(s, 'bigger'); log(s, 'made the house bigger'); return true; }),
  /** where a building stands. It can move as often as you like */
  site: (k, m, x, y) => act(s => { if (!s.build) s.build = {}; const first = !s.build[k]; { const w = first ? tomorrow() : s.build[k].w; s.build[k] = { m, x, y, ...(w ? { w } : {}) }; } if (first) { did(s, 'site'); log(s, k === 'mus' ? 'opened the museum' : 'opened the little shop'); } return true; }),
  shopBuy: (slot, i, k, price) => act(s => { if (!s.shop || s.shop.slot !== slot) s.shop = { slot, sold: {} }; if (s.shop.sold[i] || s.coins < price) return false; s.coins -= price; s.shop.sold[i] = 1; add(s.bag, k, 1); did(s, 'furn'); return true; }),
  /** gifts to the museum. They stay there for good */
  donate: ks => act(s => { if (!s.mus) s.mus = {}; let n = 0; for (const k of ks) { if (s.mus[k] || !(s.crops[k] > 0)) continue; add(s.crops, k, -1); s.mus[k] = { w: (me.look && me.look.name) || '', t: Date.now(), ...(s.rec[k] ? { cm: s.rec[k].cm } : {}) }; n++; log(s, 'gave the museum', k); } if (!n) return false; did(s, 'donate', n); return n; }),
  dig: (day, floor, i, k, last) => act(s => { if (!s.cave) s.cave = { depth: 1 }; const c = s.cave; if (c.day !== day) { c.day = day; c.dug = {}; } const id = mineK(floor + '.' + i); if (c.dug[id]) return false; c.dug[id] = 1; const two = hash(day % 99991, floor * 97 + i * 7 + 5) < bonus(s, 'gem') ? 1 : 0; got(s, k, 1 + two); s.stone = (s.stone || 0) + 2; did(s, 'dig'); let deeper = 0; if (last && c.next === undefined) { c.next = day; deeper = 1; } return { deeper, two }; }),
  /** Bram digs a new level the night after the deepest one was cleared */
  /** between your bag and the chest. p: seeds, crops or bag. n above 0 puts in, below 0 takes out */
  chestMove: (p, k, n) => act(s => { const from = n > 0 ? s[p] : s.box[p], to = n > 0 ? s.box[p] : s[p], m = Math.min(Math.abs(n), from[k] || 0); if (!m) return false; add(from, k, -m); add(to, k, m); if (p === 'bag') { const b = pocket(s, me.id); n > 0 ? carry(b, s.box, k) : carry(s.box, b, k); } return m; }),
  /** a photo in a frame, ready to put up */
  print: (k, pid, price) => act(s => { if (s.coins < price) return false; s.coins -= price; add(s.bag, k, 1); printed(pocket(s, me.id), k, pid); did(s, 'furn'); return true; }),
  /** get rid of something in your bag. price: what you get for each. at: which photo, for a frame with one in it */
  toss: (p, k, n, price = 0, at) => act(s => { const m = Math.min(n, s[p][k] || 0); if (!m) return false; add(s[p], k, -m); s.coins += price * m; const b = pocket(s, me.id); if (p === 'bag' && b.pics?.[k]) { if (at !== undefined) { const [q] = b.pics[k].splice(at, 1); if (String(q).startsWith('c:')) got2(s, q.split(':')[1]); } if (at !== undefined && !b.pics[k].length) delete b.pics[k]; else carry(b, null, k); } return m; }),
  /** hand things over. to: who gets them, list: [[p, k, n]] */
  give: (to, list) => act(s => { if (to === me.id || !list.length || list.some(([p, k, n]) => (s[p][k] || 0) < n)) return false; const t = pocket(s, to); for (const [p, k, n] of list) { add(s[p], k, -n); add(t[p], k, n); if (p === 'bag') carry(pocket(s, me.id), t, k); if (p === 'crops') s.book[k] = s.book[k] || 1; } return true; }),
  /** a special place on an island. The first visit goes in the book for good, and once a day you find a little something there */
  visit: (k, day, item) => act(s => { if (!s.spots) s.spots = {}; const first = !s.spots[k]; if (first) { s.spots[k] = [Date.now(), (me.look && me.look.name) || '']; log(s, 'found a new place'); } if (s.looked?.day !== day) s.looked = { day, who: {} }; const w = me.id + k, got2 = !s.looked.who[w]; if (got2) { s.looked.who[w] = 1; got(s, item, 1); } if (!first && !got2) return false; if (first) did(s, 'find'); return { first, item: got2 ? item : '' }; }),
  /** something seen through the telescope. True the first time ever */
  sight: k => { if (S.seen?.[k]) return false; return act(s => { if (!s.seen) s.seen = {}; if (s.seen[k]) return false; s.seen[k] = 1; did(s, 'find'); return true; }); },
  /** a small once-a-day thing at a special place. d: the same as in deal */
  daily: (key, day, d) => act(s => { const k = me.id + key; if (s.small?.day !== day) s.small = { day, done: {} }; if (s.small.done[k]) return false; if (s.coins + (d.c || 0) < 0) return false; s.small.done[k] = 1; s.coins += d.c || 0; for (const q in d.crop || {}) got(s, q, d.crop[q]); for (const q in d.seed || {}) add(s.seeds, q, d.seed[q]); return true; }),
  /** a plant that is still growing comes out, and the seed goes back in your bag */
  pull: id => act(s => { const q = s.plots[id]; if (!q || stageOf(q, Date.now()) >= 3) return false; add(s.seeds, q.k, 1); delete s.plots[id]; const X = s.xp?.[me.id]; if (X?.farm) X.farm = Math.max(0, X.farm - 3); return q.k; }),
  /** something you caught goes into a frame. at: which one hangs there already, if any */
  mount: (k, item, price, at, cm = 0) => act(s => { if (!(s.crops[item] > 0) || s.coins < price) return false; if (at) { const f = s.furn.find(q => q.id === at); if (!f) return false; if (f.p?.startsWith('c:')) got2(s, f.p.split(':')[1]); f.p = 'c:' + item + ':' + cm; } else { s.coins -= price; add(s.bag, k, 1); printed(pocket(s, me.id), k, 'c:' + item + ':' + cm); } add(s.crops, item, -1); did(s, 'furn'); return true; }),
  /** take a catch out of its frame again */
  unmount: id => act(s => { const f = s.furn.find(q => q.id === id); if (!f?.p?.startsWith('c:')) return false; got2(s, f.p.split(':')[1]); delete f.p; return true; }),
  /** time with Biscuit. Each thing counts once a day for each of you */
  /** which room he lives in. His bed comes along if it was left behind */
  catRoom: m => act(s => { const q = s.cat || (s.cat = {}); if (q.room === m) return false; q.room = m; return true; }),
  cat: (what, day, n) => act(s => { const q = s.cat || (s.cat = {}); if (q.day !== day) { q.day = day; q.did = {}; } const k = me.id + what; if (q.did[k]) return true; q.did[k] = 1; q.love = (q.love || 0) + n; did(s, 'care'); return true; }),
  catFeed: k => act(s => { if (!(s.crops[k] > 0)) return false; add(s.crops, k, -1); const q = s.cat || (s.cat = {}), full = q.fed > Date.now() - 4 * 36e5; q.fed = Date.now(); if (!full) q.love = (q.love || 0) + 4; did(s, 'care'); return true; }),
  catWear: k => act(s => { (s.cat || (s.cat = {})).wear = k; return true; }),
  catGift: (day, k) => act(s => { const q = s.cat; if (!q || q.gg?.[me.id] === day) return false; (q.gg || (q.gg = {}))[me.id] = day; if (k.startsWith('seed:')) add(s.seeds, k.slice(5), 1); else if (k === 'wood' || k === 'stone') s[k] = (s[k] || 0) + 2; else got(s, k, 1); return true; }),
  /** dig up a mound. It is gone for both of you until tomorrow */
  // the treasure of the day. Everybody has their own: { day, n: clues found, dug: how far the chest is out, won: coins, run: days in a row, last: the last day }
  huntGo: day => act(s => { const H = s.hunt || (s.hunt = {}), q = H[me.id]; if (q?.day === day) return false; H[me.id] = { day, n: 0, dug: 0, run: q && dayGap(q.last, day) === 1 ? q.run || 0 : 0, last: q?.last || 0 }; return true; }),
  huntNext: (day, n) => act(s => { const q = s.hunt?.[me.id]; if (q?.day !== day || q.n !== n || n > 2) return false; q.n++; return true; }),
  huntDig: day => act(s => { const q = s.hunt?.[me.id]; if (q?.day !== day || q.n !== 3 || q.won) return false; q.dug = (q.dug || 0) + 1; return true; }),
  huntWin: (day, pay) => act(s => { const q = s.hunt?.[me.id]; if (q?.day !== day || q.won || q.n !== 3 || !(q.dug > 1)) return false; q.won = pay; q.run = (q.run || 0) + 1; q.last = day; s.coins += pay; did(s, 'hunt'); return true; }),
  mound: (id, day, what, n) => act(s => { if (s.holes?.day !== day) s.holes = { day, ids: {} }; if (s.holes.ids[mineK(id)]) return false; s.holes.ids[mineK(id)] = 1; if (what === 'coins' || what === 'wood' || what === 'stone') s[what] = (s[what] || 0) + n; else if (what.startsWith('seed:')) add(s.seeds, what.slice(5), n); else got(s, what, n); did(s, 'find'); return true; }),
  /** one more step up in size, for the home island ('out') or one of the four */
  grow: k => act(s => { if (!s.grow) s.grow = {}; const n = s.grow[k] || 0, c = GROW[k === 'out' ? 'out' : 'isle'][n]; if (!c || (k !== 'out' && !s.isles[k]) || !pay(s, c)) return false; s.grow[k] = n + 1; did(s, 'bigger'); log(s, 'made an island bigger'); return n + 1; }),
  deeper: day => act(s => { const c = s.cave; if (!c || c.next === undefined || c.next === day) return false; delete c.next; c.depth = Math.min(30, (c.depth || 1) + 1); return true; }),
  /** a table or a shelf without the things it came with */
  topOff: (id, on) => act(s => { const f = s.furn.find(q => q.id === id); if (!f) return false; if (on) f.c = 1; else delete f.c; return true; }),
  turn: (id, r, out) => act(s => { const f = (out ? both(s) : s.furn).find(q => q.id === id); if (!f) return false; if (r) f.r = r; else delete f.r; return true; }),
  letter: (id, k, n, coins) => act(s => { if (s.mail[id] || (s.crops[k] || 0) < n) return false; for (const q in s.mail) if (q.split('-')[0] !== id.split('-')[0]) delete s.mail[q]; s.mail[id] = 1; add(s.crops, k, -n); s.coins += coins; did(s, 'mail'); return true; }),
  gift: (who, k, night) => act(s => { const f = s.fr[who] || (s.fr[who] = { h: 0, d: 0 }); if (f.d === night || !(s.crops[k] > 0)) return false; add(s.crops, k, -1); f.d = night; f.h += 1; did(s, 'gift'); let g = null; if (f.h % 5 === 0) { add(s.bag, 'moonl', 1); g = 'moonl'; } else if (f.h % 3 === 0) { add(s.seeds, 'star', 1); g = 'star'; } else { const q = ['bell', 'lily'][f.h % 2]; add(s.seeds, q, 1); g = q; } return { h: f.h, g }; }),
  /** nobody keeps a siren. She drops her treasure and dives away */ siren: (k, cm) => act(s => { s.book[k] = (s.book[k] || 0) + 1; if (cm > (s.rec[k]?.cm || 0)) s.rec[k] = { cm, by: (me.look && me.look.name) || '' }; s.coins += 1500; got(s, 'pearl', 2); gain(s, 'fish', 60); did(s, 'fish'); log(s, 'got away from a siren'); return true; }),
  fish: (k, cm = 0, bonus = 0) => act(s => { got(s, k); if (cm > (s.rec[k]?.cm || 0)) s.rec[k] = { cm, by: (me.look && me.look.name) || '' }; s.coins += bonus; gain(s, 'fish', 9 + Math.min(45, EXTRA[k].sell / 1.8) + Math.min(12, cm / 12)); did(s, 'fish'); log(s, 'caught', k); return true; }),
  /** stars: how well it went, 1 to 3. Three stars earn a little tip */
  /** you helped someone cook: they keep the plates, you both learn */
  helped: (k, stars = 1) => act(s => { gain(s, 'cook', (10 + Math.min(38, MEALS[k].sell / 3.2)) * (.65 + stars * .25)); did(s, 'team'); return true; }),
  cook: (k, stars = 1, plates = 1, free = 0) => act(s => { const m = MEALS[k], all = free && free !== 'pan', of = all ? {} : free ? Object.fromEntries(Object.entries(m.of).filter(([q, n]) => !PANTRY[q] || (s.crops[q] || 0) >= n)) : m.of; if (!all && ((m.lv || 1) > lv(s, me.id, 'cook') && !s.book[k]) || Object.keys(of).some(q => (s.crops[q] || 0) < of[q])) return false; for (const q in of) add(s.crops, q, -of[q]); const first = !s.book[k]; got(s, k, plates); if (plates > 1) did(s, 'team'); if (!s.stars) s.stars = {}; const best = stars > (s.stars[k] || 0); if (best) s.stars[k] = stars; const tip = stars > 2 && !all ? Math.max(1, Math.round(m.sell * .08)) : 0; s.coins += tip; gain(s, 'cook', (10 + Math.min(38, m.sell / 3.2)) * (.55 + stars * .25)); did(s, 'cook'); log(s, 'cooked', k); return { first, best, tip }; }),
  eat: k => act(s => { if (!(s.crops[k] > 0)) return false; add(s.crops, k, -1); did(s, 'eat'); log(s, 'ate', k); return true; }),
  buyLook: (k, price) => act(s => { if (s.own[k] || s.coins < price) return false; s.coins -= price; s.own[k] = 1; did(s, 'furn'); return true; }),
  look: (what, room, i) => act(s => { s[what][room] = i; return true; }),
  rain: () => act(s => { let n = 0; for (const k in s.plots) if (!s.plots[k].in && !s.plots[k].w.rain) { s.plots[k].w.rain = 1; n++; } return n ? true : false; }),
  prize: (k, coins) => act(s => { if (s.book['done:' + k]) return false; s.book['done:' + k] = 1; s.coins += coins; return true; }),
  note: x => act(s => { const l = s.notes || (s.notes = []); l.push({ id: me.id.slice(1, 5) + Date.now().toString(36), w: me.id, n: (me.look && me.look.name) || 'Someone', x: String(x).slice(0, 240), t: Date.now() }); while (l.length > 60) l.shift(); return true; }),
  read: () => act(s => { let n = 0; for (const q of s.notes || []) if (q.w !== me.id && !q.r) { q.r = 1; n++; } return n ? true : false; }),
  ticket: (k, cost) => act(s => { if (s.isles[k] || s.coins < cost) return false; s.coins -= cost; s.isles[k] = 1; did(s, 'fly'); log(s, 'bought a ticket to ' + { amber: 'Amber Woods', shell: 'Shell Cove', frost: 'Frost Hollow', gem: 'Glimmer Rock' }[k]); return true; }),
  /** give something for the big thing on an island. at: where it goes, asked once */
  proj: (k, q, at) => act(s => { if ((s.bridge[k]?.n || 0) < 4 || !PROJ[k]) return false; const P = s.proj || (s.proj = {}), b = P[k] || (P[k] = { n: 0, got: {} }); if (!b.x) { if (!at) return false; [b.x, b.y] = at; } const need = PROJ[k].need[b.n]; if (!need || !need[q]) return false; if (!b.got) b.got = {}; const own = q === 'coins' || q === 'wood' || q === 'stone' ? s : s.crops, n = Math.min(own[q] || 0, need[q] - (b.got[q] || 0)); if (n <= 0) return false; own[q] -= n; if (own === s.crops && !own[q]) delete own[q]; b.got[q] = (b.got[q] || 0) + n; let up = 0; if (Object.keys(need).every(i => (b.got[i] || 0) >= need[i])) { b.n++; b.got = {}; up = b.n; } log(s, up ? 'finished a step of an island project' : 'helped with an island project'); return { n, up }; }),
  projMove: (k, x, y) => act(s => { const b = s.proj?.[k]; if (!b) return false; b.x = x; b.y = y; return true; }),
  /** the morning basket at a bridge: one for the two of you */
  basket: (k, day, give) => act(s => { if (!s.bask) s.bask = {}; if (s.bask[mineK(k)] === day) return false; s.bask[mineK(k)] = day; for (const q in give.crops) got(s, q, give.crops[q]); for (const q in give.seeds) add(s.seeds, q, give.seeds[q]); return true; }),
  seen: (id, t) => act(s => { const w = s.who?.[id]; if (!w || (w.at || 0) > t - 2e4) return false; w.at = t; return true; }),
  bridge: (k, q) => act(s => { const b = s.bridge[k] || (s.bridge[k] = { n: 0, got: {} }), need = BRIDGE[k][b.n]; if (!need || !need[q]) return false; const own = q === 'coins' || q === 'wood' || q === 'stone' ? s : s.crops, n = Math.min(own[q] || 0, need[q] - (b.got[q] || 0)); if (n <= 0) return false; own[q] -= n; if (own === s.crops && !own[q]) delete own[q]; b.got[q] = (b.got[q] || 0) + n; let up = 0; if (Object.keys(need).every(i => (b.got[i] || 0) >= need[i])) { b.n++; b.got = {}; up = b.n; if (up === 4) { b.w = tomorrow(); did(s, 'bridge'); } } log(s, up === 4 ? 'finished a bridge' : 'helped build a bridge'); return { n, up }; }),
  want: (isle, day, k, n, coins, seed) => act(s => { if (s.want[mineK(isle)] === day || (s.crops[k] || 0) < n) return false; s.want[mineK(isle)] = day; add(s.crops, k, -n); s.coins += coins; add(s.seeds, seed, 1); did(s, 'want'); return true; }),
  hello: (day, id, n, k, cost) => act(s => { if (s.wild.day !== day) s.wild = { day, ids: {}, got: {} }; if (s.wild.got[id]) return false; if (k) { if (!(s.crops[k] > 0)) return false; add(s.crops, k, -1); } else { if (s.coins < cost) return false; s.coins -= cost; } did(s, 'hello'); return s.wild.ids[id] = (s.wild.ids[id] || 0) + n; }),
  /** h: a pet house, or nothing when it goes to the pet box */
  adopt: (h, l, n, day, wild, id = newId('p')) => act(s => { if (s.wild.day !== day || s.wild.got[wild] || !(s.wild.ids[wild] >= 3) || h && (s.pets.length >= 2 || s.pets.some(q => q.h === h) || !s.yard.some(f => f.id === h)) || !h && (s.petBox || []).length >= 20) return false; s.wild.got[wild] = me.id; (h ? s.pets : (s.petBox || (s.petBox = []))).push({ id, h: h || '', l, n, w: me.id, love: 4, fed: Date.now(), play: 0, d: {}, t: Date.now() }); did(s, 'pet'); log(s, 'made friends with ' + n); return id; }),
  petBye: id => act(s => { for (const P of [s.pets, s.petBox || []]) { const i = P.findIndex(q => q.id === id); if (i >= 0) { P.splice(i, 1); return true; } } return false; }),
  /** into the pet box for a while */
  petAway: id => act(s => { const i = s.pets.findIndex(q => q.id === id); if (i < 0) return false; (s.petBox || (s.petBox = [])).push({ ...s.pets[i], h: '' }); s.pets.splice(i, 1); return true; }),
  /** out of the box and into this house. Whoever lives there goes into the box */
  petOut: (id, h) => act(s => { const B = s.petBox || [], i = B.findIndex(q => q.id === id); if (i < 0 || !s.yard.some(f => f.id === h)) return false; const j = s.pets.findIndex(q => q.h === h); if (j < 0 && s.pets.length >= 2) return false; const q = { ...B[i], h }; B.splice(i, 1); if (j >= 0) { B.push({ ...s.pets[j], h: '' }); s.pets.splice(j, 1); } s.pets.push(q); return true; }),
  /** somebody in the village takes a pet from the box home with them */
  petGive: (id, who) => act(s => { const B = s.petBox || [], i = B.findIndex(q => q.id === id), f = vil(s).folk[who]; if (i < 0 || !f || f.pet) return false; f.pet = { ...B[i] }; B.splice(i, 1); fond(s, who, 4); log(s, 'found a home for ' + f.pet.n); return true; }),
  petBack: who => act(s => { const f = vil(s).folk[who]; if (!f?.pet) return false; (s.petBox || (s.petBox = [])).push({ ...f.pet, h: '' }); delete f.pet; return true; }),
  petNo: (who, day) => act(s => { const v = vil(s); v.petno = { day, who }; return true; }),
  /** where the house of an island friend stands. at: { x, y } on its island, 'vil' for the village, 0 for where it always was */
  home: (k, at, x, y) => act(s => { s.homes = { ...(s.homes || {}) }; const id = 'ih_' + k; s.vyard = s.vyard.filter(f => f.id !== id); delete s.homes[k]; if (at === 'vil') { s.homes[k] = { m: 'vil' }; s.vyard.push({ id, k: id, x, y }); } else if (at) s.homes[k] = { m: k, x: at.x, y: at.y }; return true; }),
  pet: (id, what, day, n) => act(s => { const q = s.pets.find(w => w.id === id); if (!q) return false; const k = me.id + what; if (what === 'play') q.play = Date.now(); if (q.d[k] !== day) { q.d[k] = day; q.love += n; did(s, 'care'); if (what === 'play') log(s, 'played with ' + q.n); } else if (what !== 'play') return false; return true; }),
  feed: (id, k, day, n, cost) => act(s => { const q = s.pets.find(w => w.id === id); if (!q) return false; if (k) { if (!(s.crops[k] > 0)) return false; add(s.crops, k, -1); } else { if (s.coins < cost) return false; s.coins -= cost; } q.fed = Date.now(); q.love += n; did(s, 'care'); log(s, 'fed ' + q.n); return true; }),
  petFind: (id, day, k, n) => act(s => { const q = s.pets.find(w => w.id === id); if (!q || q.gg?.[me.id] === day) return false; (q.gg || (q.gg = {}))[me.id] = day; if (k.startsWith('seed:')) add(s.seeds, k.slice(5), n); else if (k === 'coins' || k === 'wood' || k === 'stone') s[k] += n; else got(s, k, n); return true; }),
  petEdit: (id, l, n) => act(s => { const q = s.pets.find(w => w.id === id); if (!q) return false; q.l = l; q.n = n; return true; }),
  petHome: (id, h) => act(s => { const q = s.pets.find(w => w.id === id); if (!q || s.pets.some(w => w.h === h)) return false; q.h = h; return true; }),
  /** copied the pattern of a daily island: now you both know how to make it. The first one is yours to keep */
  learn: (k, item, gifts) => act(s => { const K = s.know || (s.know = {}); if (K[k]) return false; K[k] = 1; add(s.bag, item, 1); const n = Object.keys(K).length, g = gifts[n]; if (g) add(s.bag, g, 1); gain(s, 'work', 30); log(s, 'learned to make', item); return { n, g }; }),
  chest: (day, wear, coins, k) => act(s => { if (s.chest.day !== day) s.chest = { day, who: {} }; if (s.chest.who[me.id]) return false; s.chest.who[me.id] = 1; s.coins += coins; got(s, k, 1); const first = !s.own['p' + wear]; s.own['p' + wear] = 1; did(s, 'drift'); return { first }; }),
  /** any trade in town. key: something that can only be done once a day */
  deal: (day, key0, d) => act(s => { const key = key0 && mineK(key0); if (s.town.day !== day) s.town = { day, done: {} }; if (key && s.town.done[key]) return false; if (s.coins + (d.c || 0) < 0) return false; for (const k in d.crop || {}) if ((s.crops[k] || 0) + d.crop[k] < 0) return false; if (key) s.town.done[key] = 1; s.coins += d.c || 0; for (const k in d.crop || {}) d.crop[k] > 0 ? got(s, k, d.crop[k]) : add(s.crops, k, d.crop[k]); for (const k in d.seed || {}) add(s.seeds, k, d.seed[k]); for (const k in d.bag || {}) add(s.bag, k, d.bag[k]); if (d.own) s.own[d.own] = 1; s.wood += d.wood || 0; s.stone += d.stone || 0; if (d.did) did(s, ...d.did); if (d.love) { const q = s.pets.find(w => w.id === d.love[0]); if (q) q.love += d.love[1]; } return true; }),
  bug: k => act(s => { got(s, k); gain(s, 'bug', 9 + Math.min(40, EXTRA[k].sell / 1.44)); did(s, 'bug'); log(s, 'caught', k); return true; }),
  dayDone: (coins, seed) => act(s => { if (s.today.day !== today() || s.today.got[me.id]) return false; s.today.got[me.id] = 1; s.coins += coins; add(s.seeds, seed, 1); did(s, 'days'); return true; }),
  first: k => S.mem?.[k] ? false : act(s => mem(s, k)),
  addDay: (d, n, k, l, id = newId('d')) => act(s => { if (!s.days) s.days = []; if (s.days.length >= 20) return false; s.days.push({ id, d, n: n.slice(0, 40), k, l: l ? { [me.id]: l.slice(0, 600) } : {} }); return id; }),
  dayNote: (id, l) => act(s => { const q = (s.days || []).find(w => w.id === id); if (!q) return false; if (l) q.l = { ...q.l, [me.id]: l.slice(0, 600) }; else if (q.l) delete q.l[me.id]; return true; }),
  delDay: id => act(s => { const i = (s.days || []).findIndex(w => w.id === id); if (i < 0) return false; s.days.splice(i, 1); return true; }),
  /** one present each on a special day */
  party: (key, coins) => act(s => { const o = s.party && s.party.key === key ? s.party : (s.party = { key, who: {} }); if (o.who[me.id]) return false; o.who[me.id] = 1; s.coins += coins; return true; }),
  frame: (id, pid) => act(s => { const f = s.furn.find(q => q.id === id); if (!f) return false; if (pid) f.p = pid; else delete f.p; return true; }),
  back: coins => act(s => { s.coins += coins; return true; }),
  goal: () => act(s => { const g = GOALS[s.goal]; if (!g || (s.did[g[0]] || 0) < g[1]) return false; s.goal++; s.coins += g[3]; return g; })
};
