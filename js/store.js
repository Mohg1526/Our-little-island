// The shared island. Every change goes through act(), so the two-phone version can run the very same changes safely.
import { fresh, growMs, leftMs, stageOf, CROPS, EXTRA, GOALS, STAIRS } from './data.js';
import { hash } from './draw.js';
const KEY = 'our-little-island', ME = 'our-little-island-me';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export let S = { ...fresh(), ...(read(KEY) || {}) }; export let me = read(ME) || { id: 'p' + Math.random().toString(36).slice(2, 10), look: null };
export const saveMe = () => write(ME, me);
const subs = []; export const onChange = f => subs.push(f);
export let act = f => { const n = structuredClone(S), r = f(n); if (r === false || r === undefined) return r; S = n; write(KEY, S); subs.forEach(q => q()); return r; };
const add = (o, k, n) => { o[k] = (o[k] || 0) + n; if (o[k] <= 0) delete o[k]; };
const did = (s, k, n = 1) => { s.did[k] = (s.did[k] || 0) + n; };
export const can = (s, c) => Object.keys(c).every(k => (s[k] || 0) >= c[k]);
const pay = (s, c) => { if (!can(s, c)) return false; for (const k in c) s[k] -= c[k]; return true; };
export const Do = {
  plant: (id, k) => act(s => { if (s.plots[id] || !(s.seeds[k] > 0)) return false; add(s.seeds, k, -1); s.plots[id] = { k, t: Date.now(), w: {} }; did(s, 'plant'); return true; }),
  water: id => act(s => { const p = s.plots[id]; if (!p || p.w[me.id] || leftMs(p, Date.now()) <= 0) return false; p.w[me.id] = 1; did(s, 'water'); return true; }),
  pick: (id, full) => act(s => { const p = s.plots[id]; if (!p || stageOf(p, Date.now()) < 3) return false; const n = 1 + (Object.keys(p.w).length > 1 ? 1 : 0) + (full && CROPS[p.k].moon ? 1 : 0), seed = p.k === 'star' ? 0 : hash(p.t % 1e6 | 0, 5) < .45 ? 1 : 0; add(s.crops, p.k, n); if (seed) add(s.seeds, p.k, 1); delete s.plots[id]; did(s, 'harvest'); return { k: p.k, n, seed }; }),
  find: (day, id, k) => act(s => { if (s.found.day !== day) s.found = { day, ids: {} }; if (s.found.ids[id]) return false; s.found.ids[id] = 1; if (k === 'shell') add(s.crops, 'shell', 1); else s[k] = (s[k] || 0) + (k === 'wood' ? 2 : 1); did(s, 'find'); return true; }),
  shake: (day, n) => act(s => { if (s.apples[n] === day) return false; s.apples[n] = day; add(s.crops, 'apple', 3); did(s, 'apple'); return true; }),
  buySeed: (k, n, half) => act(s => { const c = Math.ceil(CROPS[k].seed * (half ? .5 : 1)) * n; if (s.coins < c) return false; s.coins -= c; add(s.seeds, k, n); return true; }),
  freeSeed: () => act(s => { if (Object.keys(s.seeds).length || s.coins >= 4) return false; add(s.seeds, 'radish', 2); return true; }),
  sell: (k, n) => act(s => { n = Math.min(n, s.crops[k] || 0); if (!n) return false; const c = (CROPS[k] || EXTRA[k]).sell * n; add(s.crops, k, -n); s.coins += c; did(s, 'sell'); return c; }),
  buyFurn: (k, price) => act(s => { if (s.coins < price) return false; s.coins -= price; add(s.bag, k, 1); did(s, 'furn'); return true; }),
  place: (k, m, x, y) => act(s => { if (!(s.bag[k] > 0)) return false; add(s.bag, k, -1); const id = 'f' + (++s.n) + me.id.slice(1, 4); s.furn.push({ id, k, m, x, y }); return id; }),
  move: (id, x, y) => act(s => { const f = s.furn.find(q => q.id === id); if (!f) return false; f.x = x; f.y = y; return true; }),
  store: id => act(s => { const i = s.furn.findIndex(q => q.id === id); if (i < 0) return false; add(s.bag, s.furn[i].k, 1); s.furn.splice(i, 1); return true; }),
  build: b => act(s => { if (s.beds[b.id] || !pay(s, b.cost)) return false; s.beds[b.id] = 1; did(s, 'build'); return true; }),
  stairs: () => act(s => { if (s.up || !pay(s, STAIRS)) return false; s.up = 1; did(s, 'stairs'); return true; }),
  letter: (id, k, n, coins) => act(s => { if (s.mail[id] || (s.crops[k] || 0) < n) return false; for (const q in s.mail) if (q.split('-')[0] !== id.split('-')[0]) delete s.mail[q]; s.mail[id] = 1; add(s.crops, k, -n); s.coins += coins; did(s, 'mail'); return true; }),
  gift: (who, k, night) => act(s => { const f = s.fr[who] || (s.fr[who] = { h: 0, d: 0 }); if (f.d === night || !(s.crops[k] > 0)) return false; add(s.crops, k, -1); f.d = night; f.h += 1; did(s, 'gift'); let g = null; if (f.h % 5 === 0) { add(s.bag, 'moonl', 1); g = 'moonl'; } else if (f.h % 3 === 0) { add(s.seeds, 'star', 1); g = 'star'; } else { const q = ['bell', 'lily'][f.h % 2]; add(s.seeds, q, 1); g = q; } return { h: f.h, g }; }),
  goal: () => act(s => { const g = GOALS[s.goal]; if (!g || (s.did[g[0]] || 0) < g[1]) return false; s.goal++; s.coins += g[3]; return g; })
};
