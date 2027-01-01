// Pictures of the things you can tap: painted when they are needed, kept for as long as there is room.
import { build, paintData, spriteOf } from './model.js';
import { FUN, argsOf, framesOf } from './funkit.js';
import './fun1.js'; import './fun2.js'; import './fun3.js'; import './fun4.js'; import './funold.js';
const kept = new Map(), asked = new Set(), MAX = 84e6; let size = 0, W = null, dead = false, inline = [];
const keep = (key, s) => { kept.set(key, s); size += s.size; while (size > MAX && kept.size > 40) { const [k, o] = kept.entries().next().value; if (k === key) break; kept.delete(k); size -= o.size; o.c.width = 0; } return s; };
const make = (k, v, r, mode) => { const q = FUN[k]; return paintData(build(m => q.f(m, ...argsOf(q, mode, v)), 0), r, q.fd / 4); };
const slow = () => { const a = inline.shift(); if (!a) return; if (!kept.has(a[0])) keep(a[0], spriteOf(make(...a.slice(1)))); asked.delete(a[0]); if (inline.length) setTimeout(slow, 12); };
/* when the background painter doesn't start, the game paints by itself, one at a time */
const giveUp = () => { if (dead) return; dead = true; try { W?.terminate(); } catch { } W = null; for (const key of asked) { const [k, v, r, mode] = key.split('|'); inline.push([key, k, +v, +r, mode]); } if (inline.length) slow(); };
const ask = (key, a) => { if (asked.has(key)) return; asked.add(key); if (!W && !dead) { try { W = new Worker(new URL('./funwork.js', import.meta.url), { type: 'module' }); W.onmessage = e => { const [id, o] = e.data; asked.delete(id); if (o && !kept.has(id)) keep(id, spriteOf(o)); }; W.onerror = giveUp; } catch { dead = true; } } if (W) W.postMessage([key, ...a]); else { inline.push([key, ...a]); if (inline.length === 1) setTimeout(slow, 0); } };
const EMPTY = (() => { let e; return () => { if (!e) { const c = document.createElement('canvas'); c.width = c.height = 1; e = { c, ax: 0, ay: 0, w: 1, up: 1, down: 0, seats: [], lamps: [], size: 4, none: 1, frontOf: () => 0 }; } return e; }; })();
const touch = key => { const s = kept.get(key); if (s) { kept.delete(key); kept.set(key, s); } return s; };
/** the picture right now, painted on the spot if it has to be */
export const now = (k, v = 0, r = 0, mode = 'i') => { const key = `${k}|${v}|${r}|${mode}`; return touch(key) || keep(key, spriteOf(make(k, v, r, mode))); };
/** the picture, or the closest one there is while it is being painted */
export const soon = (k, v, r, mode) => { const key = `${k}|${v}|${r}|${mode}`, s = touch(key); if (s) return s; ask(key, [k, v, r, mode]); const t = mode[0]; if (t !== 'i') { const i = parseInt(mode.slice(1)) || 0, end = mode.includes('.') ? '.' + mode.split('.')[1] : '', n = t === 's' ? 0 : framesOf(FUN[k]); for (let d = 1; d < 14; d++) for (const j of [i - d, i + d]) { const z = kept.get(`${k}|${v}|${r}|${t}${n ? (j + n) % n : j}${end}`); if (z) return z; } } return kept.get(`${k}|${v}|${r}|i`) || (t !== 'i' && ask(`${k}|${v}|${r}|i`, [k, v, r, 'i']), EMPTY()); };
/** get a whole round ready: first a few pictures from everywhere, then the ones in between */
export const ready = (k, v, r, t, end = '') => { const q = FUN[k], L = []; if (t === 's') { const m = Math.round(q.sw / .035); for (let i = -m; i <= m; i++) L.push(i); } else for (let i = 0; i < framesOf(q); i++) L.push(i); for (const s of [8, 4, 2, 1]) for (const [n, i] of L.entries()) if (n % s === 0 && (s === 8 || n % (s * 2))) { const mode = t + i + end, key = `${k}|${v}|${r}|${mode}`; if (!kept.has(key)) ask(key, [k, v, r, mode]); } };
export const info = () => ({ n: kept.size, mb: size / 1e6, asked: asked.size, worker: !!W, dead });
