// Food on plates, on tables. Sit down next to one and eat it, alone or together.
import { Z, art, cel, fill, line, ell, put, box, hash, disc } from './draw.js';
import { biteOf, bitten } from './feel.js';
import { MEALS } from './data.js';
import { topOf } from './home.js';
import { YARD } from './yard.js';
import { turnSeat } from './turned.js';
import { edible } from './petlife.js';
import { esc, nameOf, pic, sheet, shut, toast } from './ui.js';
const EATS = 9000, TABLE = f => /^(dine|tea|c_table|games)$|_table$/.test(f.k) ? topOf(f) : null;
const dish = art(26, 12, 5, g => { cel(g, ell(0, 0, 9.4, 3.8), '#ffffff', 1, 2); line(g, ell(0, -.3, 6.4, 2.300), '#b8d0e0', .7); });
export function tables(c) { // c: S, Do, p, map, snd, job, mode, yard, sitting, busy
  const S = c.S, P2 = () => S().plates || [];
  /** the tables around here, and where a plate can stand on each */
  const near = () => { const L = []; if (c.outside()) { for (const f of c.yard()) if (f.k === 'o_ptable') L.push({ f, at: [[-19, 24], [0, 25], [19, 24]] }); else if (f.k === 'o_stump') L.push({ f, at: [[-6, 15], [6, 15]] }); for (const q of L) if (q.f.r) q.at = q.at.map(([x, h]) => { const [a, b] = turnSeat(q.f.k, [x, 0], q.f.r, YARD[q.f.k].hw); return [Math.round(a), Math.round(h - b)]; }); return L; } for (const f of S().furn) { if (f.m !== c.map()) continue; const q = TABLE(f); if (!q) continue; const taken = S().furn.filter(o => o.on === f.id).map(o => o.x - f.x), X = q[1] >= 20 ? [-q[1] * .64, 0, q[1] * .64] : [-q[1] * .5, q[1] * .5]; L.push({ f, at: X.map(x => [Math.round(x), q[0] + 1]), no: X.map(x => taken.some(t => Math.abs(t - x) < 11)) }); } return L; };
  const free = t => t.at.map((_, i) => i).filter(i => !t.no?.[i] && !P2().some(q => q.t === t.f.id && q.i === i)), on = id => P2().some(q => q.t === id);
  const where = q => { const t = near().find(z => z.f.id === q.t); if (!t || !t.at[q.i]) return null; return [t.f.x + t.at[q.i][0], t.f.y - t.at[q.i][1], t.f.y]; }, fresh = q => !q.e || Date.now() - q.e > EATS + 2500;
  const foods = () => Object.keys(S().crops).filter(k => S().crops[k] > 0 && edible(k)).sort((a, b) => !!MEALS[b] - !!MEALS[a] || (MEALS[b]?.sell || 0) - (MEALS[a]?.sell || 0));
  const btn = (t, d) => `<button class="btn" data-do="${d}">${t}</button>`;
  function set(t) { const F = foods(), mine = P2().filter(q => q.t === t.f.id && fresh(q)); sheet('Set the table', `${mine.length ? `<h3>On the table</h3>${mine.map(q => `<div class="row"><span>${pic(q.k)}</span><div><b>${esc(nameOf(q.k))}</b><small>Sit down next to it to eat</small></div>${btn('Take back', 'take,' + q.id)}</div>`).join('')}` : ''}${free(t).length ? `<h3>Put on a plate</h3>${F.length ? F.map(k => `<div class="row"><span>${pic(k)}</span><div><b>${esc(nameOf(k))}</b><small>You have ${S().crops[k]}</small></div>${btn('Serve', 'put,' + k)}</div>`).join('') : '<p class="note">You don’t have any food right now. Cook something first!</p>'}` : '<p class="note">The table is full. Time to eat!</p>'}`, { put: k => { const i = free(t).sort((a, b) => Math.abs(t.f.x + t.at[a][0] - c.p.x) - Math.abs(t.f.x + t.at[b][0] - c.p.x))[0]; if (i === undefined || !c.Do.setPlate(t.f.id, i, k)) return; shut(); c.job('give', t.f.x + t.at[i][0], t.f.y); c.snd.play('place', 1.6); toast(`${pic(k, 30)} Dinner is served! Sit down next to it to eat.`, 3400); }, take: id => { if (c.Do.takePlate(id)) { c.snd.play('pick'); set(t); } } }); }
  /** the button for the closest table, if there is one */
  function options(add) { for (const t of near()) { if (c.outside()) continue; const f = t.f, w = topOf(f)[1]; if (!on(f.id) && !foods().length) continue; const dx = c.p.x - f.x; add(f.x + Math.max(-w, Math.min(w, dx)), Math.min(f.y, Math.max(f.y - 18, c.p.y)), 20, 0, 'Set table', () => set(t), { ax: f.x, ay: f.y, top: topOf(f)[0] + 14, low: .5, arrow: 0, info: '' }); } }
  const open = f => { const t = near().find(q => q.f.id === f.id); if (t) set(t); };
  /** the plate you can reach from your seat */
  const reach = () => { let b = null, m = 46; for (const q of P2()) { if (!fresh(q)) continue; const w = where(q); if (!w) continue; const d = Math.abs(w[0] - c.p.x) + Math.max(0, Math.abs(w[2] - c.p.y) - 14) * 1.1; if (d < m && Math.abs(w[2] - c.p.y) < 42) { m = d; b = q; } } return b; };
  let t0 = 0; const tick = dt => { if ((t0 += dt) < 4) return; t0 = 0; const lost = P2().find(q => !S().furn.some(f => f.id === q.t) && !S().yard.some(f => f.id === q.t) && !(S().vyard || []).some(f => f.id === q.t) && !Object.values(S().iyard || {}).flat().some(f => f.id === q.t)); if (lost) lost.e ? c.Do.endPlate(lost.id) : c.Do.takePlate(lost.id); const done = P2().find(q => q.e && Date.now() - q.e > 90e3); if (done) c.Do.endPlate(done.id); };
  function draw(g, L, t) { for (const q of P2()) { const w = where(q); if (!w) continue; L.push([w[2] + .3, () => { const s = biteOf(q.k), u = q.e ? (Date.now() - q.e) / 1000 : -1, n = u < 0 ? 0 : Math.min(3, Math.floor(u / 1.7 + .5)); put(g, dish, w[0], w[1]); if (u < 7 || u < 0) { const im = n ? bitten(s, n) : s.c, z = Math.min(.5, 17 / (im.width / Z)); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.translate(Math.round(w[0] * Z), Math.round((w[1] + .6) * Z)); g.scale(z, z); g.drawImage(im, -s.ax, -s.ay); g.restore(); g.imageSmoothingEnabled = false; } if (MEALS[q.k] && u < 5) for (let i = 0; i < 2; i++) { const v = (t * .45 + i * .5 + hash(w[0] | 0, i)) % 1; g.globalAlpha = Math.sin(v * 3.14) * .5; for (let j = 0; j < 5; j++) disc(g, '#ffffff', w[0] - 3 + i * 6 + Math.sin(v * 6 + j * .8) * 1.5, w[1] - 9 - v * 10 - j * 1.1, .9, 1); g.globalAlpha = 1; } }]); } }
  return { options, draw, tick, reach, open, on, near, EATS };
}
