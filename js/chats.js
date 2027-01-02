// Neighbors who want to talk: real little conversations with answers you pick, moods, things they remember, and time spent together.
import { VILLAGERS, critter } from './critters.js';
import { STORY, SMALL, SAD, ASK, AGAIN, GUEST, HANG } from './talks.js';
import { myBond, me } from './store.js';
import { hash } from './draw.js';
import { outing } from './outing.js';
import { esc, sheet, shut, toast } from './ui.js';
const num = k => [...String(k)].reduce((a, q) => a * 31 + q.charCodeAt(0) | 0, 7) >>> 0, btn = (t, d, c = '') => `<button class="btn ${c}" data-do="${d}">${t}</button>`, some = L => L[Math.random() * L.length | 0];
const urls = {}, faceOf = (k, f) => urls[k + f] || (urls[k + f] = critter(k, 0, 'stand', 0, f).c.toDataURL()), days = (a, b) => { const d = q => Date.UTC(Math.floor(q / 1e4), Math.floor(q / 100) % 100 - 1, q % 100); return Math.round((d(b) - d(a)) / 864e5); };
const SEASON = { nap: 'nap' }, GOOD = ['in a great mood', 'calm and happy', 'a little dreamy', 'full of ideas', 'proud of something', 'in the mood for a chat', 'cozy', 'curious about everything'];
export function chats(c, h) { // h: folk, st, nm, rankOf, hearts, up, talk, speak, orderOf, out, cafe, houses, go, walkTo, busy
  const day = () => c.day(), kind = k => VILLAGERS[k][7], roll = (k, n) => hash(day() % 99991, num(k) % 9949 + n), mineR = (k, n) => hash(day() % 99991, (num(k) + num(me.id)) % 9949 + n), bond = k => myBond(h.folk()[k]), rank = k => h.rankOf(bond(k).f || 0), sad = k => !!h.folk()[k] && roll(k, 401) < .11, comforted = k => bond(k).ok === day();
  /** how somebody feels today */
  const feeling = k => sad(k) ? comforted(k) ? 'better, thanks to you' : 'not so good today' : GOOD[Math.floor(roll(k, 402) * GOOD.length)];
  const fill = t => t.replace(/\{(\w+)\}/g, (_, q) => q === 'me' ? me.look?.name || 'friend' : SEASON[told?.[q]] || told?.[q] || ''); let told = null;
  const guests = {};
  /** what they would like to talk about now, or nothing. One real talk a day with everybody */
  function next(k) { if (!VILLAGERS[k] || h.orderOf(k)) return null; const f = h.folk()[k]; if (!f) { if (guests[k] === day() || Math.random() > .5) return null; guests[k] = day(); return { id: 'guest', t: GUEST[Math.floor(mineR(k, 5) * GUEST.length)] }; }
    const b = bond(k); if (b.ct === day()) return null; if (sad(k)) return { id: 'sad', t: SAD[kind(k)] }; const r = rank(k), st = b.st || 0, a = b.mem || {}, z = mineR(k, 11);
    if (r > st && STORY[k]?.[st] && (!b.sd || days(b.sd, day()) >= 2)) return { id: 'story', t: STORY[k][st] };
    const back = Object.keys(a).find(q => AGAIN[q] && !a[q][2] && days(a[q][1], day()) >= 3); if (back && z < .45) return { id: 'again', key: back, t: AGAIN[back] };
    const ask = ASK.filter(q => !a[q[0]]); if (r > 0 && ask.length && mineR(k, 12) < .32) { const q = ask[Math.floor(mineR(k, 13) * ask.length)]; return { id: 'ask', t: q.slice(1) }; }
    if (z > .84) return null; /* on some days they only say hello */ const L = SMALL[kind(k)]; return { id: 'small', t: L[((b.sm || 0) + num(k)) % L.length] }; }
  /** the talk itself. q: { id, t, key }, end: what happens after */
  function run(k, q, end) { let mine = '', pts = 0, mem = null, node = q.t, face = q.id === 'sad' ? 'blink' : ''; told = Object.fromEntries(Object.entries(bond(k).mem || {}).map(([a, b]) => [a, b[0]]));
    const head = txt => `<div class="exh" data-me="${esc(mine)}"><img alt="" src="${faceOf(k, face)}" style="height:112px;image-rendering:pixelated"><div><b>${esc(h.nm(k))}</b><small>${h.folk()[k] ? 'Feels ' + feeling(k) : 'Just visiting'}</small></div></div><p class="note" style="font-size:18px;line-height:1.35">“${esc(fill(txt)).replaceAll('&#39;', '’')}”</p>`;
    const show = () => sheet(esc(h.nm(k)), head(node[0]) + `<div class="reps">${node.slice(1).map((a, i) => `<button class="rep" data-do="a,${i}">${esc(a[0])}</button>`).join('')}</div>`, { a: i => { const [said, p, re, m] = node[+i + 1]; mine = said; pts += p; if (m) mem = m.split('='); face = p > 1 ? 'happy' : p < 1 ? 'blink' : 'open'; c.snd.play(p > 1 ? 'gift' : 'page'); if (p > 1) h.hearts(k); if (Array.isArray(re)) { node = re; return show(); } last(re); } });
    const last = txt => { if (end) end(pts); else if (h.folk()[k]) { const a = c.Do.vChat(k, day(), q.id, Math.max(0, Math.min(4, Math.round(pts / 1.5))), mem, q.key); if (a) h.up(k, a); } sheet(esc(h.nm(k)), head(txt) + btn(end ? 'That was fun!' : 'See you soon!', 'ok', 'wide') + (end ? '' : btn('Stay a bit', 'stay', 'wide soft')), { ok: () => shut(), stay: () => h.talk(k, null, 1) }); }; show(); }
  // ---- spending time together
  const O = outing(c, { ...h, talk: (k, q, end) => run(k, q, end), over: (k, n) => finish(k, n) });
  let come = null, wait = 14, away = null; const busyK = () => O.now()?.k || away?.k, able = k => h.folk()[k] && VILLAGERS[k] && rank(k) > 1 && bond(k).hg !== day() && !h.orderOf(k), idea = k => O.idea(k, mineR(k, 77));
  /** off you go. id: the plan, see outing.js */
  const begin = (k, id = idea(k)) => { if (busyK()) return toast('One after the other! Finish what you’re doing first.', 2600); shut(); come = null; if (id === 'dive') { away = { k }; c.snd.play('gift'); return c.dive(k); } if (!O.start(k, id)) return toast(`${esc(h.nm(k))} is busy right now`); toast(`${O.title(id)} with ${esc(h.nm(k))}!`, 2600); };
  const askNow = k => { const id = idea(k); sheet(esc(h.nm(k)), `<div class="exh"><img alt="" src="${faceOf(k, 'open')}" style="height:112px;image-rendering:pixelated"><div><b>${esc(h.nm(k))}</b><small>${O.title(id)}?</small></div></div><p class="note" style="font-size:18px;line-height:1.35">${O.ask(k, id)}</p>${btn('Yes, let’s go!', 'yes', 'wide')}${btn('Not right now', 'no', 'wide soft')}`, { yes: () => begin(k, id), no: () => { const was = come?.k === k; come = null; shut(); if (was) c.Do.vHang(k, day(), 0); toast(`${esc(h.nm(k))}: “${some(HANG.no)}”`, 3000); } }); };
  /** it was nice, and everybody goes home */
  const finish = (k, n) => { const a = c.Do.vHang(k, day(), n); c.snd.play('gift'); h.hearts(k); toast(`${esc(h.nm(k))}: “${esc(fill(some(HANG.end)))}”`, 5200); h.home(k); if (a) h.up(k, a); };
  /** back from the dungeon. n: how many floors you did together */
  const back = (k, n, at) => { away = null; const s = h.st[k]; if (s && at) Object.assign(s, { x: at[0], y: at[1], sit: 0, hide: 0, way: null }); setTimeout(() => finish(k, 1 + n), 700); };
  /** one step for somebody who is out with you or wants to ask. True while they are with you */
  function tick(k, s, dt) { if (away?.k === k) { s.hide = 1; return true; } if (O.now()?.k === k) { O.tick(s, dt); return true; }
    if (come && come.k === k) { const p = c.p; come.t += dt; s.hide = 0; s.sit = 0; s.sl = 'come'; s.there = 0; if (come.t > (come.ask ? 100 : 50) || (come.ask ? !h.folk()[k] || h.orderOf(k) : !able(k))) { come = null; return false; } const d = Math.hypot(s.x - p.x, s.y - p.y); if (d > 38) { if (d < 80) h.go(s, p.x + (s.x < p.x ? -28 : 28), p.y + 3, 74, dt); else h.walkTo(s, [Math.round(p.x / 30) * 30, Math.round(p.y / 30) * 30 + 10], 74, dt); } else { s.d = p.x > s.x ? 2 : 3; if (!come.here) { come.here = 1; c.snd.play('coin', 1.3); h.hearts(k); toast(come.ask ? `${esc(h.nm(k))} has an idea!` : `${esc(h.nm(k))} wants to ask you something`, 3200); } } return true; } return false; }
  /** now and then a good friend looks for you */
  function think(dt) { if (O.now() && !h.folk()[O.now().k]) O.quit(); if (busyK() || come || c.quiet() || h.busy() || (wait -= dt) > 0) return; wait = 9; const t = c.hour(); if (t < 8 || t > 21.5) return; const L = Object.keys(h.folk()).filter(k => able(k) && mineR(k, 31) < .34 && !h.taken?.(k) && h.st[k] && !h.st[k].hide && h.out(k) && Math.hypot(h.st[k].x - c.p.x, h.st[k].y - c.p.y) < 420); if (L.length) come = { k: some(L), t: 0, here: 0 }; }
  /** you walked out of the village */
  const left = () => { come = null; const q = O.now(); if (!q) return; O.quit(); toast(`${esc(h.nm(q.k))} waits for you in the village`, 3000); };
  const option = k => come?.ask && come.k === k ? ['Listen', () => { const q = come.ask; come = null; q.run(); }, come.ask.info] : O.now()?.k === k ? ['Talk', () => sheet(esc(h.nm(k)), `<div class="exh"><img alt="" src="${faceOf(k, 'happy')}" style="height:112px;image-rendering:pixelated"><div><b>${esc(h.nm(k))}</b><small>${O.title(O.now().id)}</small></div></div><p class="note">“${esc(fill(some(HANG.walk[kind(k)])))}”</p>${btn('Let’s go on', 'ok', 'wide')}${btn('I have to go now', 'end', 'wide soft')}`, { ok: () => shut(), end: () => { shut(); O.stop(); } }), `${h.nm(k)} is with you`] : come?.k === k && come.here ? ['Talk', () => askNow(k), `${h.nm(k)} wants to ask you something`] : null;
  /** a speech bubble, and a heart when they want something. bub: draws the heart */
  const draw = (L, g, t, bub) => { O.draw(L, g, t, c.arrow); const q = come, s = q && h.st[q.k]; if (s && (q.ask || q.here)) L.push([3000, () => bub(s.x + 14, s.y - 46 - (q.here ? Math.abs(Math.sin(t * 4)) * 3 : 0), q.ask)]); };
  return { next, run, feeling, tick, think, left, option, draw, able, begin, askNow, idea, title: k => O.title(idea(k)), goal: O.goal, options: O.options, caught: O.caught, out: O, back, hanging: () => O.now() || away, coming: () => come, /** the other phone was first */ drop: k => { if (come?.k === k) come = null; }, call: (k, ask) => { come = { k, t: 0, here: 0, ask }; } };
}
