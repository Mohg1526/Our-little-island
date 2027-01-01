// The fishing rod: held in the hand, whichever way you look, for you and for the one you play with.
import { Z, disc } from './draw.js';
/** where the hand is when somebody holds the rod. d: 0 down, 1 up, 2 right, 3 left */
const HAND = [[3, -12], [8.5, -13.5], [7.4, -14.2], [-7.4, -14.2]], WOOD = ['#4a2c2c', '#9a6240', '#c98a54'];
const curve = (g, c, w, a, b, m) => { g.strokeStyle = c; g.lineWidth = w * Z; g.beginPath(); g.moveTo(a[0] * Z, a[1] * Z); g.quadraticCurveTo(m[0] * Z, m[1] * Z, b[0] * Z, b[1] * Z); g.stroke(); };
/** the end of the rod. q: who holds it, r: { x, y, bite, t } where the float is */
const sideOf = (q, r) => q.d === 2 ? 1 : q.d === 3 ? -1 : r.x < q.x - 4 ? -1 : 1, handOf = (q, r) => [q.d > 1 ? HAND[q.d][0] : HAND[q.d][0] * sideOf(q, r), HAND[q.d][1]];
export const tipOf = (q, r, back = 0) => { const s = sideOf(q, r), [hx, hy] = handOf(q, r), side = q.d > 1; return [q.x + hx + s * ((side ? 19 : 12) - back * (side ? 34 : 16)), q.y + hy - (side ? 25 : q.d ? 31 : 27) + (r.bite ? 5 : 0) - back * 3]; };
/** rod, line and float. skin: the color of the hand around it */
export function drawRod(g, q, r, time, skin) { const cu = r.bite || r.reel ? 1 : Math.min(1, r.t / .62), back = cu < .45 ? Math.sin(cu / .45 * 1.571) : Math.max(0, 1 - (cu - .45) / .2), fly = Math.max(0, Math.min(1, (cu - .55) / .45)), [tx, ty] = tipOf(q, r, back), [a, b] = handOf(q, r), hx = q.x + a, hy = q.y + b, pull = r.bite || r.reel, dx = tx - hx, dy = ty - hy, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, butt = [hx - ux * 6, hy - uy * 6], mid = [hx + dx * .5 - (pull ? dx * .16 : 0), hy + dy * .56 - (pull ? 7 : 1.500)];
  g.save(); g.lineCap = 'round'; curve(g, WOOD[0], 2.900, butt, [hx + dx * .55, hy + dy * .58 - (pull ? 3 : .5)], [hx + dx * .2, hy + dy * .24]); curve(g, WOOD[0], 2, [hx, hy], [tx, ty], mid); curve(g, WOOD[1], 1.700, butt, [hx + dx * .5, hy + dy * .53 - (pull ? 3 : .5)], [hx + dx * .2, hy + dy * .24]); curve(g, WOOD[2], .9, [hx, hy], [tx, ty], mid);
  curve(g, '#3a2830', 3.700, butt, [hx + ux * 2, hy + uy * 2], [hx - ux * 2, hy - uy * 2]); curve(g, '#f0c890', 2.200, butt, [hx + ux * 2, hy + uy * 2], [hx - ux * 2, hy - uy * 2]); const kx = hx + ux * 5.500, ky = hy + uy * 5.500 + 1.400; disc(g, '#3a2830', kx, ky, 2.800); disc(g, '#9098b0', kx, ky, 1.900); disc(g, '#dfe4f0', kx - .5, ky - .5, .8);
  /* the fingers go around it */ disc(g, '#6a3c34', hx, hy, 2.700); disc(g, skin, hx, hy, 2.100);
  const by0 = r.bite ? Math.sin(time * 26) * 1.600 + 1.600 : Math.sin(time * 2.400) * .7, bx = cu < 1 ? tx + (r.x - tx) * fly : r.x, by = cu < 1 ? ty + 8 * (1 - fly) + (r.y - ty) * fly - Math.sin(fly * 3.140) * 16 : r.y + by0; curve(g, '#fff8ea', .6, [tx, ty], [bx, by - 3], [(tx + bx) / 2, (ty + by) / 2 + (cu < 1 ? -8 * fly : pull ? 1 : 13)]); g.restore();
  disc(g, '#7a3a44', bx, by, 2.700); disc(g, '#e8605c', bx, by - .4, 2); if (cu === 1) disc(g, '#fff6ea', bx, by + 1, 1.700, .6); return [bx, by]; }
