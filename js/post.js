// Messages between the two of you. They arrive wherever you are, and wait for you if the game is closed.
import { $, esc, isOpen, refresh, sheet } from './ui.js';
export function post(c) { // c: S, Do, me, snd, on(), playing(), friend()
  const all = () => c.S().notes || [], fresh = () => all().filter(q => q.w !== c.me.id && !q.r), box = $('got'); let open = false, timer = 0, queue = [];
  const when = t => { const d = new Date(t), n = new Date(), same = d.toDateString() === n.toDateString(); return (same ? '' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ', ') + d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }); };
  const html = () => { const L = all().slice(-40); return `<div id="thread">${L.length ? L.map(q => `<div class="msg ${q.w === c.me.id ? 'mine' : ''}"><p>${esc(q.x)}</p><small>${q.w === c.me.id ? '' : esc(q.n) + ', '}${when(q.t)}${q.w === c.me.id && q.r ? ', read' : ''}</small></div>`).join('') : '<p class="note">No messages yet. Write the first one! It reaches the other phone wherever they are on the islands, and waits for them if they aren’t playing.</p>'}</div>${c.on() ? `<textarea id="mx" maxlength="240" placeholder="Write a message"></textarea><button class="btn wide" data-do="send">Send</button>` : '<p class="note">You need to play together first. Open your bag and tap Play together.</p>'}`; };
  const down = () => setTimeout(() => { const b = $('sb'); if (b) b.scrollTop = b.scrollHeight; }, 30), reading = () => { open = open && isOpen() && $('st').textContent === 'Messages'; return open; };
  function show() { hide(); queue = []; open = true; sheet('Messages', html(), { send: () => { const e = $('mx'), v = e.value.trim(); if (!v || !c.Do.note(v)) return; c.snd.play('page'); e.value = ''; refresh(html()); down(); } }, () => { open = false; }); if (fresh().length) c.Do.read(); down(); }
  const hide = () => { clearTimeout(timer); box.hidden = true; }, next = () => { const q = queue.shift(); if (!q) return hide(); $('gotn').textContent = q.n; $('gott').textContent = q.x; box.hidden = false; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; c.snd.play('gift'); clearTimeout(timer); timer = setTimeout(next, 6500 + q.x.length * 40); };
  box.onclick = e => { e.stopPropagation(); c.snd.play('tap'); show(); }; box.addEventListener('pointerdown', e => e.stopPropagation());
  let told = new Set(all().map(q => q.id));
  /** something on the island changed: is there a new message? */
  function check() { const b = $('talk'), n = fresh().length; b.classList.toggle('new', n > 0); b.dataset.n = n || ''; if (reading()) { if (n) { c.Do.read(); const keep = $('mx')?.value; refresh(html()); if (keep && $('mx')) $('mx').value = keep; down(); } for (const q of all()) told.add(q.id); return; } for (const q of all()) { if (told.has(q.id)) continue; told.add(q.id); if (q.w !== c.me.id && !q.r && Date.now() - q.t < 36e5 * 24 * 14) queue.push(q); } if (queue.length && box.hidden && c.playing()) next(); }
  /** the island was just loaded: what came in while you were gone is shown by the panel that says hello */
  const settle = () => { told = new Set(all().map(q => q.id)); queue = []; check(); };
  return { show, check, settle, fresh, poke: () => { if (queue.length && box.hidden && c.playing()) next(); } };
}
