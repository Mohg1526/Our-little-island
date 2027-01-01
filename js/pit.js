// Reasons to go back into the cave: the Bottomless Pit, a twist every day, bounties, and making weapons stronger.
import { hash, art, cel, fill, line, ell, rr, P } from './draw.js';
import { ARMS, armPic } from './arms.js';
import { BEASTS } from './beasts.js';
import { esc, nameOf, pic, refresh, sheet, shut, toast, coin } from './ui.js';
/** pit floors are maps too: cave101 is the first one */
export const PIT = 100, inPit = n => n > PIT, floorOf = n => n - PIT, strength = n => n > PIT ? 2 + (n - PIT) * 1.5 : n, LAST = 99;
const BOSSES = Object.keys(BEASTS).filter(k => BEASTS[k].boss);
export const bossOn = n => inPit(n) ? (floorOf(n) % 10 ? null : BOSSES[(floorOf(n) / 10 - 1) % BOSSES.length]) : BOSSES.find(k => BEASTS[k].boss === n);
// ---- what is different today
export const TWISTS = [
  ['gold', 'Golden day', 'Many more golden monsters. They drop star ore more often!', { gold: 3.2 }],
  ['crowd', 'Crowded day', 'Half again as many monsters, and twice as many things to pick up.', { many: 1.5, loot: 2 }],
  ['tough', 'Giant day', 'They are bigger and tougher, and they carry more.', { hp: 1.5, size: 1.22, loot: 2 }],
  ['swift', 'Restless day', 'Everybody down there is quick today. Bounties pay one more ore.', { speed: 1.3, ore: 1 }],
  ['magic', 'Magic day', 'Your magic fills up three times as fast.', { mana: 3 }],
  ['glass', 'Glass day', 'Everybody hits harder. You do too!', { dmg: 1.5, hurt: 1.35, loot: 1.5 }]];
export const twist = day => TWISTS[Math.floor(hash(day % 99991, 811) * TWISTS.length)];
// ---- powers you pick in the pit. Only for that one trip
export const POWERS = {
  dmg: ['Strong arms', '+20% damage', '#f07474'], life: ['Big heart', '+20 health, and heals you', '#ee6a8c'], steal: ['Thirsty blade', 'Every hit heals you a little', '#c85c8c'], crit: ['Lucky eye', 'Big hits twice as often', '#ffd45c'], quick: ['Light feet', 'Walk faster and roll sooner', '#8cd8c8'], mana: ['Deep well', 'Magic fills up twice as fast', '#7cb4f8'], burn: ['Hot hands', 'Hits set monsters on fire', '#ff9c4c'], chill: ['Cold touch', 'Hits freeze them more often', '#9ce0ff'], shell: ['Stone skin', 'Take 15% less damage', '#b8b0c4'], boom: ['Going out with a bang', 'Monsters burst when they fall', '#f4b45c'], feast: ['Full belly', 'Heals half your health now', '#a8dc6c'], lucky: ['Golden nose', 'More golden monsters', '#ffe07c'] };
const HEART = 'M0 -3C-10 -9 -9 -18 -3.4 -17.400C-1.4 -17 0 -14.8 0 -14.8C0 -14.8 1.4 -17 3.4 -17.4C9 -18 10 -9 0 -3Z', BONE = ['#7c6c6c', '#b0a090', '#dccfb4', '#f4ead0', '#fffaf0'];
/** a little picture for every power */
const ICON = {
  dmg: g => { cel(g, P('M-9 -4C-9 -10 -5 -11 -4 -14L-5 -19L1 -20L3 -14C9 -14 10 -8 8 -4C4 -1 -5 -1 -9 -4Z'), '#f0b890', 1.3, 4); line(g, 'M-3 -12Q2 -14 4 -9', '#c07c64', 1); },
  life: g => { cel(g, P(HEART), '#ee6a8c', 1.3, 4); line(g, 'M0 -13L0 -7M-3 -10L3 -10', '#ffffff', 2); },
  steal: g => { cel(g, P('M0 -21C6 -13 8 -10 7 -6C5.600 -1 -5.6 -1 -7 -6C-8 -10 -6 -13 0 -21Z'), '#d83c5c', 1.3, 4); fill(g, ell(-2.6, -8, 1.5, 2.6), '#ffc0cc'); },
  crit: g => { for (const a of [0, 1.571, 3.142, 4.712]) { g.save(); g.translate(0, -11); g.rotate(a); cel(g, ell(0, -5, 4.2, 4.6), '#7cc46c', 1, 2.6); g.restore(); } line(g, 'M1 -9Q4 -4 3 0', '#4c8a4c', 1.8); },
  quick: g => { cel(g, P('M-9 -2L-8 -12L-2 -12L0 -7L8 -5C10 -4 10 -1 8 -1L-9 -1Z'), '#5cb8b0', 1.3, 4); cel(g, P('M-8 -12C-13 -14 -13 -19 -12 -20C-9 -16 -5 -17 -3 -13Z'), '#ffffff', 1, 2); },
  mana: g => { cel(g, P('M-7 -2C-10 -8 -6 -11 -2.6 -13L-2.6 -18L2.6 -18L2.6 -13C6 -11 10 -8 7 -2Q0 1 -7 -2Z'), '#5c9cf0', 1.3, 4); cel(g, rr(-3.4, -20.600, 6.8, 3, 1), '#a8714c', .7); fill(g, ell(-3, -6, 1.2, 2), '#ffffff'); },
  burn: g => { fill(g, P('M0 -1C-9 -1 -9 -10 -4 -14C-4 -11 -2 -11 -1 -12C-2 -17 1 -20 3 -21C2 -16 9 -13 8 -7C7.6 -3 4 -1 0 -1Z'), '#e8482c'); fill(g, P('M0 -1.600C-5 -1.600 -5.600 -7 -2 -9.600C-1 -8 1 -9 1 -13C4 -11 6 -8 5 -5C4 -2.600 2 -1.6 0 -1.6Z'), '#ffb43c'); fill(g, ell(0, -4, 2.2, 2.6), '#fff4b0'); },
  chill: g => { for (let i = 0; i < 6; i++) { g.save(); g.translate(0, -11); g.rotate(i * 1.047); line(g, 'M0 0L0 -9M0 -5.600L-2.6 -8M0 -5.6L2.6 -8', '#4c9ce8', 2.6); line(g, 'M0 0L0 -9M0 -5.6L-2.6 -8M0 -5.6L2.6 -8', '#dcf6ff', 1.2); g.restore(); } },
  shell: g => { cel(g, P('M-8.600 -19L0 -21L8.6 -19C9.6 -10 6 -3 0 0C-6 -3 -9.6 -10 -8.6 -19Z'), '#9c94b0', 1.5, 4); line(g, 'M0 -18L0 -4M-6 -13L6 -13', '#dcd8ec', 1.4); },
  boom: g => { const p = []; for (let j = 0; j < 16; j++) { const a = j * .3927, r = j % 2 ? 5 : 11; p.push(`${Math.cos(a) * r} ${-11 + Math.sin(a) * r}`); } cel(g, P('M' + p.join('L') + 'Z'), '#ff8c3c', 1.2, 3); fill(g, ell(0, -11, 4.6), '#ffe88c'); fill(g, ell(0, -11, 2.2), '#ffffff'); },
  feast: g => { cel(g, ell(3, -13, 7, 6.4, -.6), '#c87c44', 1.4, 4); cel(g, P('M-3 -9L-8 -3C-10 -3.6 -11 -1.4 -9 -.6C-8.6 1.4 -6.4 .6 -6.4 -1.6L-1 -7Z'), BONE, 1, 2); fill(g, ell(4.6, -15.6, 2, 1.2, -.6), '#f0b87c'); },
  lucky: g => { const p = []; for (let j = 0; j < 10; j++) { const a = -1.571 + j * .628, r = j % 2 ? 4.4 : 10.4; p.push(`${Math.cos(a) * r} ${-10.4 + Math.sin(a) * r}`); } cel(g, P('M' + p.join('L') + 'Z'), '#ffcf4c', 1.4, 4); fill(g, ell(-2.4, -13, 1.5, 1), '#ffffff'); } };
const made = {}, icon = k => { const s = made[k] || (made[k] = art(30, 26, 4, ICON[k], { q: 4 })); return `<img alt="" src="${s.u || (s.u = s.c.toDataURL())}" style="height:46px">`; };
/** without picking: about as strong as somebody who picks, floor by floor. n: how many floors are done */
export const GROW_EASY = n => ({ dmg: Math.min(1.5, n * .065), life: Math.min(100, n * 5), safe: Math.min(.45, n * .025), mana: Math.min(2, n * .08), heal: .35 });
/** three to choose from, different on every floor of every trip */
export const offer = (seed, floor, have) => { const K = Object.keys(POWERS).filter(k => (have[k] || 0) < 4); return K.map((k, i) => [hash(seed + floor * 37, i + 5), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]); };
// ---- making a weapon stronger, at the smith
export const MAXUP = 10, PARTS = ['mooze', 'mbone', 'mfang', 'msilk', 'mecto', 'membr'];
export const upCost = (k, n) => { const i = Object.keys(ARMS).indexOf(k), a = PARTS[i % PARTS.length], b = PARTS[(i * 5 + 2) % PARTS.length], p = { [a]: 3 + n * 2 }; if (b !== a) p[b] = 2 + Math.floor(n * 1.5); return { parts: n ? { ...p, ore: n < 3 ? n : n * 2 - 2 } : p, coins: 30 + n * 45 }; };
// ---- bounties: three a day, the same for both of you, but everybody does their own
const KINDS = Object.keys(BEASTS).filter(k => !BEASTS[k].boss);
export const bounties = (day, depth) => { const r = i => hash(day % 99991, 830 + i), L = KINDS.filter(k => BEASTS[k].lv <= depth), k = L[Math.floor(r(1) * L.length)] || 'bat', o = [['k:' + k, 8 + Math.floor(r(2) * 3) * 2, `Defeat ${0}`]]; o[0][2] = n => `Defeat ${n} of these: ${BEASTS[k].n.toLowerCase()}`; const two = [['gold', 2, n => `Defeat ${n} golden monsters`], ['lvl', 3, n => `Clear ${n} cave levels`], ['all', 30, n => `Defeat ${n} monsters`]], three = [['pit', 5 + Math.floor(r(4) * 3) * (depth > 12 ? 2 : 1), n => `Reach floor ${n} of the Bottomless Pit`], ...(depth > 10 ? [['boss', 1, () => 'Defeat a boss']] : [])]; o.push(two[Math.floor(r(3) * two.length)], three[Math.floor(r(5) * three.length)]); return o.map(([id, n, t], i) => ({ i, id, n, t: t(n), ore: [1, 1, 2][i], pay: [10, 10, 20][i] })); };
export const week = day => { const d = new Date(Math.floor(day / 10000), Math.floor(day / 100) % 100 - 1, day % 100); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
/** ore for reaching a floor, once a week each */
export const MILES = { 5: 2, 10: 4, 15: 5, 20: 7, 25: 8, 30: 10, 40: 14, 50: 20 };
const btn = (t, d, ok = true, c = '') => `<button class="btn ${c}" data-do="${d}" ${ok ? '' : 'disabled'}>${t}</button>`, im = k => { const s = armPic(k); return `<img alt="" src="${s.u || (s.u = s.c.toDataURL())}" style="height:44px;max-width:54px;object-fit:contain">`; }, row = (i, n, s, b) => `<div class="row"><span>${i}</span><div><b>${n}</b><small>${s}</small></div>${b}</div>`;
const needs = (s, p) => Object.entries(p).map(([k, n]) => `<span style="white-space:nowrap;${(s.crops[k] || 0) >= n ? '' : 'opacity:.55'}">${pic(k, 18)} ${s.crops[k] || 0}/${n}</span>`).join(' &nbsp;');
/** the tabs the smith has for all this. Each gives back what to show */
export function pages(c) { const S = c.S, G = () => S().arms?.[c.me.id] || { w: { stick: 1 } };
  const up = () => { const s = S(), g = G(); return `<p class="note">“Bring me bits of monsters and a little star ore. I’ll make it bite.” Each step adds 10% damage.</p>` + Object.keys(ARMS).filter(k => g.w[k]).sort((a, b) => (b === g.on) - (a === g.on) || ARMS[b].dmg - ARMS[a].dmg).map(k => { const n = g.up?.[k] || 0, q = upCost(k, n), ok = s.coins >= q.coins && Object.entries(q.parts).every(([p, m]) => (s.crops[p] || 0) >= m); return row(im(k), `${ARMS[k].n}${n ? ` +${n}` : ''}`, `${Math.round(ARMS[k].dmg * (1 + n * .1))} damage${n < MAXUP ? ` → ${Math.round(ARMS[k].dmg * (1.1 + n * .1))}<br>${needs(s, q.parts)}` : '. As strong as it gets!'}`, n < MAXUP ? btn(coin(q.coins), 'up,' + k, ok) : ''); }).join(''); };
  const rare = () => { const s = S(), g = G(); return `<p class="note">“I only make these for people who keep coming back.”</p><p style="text-align:right;margin:0 4px">${pic('ore', 24)} ${s.crops.ore || 0}</p>` + Object.values(ARMS).filter(q => q.ore).map(q => row(im(q.k), q.n, `${q.dmg} damage${q.shots ? ` × ${q.shots}` : ''}. ${q.say}`, g.w[q.k] ? '<small>Yours</small>' : btn(`${pic('ore', 20)} ${q.ore}`, 'rare,' + q.k, (s.crops.ore || 0) >= q.ore))).join('') + '<p class="note">Star ore comes from golden monsters, bosses, bounties and the Bottomless Pit.</p>'; };
  const jobs = () => { const g = G(), d = c.today(), T = g.slay?.day === d ? g.slay : { n: {}, got: {} }, t = twist(d); return `<p class="note"><b>${t[1]}</b><br>${t[2]}</p>` + bounties(d, c.depth()).map(b => { const n = Math.min(b.n, b.id === 'pit' ? T.n.pit || 0 : T.n[b.id] || 0), done = n >= b.n; return row(`<b>${n}/${b.n}</b>`, b.t, `${coin(b.pay)} &nbsp;${pic('ore', 18)} ${b.ore + (t[3].ore || 0)}`, T.got[b.i] ? '<small>Done!</small>' : btn('Collect', 'job,' + b.i, done)); }).join('') + '<p class="note">New ones every day.</p>'; };
  const on = { up: (k, again) => { const n = G().up?.[k] || 0, q = upCost(k, n); if (!c.Do.upArm(k, n, q.parts, q.coins)) return; c.snd.play('build', 1.3); setTimeout(() => c.snd.play('gift'), 240); toast(`${ARMS[k].n} +${n + 1}!`); again(); }, rare: (k, again) => { if (!c.Do.rareArm(k, ARMS[k].ore)) return; c.snd.play('build'); setTimeout(() => c.snd.play('gift'), 240); toast(`${ARMS[k].n}! It’s in your hand.`, 4200); again(); }, job: (i, again) => { const b = bounties(c.today(), c.depth())[i], o = b.ore + (twist(c.today())[3].ore || 0); if (!c.Do.bounty(c.today(), b, o)) return; c.snd.play('gift'); toast(`+${coin(b.pay)} &nbsp;${pic('ore', 24)} × ${o}`); again(); } };
  return { up, rare, jobs, on }; }
/** at the edge of the pit: how deep did everybody get? */
export function pitSheet(c) { const s = c.S(), A = s.arms || {}, w = week(c.today()), best = Object.entries(A).filter(([, g]) => g.pit).map(([id, g]) => [id === c.me.id ? 'You' : esc(s.xp?.[id]?.n || 'Friend'), g.pit, g.pw?.w === w ? g.pw.n : 0]).sort((a, b) => b[1] - a[1]), mine = A[c.me.id]?.pw?.w === w ? A[c.me.id].pw.n : 0; sheet('The Bottomless Pit', `<p class="note">Beat all the monsters on a floor and the way down opens. Every trip is different. How deep can you go?</p>${best.map(([n, b, t]) => row(`<b>${b}</b>`, n, `Deepest floor ever. This week: ${t || 'not yet'}`, '')).join('')}<h3>This week’s ore</h3><div class="sw t" style="pointer-events:none">${Object.entries(MILES).map(([f, n]) => `<button class="${mine >= +f ? 'on' : ''}">Floor ${f}: ${n}</button>`).join('')}</div>${btn('Jump in', 'go,1', true, 'wide')}<p class="note">You get a little stronger on every floor, all by itself.</p>${btn('Jump in and pick powers', 'go,0', true, 'wide soft')}<p class="note">You choose one of three powers after every floor. The prizes are the same both ways.</p>`, { go: e => { shut(); c.jump(+e); } }); }
/** pick one of three */
export function pick(L, have, done) { sheet('Pick a power', L.map(k => row(icon(k), POWERS[k][0] + (have[k] ? ` ${have[k] + 1}` : ''), POWERS[k][1], btn('Take it', 'take,' + k))).join(''), { take: k => { shut(); done(k); } }); }
