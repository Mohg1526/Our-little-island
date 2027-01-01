// Hopping onto a rainbow, walking along it, and jumping from one to the next.
import { stride } from './people.js';
import { Z, box, light, put, art, cel, P } from './draw.js';
const COL = ['#f07470', '#f8a858', '#fbdc6c', '#84cc7c', '#6cb4ec', '#a98ce4'], TUNE = [523, 587, 659, 784, 880, 1047, 1175, 1319];
/** a place on top of the arch. u: 0 is the left foot, 1 the right one. Gives [x from the middle, height] */
const arc = (z, u) => { const v = 1 - u; return [(-42 * (v ** 3 + 3 * v * v * u) + 42 * (3 * v * u * u + u ** 3)) * z, (6 * (v ** 3 + u ** 3) + 66 * (3 * v * v * u + 3 * v * u * u) + 2) * z]; };
/** the top of anything you can stand on. Rainbows are round, other things are nearly flat */
const top = (q, u) => q.h ? [(-1 + 2 * u) * q.w, q.h + Math.sin(u * 3.14) * 1.4] : arc(q.z, u), side2 = (q, l) => q.h ? l ? .2 : .8 : l ? .34 : .66;
const LO = .16, HI = .84;
export function rainbows(c) { // c: p, map(), spots(), snd, toast, burst, unstick(), blocked(x, y), first
  let s = null, bits = [], row = 0, seen = new Set(), wob = {}, all = 0; const key = q => q.x + ',' + q.y, p = c.p;
  const land = q => { wob[key(q)] = .0001; };
  const leap = (to, d, done) => { const a = [p.x, p.y, p.up || 0]; s.air = { a, to, t: 0, d, h: 34 + Math.hypot(to[0] - a[0], to[1] - to[2] - a[1] + a[2]) * .16, done }; if (Math.abs(to[0] - a[0]) > 3) p.d = to[0] > a[0] ? 2 : 3; c.snd.play('leaves', 1.5); };
  /** the rainbow you would jump to: the nearest one in the direction you hold or look */
  const next = () => { if (!s || s.air) return null; const [vx, vy] = s.dir, l = Math.hypot(vx, vy) || 1; let b = null, best = 1e9; for (const q of c.spots()) { if (key(q) === key(s.at)) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), cos = (dx * vx + dy * vy) / (d * l || 1); if (d > (q.h ? 230 : 380) || cos < .3) continue; const k = d * (1.8 - cos); if (k < best) { best = k; b = q; } } return b; };
  const get = q => { s = { at: q, u: .5, dir: [p.x < q.x ? 1 : -1, 0], map: c.map(), air: null }; row = 0; seen = new Set([key(q)]); const [x, h] = top(q, .5); leap([q.x + x, q.y + .6, h], .55, () => { arrive(q); }); };
  const arrive = q => { land(q); c.snd.bell(TUNE[row % 8], .55); if (q.f) c.feel(q, p); c.burst(p.x, p.y - p.up, '#ffe07c'); c.burst(p.x, p.y - p.up, '#a98ce4'); };
  function press() { if (!s || s.air) return; const q = next(); if (!q) { const a = [p.x, p.y, p.up]; leap(a, .62, () => { land(s.at); c.snd.bell(TUNE[row % 8] / 2, .4); if (s && s.at.f) c.feel(s.at, p); }); s.air.h = s.at.f === 'fire' ? 130 : s.at.f === 'boing' ? 74 : 40; s.air.d = s.at.f === 'fire' ? 1.15 : s.at.f === 'boing' ? .84 : .62; if (s.at.f) c.feel(s.at, p); return; } const side = side2(q, p.x < q.x), [x, h] = top(q, side), d = Math.hypot(q.x - p.x, q.y - p.y); leap([q.x + x, q.y + .6, h], .5 + d / 620, () => { s.at = q; s.u = side; row++; seen.add(key(q)); arrive(q); const n = c.spots().length; if (seen.size === n && n > 2 && all !== n) { all = n; c.snd.play('gift'); for (let i = 0; i < 9; i++) setTimeout(() => c.burst(p.x + (Math.random() - .5) * 90, p.y - (p.up || 0) - Math.random() * 60, COL[i % 6]), i * 90); c.toast(q.n ? 'You jumped on every single one!' : 'You jumped on every single rainbow!', 3600); } else if (row > 1) c.toast(`${row} ${q.n || 'rainbows'} in a row!`, 1500); }); }
  function down() { if (!s || s.air) return; const q = s.at; let to = [p.x, q.y + 14]; for (const [a, b] of [[0, 14], [0, 24], [-20, 16], [20, 16], [0, 34], [-60, 6], [60, 6], [0, -16]]) if (!c.blocked(p.x + a, q.y + b)) { to = [p.x + a, q.y + b]; break; } leap([...to, 0], .5, () => { off(); c.unstick(); c.snd.play('grass1'); }); }
  const off = () => { s = null; p.up = 0; };
  /** true while you are up there. dx, dy: the joystick */
  function tick(dt, dx, dy) { for (const k in wob) if ((wob[k] += dt) > .8) delete wob[k]; for (const b of bits) b.t += dt; if (bits.length) bits = bits.filter(b => b.t < .9); if (!s) return false; if (s.map !== c.map()) { off(); return false; } const l = Math.hypot(dx, dy); if (l > 5) s.dir = [dx, dy];
    if (s.air) { const A = s.air; A.t += dt; const u = Math.min(1, A.t / A.d), [x0, y0, h0] = A.a, [x1, y1, h1] = A.to; p.x = x0 + (x1 - x0) * u; p.y = y0 + (y1 - y0) * u; p.up = h0 + (h1 - h0) * u + 4 * u * (1 - u) * A.h; p.go = 0; for (let i = 0; i < 6; i++) bits.push({ x: p.x + (Math.random() - .5) * 2, y: p.y - p.up - 5 - i * 2.6, t: Math.random() * .12, c: COL[i] }); if (u === 1) { const f = A.done; s.air = null; p.up = h1; f(); } return true; }
    const q = s.at; if (Math.abs(dx) > 5) { s.u = Math.max(LO, Math.min(HI, s.u + dx / 24 * dt * (q.h ? 14 / q.w : .52 / q.z))); p.d = dx > 0 ? 2 : 3; p.go = s.u > LO && s.u < HI ? 1 : 0; stride(p, dt * 30, dt); } else p.go = 0; const [x, h] = top(q, s.u), w = wob[key(q)]; p.x = q.x + x; p.y = q.y + .6; p.up = h - (w ? Math.sin(w * 16) * Math.exp(-w * 5) * 4 : 0); return true; }
  let mark; const arrow = () => mark || (mark = art(16, 14, 3, g => cel(g, P('M-6 -11L6 -11L0 0Z'), '#ffe07c', 1.2, 2.6)));
  function draw(g, t) { for (const b of bits) { g.globalAlpha = Math.max(0, 1 - b.t / .9); box(g, b.c, b.x - 1.2, b.y, 2.4, 2.4); } g.globalAlpha = 1; const q = next(); if (q) { const y = q.y - (q.h || 56 * q.z) - 5 - Math.abs(Math.sin(t * 5)) * 4; light(g, '#fff0a8', 22, q.x, y, .6); put(g, arrow(), q.x, y); } }
  /** how much a rainbow is squashed right after somebody landed on it: 1 is not at all */
  const squash = f => { const w = wob[f.x + ',' + f.y]; return w ? 1 - Math.sin(w * 16) * Math.exp(-w * 5) * .09 : 1; };
  return { get, press, down, off, tick, draw, squash, on: () => !!s, air: () => !!(s && s.air), label: () => s.air ? '' : next() ? 'Jump' : 'Bounce' };
}
