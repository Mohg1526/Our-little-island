// Type something and it shows up over your head. Whoever stands near you can read it.
import { $ } from './ui.js';
export function chat(c) { let text = '', until = 0, typing = false, last = 0; const bar = $('chat'), inp = $('say'), els = {}, FAR = 170;
  const near = () => Object.values(c.others()).filter(q => q.m === c.map() && Math.hypot(q.x - c.p.x, q.y - c.p.y) < FAR);
  const open = () => { bar.hidden = false; inp.value = ''; inp.focus(); }, close = () => { bar.hidden = true; inp.blur(); typing = false; };
  const send = () => { const t = inp.value.replace(/\s+/g, ' ').trim().slice(0, 120); close(); if (!t) return; text = t; until = Date.now() + 5000 + t.length * 90; c.snd.play('tap'); if (!near().length) c.far(t); };
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); send(); } if (e.key === 'Escape') close(); }); inp.addEventListener('keyup', e => e.stopPropagation()); inp.addEventListener('input', () => { typing = !!inp.value.trim(); last = Date.now(); }); $('sayit').onclick = send; $('sayall').onclick = () => { close(); c.all(); }; $('saynot').onclick = close; bar.addEventListener('pointerdown', e => e.stopPropagation());
  /** what the other phone should show over your head: words, or dots while you type */
  const out = () => { if (Date.now() < until) return text; return typing && Date.now() - last < 6000 ? '…' : ''; };
  const show = (k, t, x, y) => { let e = els[k]; if (!t) { if (e) { e.remove(); delete els[k]; } return; } if (!e) { e = els[k] = document.createElement('span'); e.className = 'bub'; $('tags').append(e); } if (e.dataset.t !== t) { e.dataset.t = t; e.textContent = t === '…' ? '' : t; e.classList.toggle('dots', t === '…'); if (t === '…') e.innerHTML = '<i></i><i></i><i></i>'; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; if (k !== 'me' && t !== '…') c.snd.play('page'); } const W = $('m').clientWidth, w = e.offsetWidth, l = Math.max(10, Math.min(W - w - 10, x - w / 2)); e.style.left = l + 'px'; e.style.top = Math.max(118, y) + 'px'; e.style.setProperty('--tail', Math.max(14, Math.min(w - 14, x - l)) + 'px'); };
  function draw(pos) { const O = c.others(), seen = { me: 1 }; show('me', c.hidden() ? '' : out(), ...pos(c.p)); for (const k in O) { const q = O[k]; seen[k] = 1; const ok = q.c && q.m === c.map() && !c.hidden() && Math.hypot(q.x - c.p.x, q.y - c.p.y) < FAR; show(k, ok ? String(q.c).slice(0, 120) : '', ...pos(q)); } for (const k in els) if (!seen[k]) show(k, ''); }
  return { open, close, out, draw, isOpen: () => !bar.hidden };
}
