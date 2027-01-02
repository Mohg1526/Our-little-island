// Panels, buttons and little pictures in them.
import * as T from './things.js';
import { ITEM, CARD, WILD } from './wild.js';
import { FURN } from './home.js';
import { YARD } from './yard.js';
import { CROPS, EXTRA, FISH, MEALS } from './data.js';
import { foodPic } from './food.js';
import { dress, quiet, hurry } from './dialog.js';
export const $ = i => document.getElementById(i);
export const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pics = {};
const bag = c => T.crop(c);
/** the drawing of a thing */
export const picOf = k => k === 'coin' ? null : k.startsWith('y:') ? (FURN[k.slice(2)] || YARD[k.slice(2)]).s : k.startsWith('w:') ? WILD[k.slice(2)].s : ITEM[k] ? ITEM[k] : k.startsWith('isle:') ? CARD[k.slice(5)] : k.startsWith('seed:') ? T.packet(k.slice(5)) : k === 'wood' || k === 'stone' || k === 'shell' ? T.pickup[k]   : k === 'apple' ? T.appleS : FISH[k] || MEALS[k] ? foodPic(k) : CROPS[k] ? bag(k) : (FURN[k] || YARD[k]).s;
export const pic = (k, h = 44) => { let u = pics[k]; if (!u) { const s = picOf(k); u = pics[k] = [s.c.toDataURL(), s.c.width, s.c.height]; } const z = Math.min(h / u[2], h * 1.25 / u[1]), q = z > 1 ? Math.max(1, Math.floor(z * 2) / 2) : z; return `<img alt="" src="${u[0]}" style="width:${u[1] * q}px;height:${u[2] * q}px">`; };
export const coin = n => `<b class="coin">${n}</b>`;
/** two things to place have the same short name as something to eat. placeKey(k) means the one you place */ export const placeKey = k => k === 'jam' || k === 'fcandy' ? 'y:' + k : k;
export const nameOf = k => k.startsWith('y:') ? (YARD[k.slice(2)] || FURN[k.slice(2)]).name : (CROPS[k] || EXTRA[k] || {}).n || (FURN[k] || YARD[k] || {}).name || k;
let clicks = {}, closing = null;
/** open a panel. on: what each data-do button runs */
export function sheet(title, html, on = {}, done) { clicks = on; closing = done || null; $('st').textContent = title; $('sb').innerHTML = html; $('sheet').hidden = false; $('shade').hidden = false; $('sb').scrollTop = 0; dress($('sb'), $('sheet')); }
export const reclick = on => { clicks = on; };
export const refresh = html => { const y = $('sb').scrollTop; $('sb').innerHTML = html; dress($('sb'), $('sheet'), 1); $('sb').scrollTop = y; };
export const shut = () => { if ($('sheet').hidden) return; quiet(); $('sheet').hidden = true; $('shade').hidden = true; const f = closing; closing = null; f && f(); };
/* a tap while somebody talks shows the rest of it. The buttons only come after that */ $('sheet')?.addEventListener('click', e => { if (e.target.closest('#sx')) return; if (hurry()) { e.stopPropagation(); e.preventDefault(); } }, true);
export const isOpen = () => !$('sheet').hidden;
$('sx').onclick = shut; $('shade').onclick = () => { if (!$('sheet').classList.contains('must')) shut(); };
$('sheet').addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) { const [k, ...a] = b.dataset.do.split(','); clicks[k] && clicks[k](...a); } });
$('sheet').addEventListener('input', e => { const f = clicks['in:' + e.target.id]; f && f(e.target.value); });
/** how many seconds somebody's words stay, so that you can read them in peace */
export const stay = s => Math.min(10, Math.max(4.8, 3 + String(s).length * .075));
let tt; export const toast = (s, ms = 2600) => { const t = $('toast'); if (/“/.test(s)) ms = Math.max(ms, stay(s.replace(/<[^>]*>/g, '')) * 1000); t.innerHTML = s; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); };

// iPhones open a text magnifier when you hold a finger down, even where there is nothing to select. Games need holding, so it is turned off everywhere except where you type
const typing = e => e.closest?.('input,textarea,.code,.letter');
// Only the drawn parts of the game: stopping the touch anywhere else would also stop the tap
document.addEventListener('touchstart', e => { if (e.target.tagName === 'CANVAS' && (e.target.id === 'c' || e.target.id === 'gm') && e.cancelable) e.preventDefault(); }, { passive: false });
for (const k of ['selectstart', 'contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(k, e => { if (!typing(e.target.nodeType === 1 ? e.target : e.target.parentElement || document.body)) e.preventDefault(); });
