// Doors that really open. You walk up, the door swings open, you walk in, and it closes behind you.
import { Z, disc, box } from './draw.js';
const shape = (g, x, y, w, h) => { g.beginPath(); g.moveTo((x - w) * Z, y * Z); g.lineTo((x - w) * Z, (y - h * .66) * Z); g.bezierCurveTo((x - w) * Z, (y - h * 1.08) * Z, (x + w) * Z, (y - h * 1.08) * Z, (x + w) * Z, (y - h * .66) * Z); g.lineTo((x + w) * Z, y * Z); g.closePath(); };
/** s: the picture of the house, put down at x, y. D: where its door is { x, y, w, h }. open: 0 to 1. mid: draws whoever stands in the door */
export function openDoor(g, s, x, y, D, open, mid) { if (open <= .01) return; const dx = x + D.x, dy = y + D.y, w = D.w, h = D.h;
  g.save(); shape(g, dx, dy, w, h); g.clip(); g.fillStyle = '#4a2c38'; g.fillRect(Math.round((dx - w) * Z), Math.round((dy - h * 1.1) * Z), Math.ceil(w * 2 * Z), Math.ceil(h * 1.2 * Z)); g.globalAlpha = .55; disc(g, '#ffb45c', dx, dy - h * .2, w * 1.3, 1); g.globalAlpha = .7; disc(g, '#ffdc94', dx, dy, w * .9, .8); g.globalAlpha = 1; box(g, '#c8956c', dx - w, dy - 4, w * 2, 5); box(g, '#dcae80', dx - w, dy - 4, w * 2, .6); g.restore();
  if (mid) { g.save(); g.beginPath(); g.rect((dx - w) * Z, (dy - h * 1.1) * Z, w * 2 * Z, (h * 1.1 + 22) * Z); g.clip(); mid(); g.restore(); }
  /* the door itself, cut out of the picture, swinging on its left side */
  const k = Math.cos(open * 1.35), sk = Math.sin(open * 1.35) * 2.600 * Z, sx = Math.round(s.ax + (D.x - w) * Z), sy = Math.round(s.ay + (D.y - h * 1.04) * Z), sw = Math.round(w * 2 * Z), sh = Math.round(h * 1.04 * Z), X = Math.round((dx - w) * Z), Y = Math.round((dy - h * 1.04) * Z), lim = i => { const u = i / sw * 2 - 1; return Math.round(sh * .36 * (1 - Math.sqrt(Math.max(0, 1 - u * u)))); };
  g.save(); g.imageSmoothingEnabled = false; for (let i = 0; i < sw; i += 1) { const t = lim(i); g.drawImage(s.c, sx + i, sy + t, 1, sh - t, X + Math.round(i * k), Math.round(Y + t + i / sw * sk), Math.max(1, Math.ceil(k)), sh - t); } g.globalAlpha = open * .28; g.fillStyle = '#2c1838'; g.fillRect(X, Y + Math.round(sh * .3), Math.max(1, Math.round(sw * k)), Math.round(sh * .7)); g.restore(); }
/** the way in and out. c: p, next(q), map, room(m), stride, step, sound, gates() */
export function doorways(c) { const open = {}; let inside = null;
  const at = (x, y, far = 46) => { let b = null, m = far; for (const G of c.gates()) { const d = Math.hypot(G.x + G.D.x - x, G.y - y); if (d < m) { m = d; b = G; } } return b; };
  /** are you walking up to a door? */
  const near = () => { const p = c.p; if (p.d !== 1 || !p.go) return null; return c.gates().find(G => Math.abs(p.x - G.x - G.D.x) < Math.max(10, G.D.w) && p.y > G.y - 3 && p.y < G.y + 11) || null; };
  const draw = (g, L) => { for (const G of c.gates()) { const o = open[G.id] || 0; if (o > .01) L.push([G.y + .25, () => { openDoor(g, G.s(), G.x, G.y, G.D, o, inside); }]); } };
  const tick = (dt, way) => { inside = null; const id = way?.G && (way.k === 'gin' ? way.t < .8 : way.t > 0 && way.t < .8) ? way.G.id : ''; if (id && !(open[id] > 0)) c.sound(); for (const G of c.gates()) { const v = open[G.id] || 0; if (G.id === id) open[G.id] = Math.min(1, v + dt * 4.400); else if (v) open[G.id] = Math.max(0, v - dt * 3.800); } };
  return { at, near, draw, tick, hold: f => { inside = f; }, open }; }
