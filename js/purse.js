// What the neighbors do with their money: they save up, buy something for the garden or the house, and make the house bigger.
import { hash } from './draw.js';
import { YARD } from './yard.js';
import { FURN } from './home.js';
import { VILLAGERS } from './critters.js';
import { DENS } from './dens.js';
import { BIZ, costOf } from './biz.js';
import { HOMES, coinsOf, homeSize, away } from './wages.js';
import { coin, esc, pic, toast } from './ui.js';
const num = k => [...k].reduce((a, q) => a * 31 + q.charCodeAt(0) | 0, 7) >>> 0;
/** one wish after the other. Y: something for the garden, H: a bigger house, I: something for the inside */
const WISHES = 'YHIYIHIIII', GARDEN = { sweet: ['b1', 'house', 'bath', 'd2bloom'], foodie: ['barrel', 'jack', 'crates', 'd1berri'], brainy: ['lan', 'd2starr', 'o_pinwh', 'post'], fancy: ['topi', 'o_flamin', 'bath', 'b3'], sleepy: ['mush', 'd2cloud', 'leafp', 'lan'], sporty: ['o_pinwh', 'crates', 'b2', 'd2toyis'], shy: ['mush', 'o_bamb', 'b4', 'house'], cheeky: ['gnome', 'scare', 'o_flamin', 'd2spook'], grumpy: ['barrel', 'post', 'lan', 'crates'] },
  INSIDE = { sweet: ['m_cherry', 'm_gifts'], foodie: ['m_cakes', 'm_fruit'], brainy: ['m_books', 'globe'], fancy: ['m_candl', 'm_coat'], sleepy: ['m_paperl', 'beanb'], sporty: ['m_scale', 'm_radio'], shy: ['m_bonsai', 'm_plantb'], cheeky: ['m_monst', 'jam'], grumpy: ['barrel', 'm_radio'] };
const kind = k => VILLAGERS[k]?.[7] || 'cheeky', styleOf = k => { const n = {}; for (const q of DENS[k]?.L || []) { const p = q.k.split('_')[0]; if (FURN[p + '_lamp']) n[p] = (n[p] || 0) + 1; } return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
const shopOf = { Y: 'grow', I: 'deco', H: '' };
/** the next thing somebody is saving for. null: they have everything they want */
export const wish = (k, f) => { const n = f?.eco?.n || 0, t = WISHES[n]; if (!t) return null; if (t === 'H') { const l = f.eco?.l || 0; return { n, t, id: '', cost: HOMES[Math.min(l, 1)], name: l ? 'an even nicer house' : 'a bigger house' }; } const nth = WISHES.slice(0, n).split(t).length - 1, s = styleOf(k), A = (t === 'Y' ? GARDEN[kind(k)] : [...(s ? [s + '_lamp', s + '_chair'] : []), ...INSIDE[kind(k)], 'lamp', 'fern', 'easel', 'stool']).filter(q => (t === 'Y' ? YARD : FURN)[q]), id = A[t === 'Y' ? (Math.floor(hash(num(k) % 9973, 31) * A.length) + nth) % A.length : nth % A.length], o = (t === 'Y' ? YARD : FURN)[id]; return { n, t, id, cost: o.price, name: o.name.toLowerCase() }; };
export function purses(c, h) { // h: V, folk, nm, houses, lead, busy
  const V = h.V, /** whoever wants to open the next shop, or make theirs bigger, saves for that first */ want = (k, f) => { const i = h.idea(); return i && i.who === k ? { t: 'B', b: i.k, l: i.l, cost: i.l ? 600 : 400, name: i.l ? `a bigger ${BIZ[i.k].n.toLowerCase()}` : `${BIZ[i.k].n.toLowerCase()} of their own` } : wish(k, f); }; let wait = 6, late = 8;
  function tick(dt) { if ((wait -= dt) > 0) return; wait = 4; if (!h.lead()) return; if ((V().ecd || 0) < c.day() && Object.keys(h.folk()).length) { c.Do.vPayday(c.day(), Object.fromEntries(Object.entries(V().biz || {}).filter(([k, q]) => q.on && BIZ[k]).map(([k, q]) => [k, costOf(k, q.l)]))); return; }
    if ((late -= 4) > 0 || c.map() !== 'vil' || h.busy()) return; late = 36; { const i = h.idea(), f = i && h.folk()[i.who]; if (f?.eco && f.eco.m >= (i.l ? 600 : 400)) { if (c.Do.vStart(i.k, i.who, i.l ? 600 : 400, i.l)) { c.snd.play('gift'); toast(i.l ? `${h.nm(i.who)} is paying for a bigger ${BIZ[i.k].n.toLowerCase()} with their own money!` : `${h.nm(i.who)} is opening a ${BIZ[i.k].n.toLowerCase()} with their own money! The others will chip in, and you can, too.`, 5600); } return; } }
    for (const k of Object.keys(h.folk())) { const f = h.folk()[k], w = want(k, f), H = h.houses().find(q => q.id === f.h); if (!w || w.t === 'B' || !H || coinsOf(f, k) < w.cost || f.eco?.b === c.day() || !f.eco) continue; const at = w.t === 'Y' ? c.yardSpot(w.id, H) : null; if (!c.Do.vSpend(k, w.n, w.t, w.id, w.cost, at, shopOf[w.t])) continue; if (w.t === 'Y' && !at) return; c.snd.play('coin', .9);
      const o = V().biz?.[shopOf[w.t]], from = o && o.l > 0 && o.who !== k && h.folk()[o.who] ? ` from ${h.nm(o.who)}` : ''; toast(w.t === 'H' ? `${h.nm(k)} saved up for ${w.name}! It’s finished tomorrow.` : `${pic(w.t === 'Y' ? 'y:' + w.id : w.id, 30)} ${h.nm(k)} saved up and bought a ${w.name}${from}!`, 4600); return; } }
  /** how much they have, and what they are saving for */
  const html = k => { const f = h.folk()[k]; if (!f) return ''; const m = coinsOf(f, k), w = want(k, f), e = f.eco || {}, size = homeSize(f); return `<div class="stat"><b>${esc(h.nm(k))} has ${coin(m)}</b>${w ? `<i class="bar"><i style="width:${Math.max(3, Math.min(100, m / w.cost * 100))}%;background:#f0b84c"></i></i>` : ''}</div><p class="note" style="margin-top:2px">${w ? `Saving for ${w.t === 'H' || w.l ? w.name : 'a ' + w.name} (${w.cost} coins)` : 'Has everything they ever wanted'}${e.lw > c.day() && e.l > size ? '. The house is getting bigger, it’s finished tomorrow' : ''}${V().trip?.day === c.day() && V().trip.who?.[k] ? `. Went to Merryport today and made ${V().trip.who[k]} coins` : ''}</p>`; };
  return { tick, html, away: k => away(V(), k, c.day(), c.hour()) };
}
