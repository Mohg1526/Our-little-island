// Panels, buttons and little pictures in them.
import * as T from './things.js';
import { ITEM, CARD, WILD } from './wild.js';
import { FURN } from './home.js';
import { YARD } from './yard.js';
import { CROPS, EXTRA, FISH, MEALS } from './data.js';
import { foodPic } from './food.js';
export const $ = i => document.getElementById(i);
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pics = {};
const bag = c => T.crop(c);
export const pic = (k, h = 44) => { let u = pics[k]; if (!u) { const s = k === 'coin' ? null : k.startsWith('w:') ? WILD[k.slice(2)].s : ITEM[k] ? ITEM[k] : k.startsWith('isle:') ? CARD[k.slice(5)] : k.startsWith('seed:') ? T.packet(k.slice(5)) : k === 'wood' || k === 'stone' || k === 'shell' ? T.pickup[k]   : k === 'apple' ? T.appleS : FISH[k] || MEALS[k] ? foodPic(k) : CROPS[k] ? bag(k) : (FURN[k] || YARD[k]).s; u = pics[k] = [s.c.toDataURL(), s.c.width, s.c.height]; } const z = Math.min(h / u[2], h * 1.25 / u[1]), q = z > 1 ? Math.max(1, Math.floor(z * 2) / 2) : z; return `<img alt="" src="${u[0]}" style="width:${u[1] * q}px;height:${u[2] * q}px">`; };
export const coin = n => `<b class="coin">${n}</b>`;
export const nameOf = k => (CROPS[k] || EXTRA[k] || {}).n || (FURN[k] || YARD[k] || {}).name || k;
let clicks = {}, closing = null;
/** open a panel. on: what each data-do button runs */
export function sheet(title, html, on = {}, done) { clicks = on; closing = done || null; $('st').textContent = title; $('sb').innerHTML = html; $('sheet').hidden = false; $('shade').hidden = false; $('sb').scrollTop = 0; }
export const reclick = on => { clicks = on; };
export const refresh = html => { const y = $('sb').scrollTop; $('sb').innerHTML = html; $('sb').scrollTop = y; };
export const shut = () => { if ($('sheet').hidden) return; $('sheet').hidden = true; $('shade').hidden = true; const f = closing; closing = null; f && f(); };
export const isOpen = () => !$('sheet').hidden;
$('sx').onclick = shut; $('shade').onclick = () => { if (!$('sheet').classList.contains('must')) shut(); };
$('sheet').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) { const [k, ...a] = b.dataset.do.split(','); clicks[k] && clicks[k](...a); } });
$('sheet').addEventListener('input', e => { const f = clicks['in:' + e.target.id]; f && f(e.target.value); });
let tt; export const toast = (s, ms = 2600) => { const t = $('toast'); t.innerHTML = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); };
