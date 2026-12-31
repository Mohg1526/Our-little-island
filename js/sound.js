import { SONGS } from './songs.js';
// Real recordings, all free to use (see CREDITS.txt). Nothing plays until the first tap, because phones don't allow it.
const NAMES = ['door', 'plant', 'water', 'pick', 'leaves', 'coin', 'build', 'place', 'purr', 'gift', 'tap', 'grass1', 'grass2', 'wood1', 'wood2', 'splash', 'cook', 'page', 'bite'], LOOPS = ['day', 'night', 'fire', 'rain'], VOL = { tap: .35, pick: .6, grass1: .16, grass2: .16, wood1: .2, wood2: .2, coin: .7, door: .6 };
let muted = false, ac, out, buf = {}, loops = {}; try { muted = localStorage.getItem('our-little-island-mute') === '1'; } catch { }
const load = async n => { try { const r = await fetch(`snd/${n}.mp3`); if (r.ok) buf[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch { } };
export const on = () => !muted;
export const toggle = () => { muted = !muted; try { localStorage.setItem('our-little-island-mute', muted ? '1' : '0'); } catch { } if (out) out.gain.value = muted ? 0 : 1; };
export function start() { if (ac) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { } ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ac.destination); tune(); NAMES.forEach(load); LOOPS.forEach(async n => { await load(n); if (!buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = 0; s.connect(g).connect(out); s.start(); loops[n] = g; }); }
addEventListener('pointerup', () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); });
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => { }) : ac.resume().catch(() => { }); });
export function play(n, rate = 1) { if (!ac || muted || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = (.94 + Math.random() * .12) * rate; g.gain.value = VOL[n] || .8; s.connect(g).connect(out); s.start(); }
/** a soft bell at any pitch, for playing the crystals */
export function bell(f, vol = .5) { if (!ac || muted) return; const t = ac.currentTime; for (const [m, v, d] of [[1, 1, 1.6], [2.76, .35, .7], [5.4, .12, .3]]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v * .32, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); } }
let foot = 0; export const step = m => play((m === 'out' ? 'grass' : 'wood') + (1 + (foot ^= 1)));
/** how loud each background sound should be right now, 0 to 1 */
export const mood = v => { if (!ac) return; for (const n in loops) loops[n].gain.setTargetAtTime((v[n] || 0) * .5, ac.currentTime, .6); };

// ---- music. Songs are played as game sound and never through an audio tag: with a tag, iPhones show a music player for the game on the lock screen.
let quiet = false, src = null, turn = 0, began = 0, knob, place = '', spin = false, wait, now = null, tell = () => { }; try { quiet = localStorage.getItem('our-little-island-music') === '0'; } catch { }
/* the last songs heard, kept between visits, so the same one doesn't come back for a long time */
let heard = []; try { heard = JSON.parse(localStorage.getItem('our-little-island-heard')) || []; } catch { }
const level = v => { if (knob) knob.gain.setTargetAtTime(v, ac.currentTime, .5); };
const pick = () => { const fit = SONGS.filter(s => place === 'record' || s.at.includes(place)), fresh = fit.filter(s => !heard.slice(-Math.min(60, Math.floor(fit.length * .8))).includes(s.f)), a = fresh.length ? fresh : fit; return a[Math.random() * a.length | 0]; };
const halt = () => { turn++; if (src) { const o = src; src = null; o.onended = null; try { o.stop(); } catch { } o.disconnect(); } };
async function next() { clearTimeout(wait); if (!knob || quiet || !place) return; halt(); const mine = turn; now = pick(); heard.push(now.f); heard = heard.slice(-80); try { localStorage.setItem('our-little-island-heard', JSON.stringify(heard)); } catch { } tell();
  try { const r = await fetch(`snd/${now.f}.mp3`); if (!r.ok) throw 0; const b = await ac.decodeAudioData(await r.arrayBuffer()); if (mine !== turn || quiet) return; src = ac.createBufferSource(); src.buffer = b; src.connect(knob); src.onended = () => { if (mine !== turn) return; halt(); level(0); wait = setTimeout(next, place === 'record' ? 1500 : 6000 + Math.random() * 9000); }; src.start(); began = ac.currentTime; level(place === 'record' ? .62 : .44); } catch { if (mine === turn) { clearTimeout(wait); wait = setTimeout(next, 4000); } } }
function tune() { knob = ac.createGain(); knob.gain.value = 0; knob.connect(out); }
/** what is playing, and skipping it */
export const song2 = () => now && !quiet ? now : null; export const skip = () => { level(0); clearTimeout(wait); wait = setTimeout(next, 500); }; export const onSong = f => { tell = f; }; export const count = () => SONGS.length;
/** where you are decides the song: day, night or home. The record player wins inside the house. */
export function scene(where) { const w = spin && where === 'home' ? 'record' : where; if (w === place || !knob) return; const keep = now && w !== 'record' && place !== 'record' && now.at.includes(w); place = w; if (keep && src) return; level(0); clearTimeout(wait); wait = setTimeout(next, 1600); }
export const song = v => { spin = !!v; scene('home'); };
export const musicOn = () => !quiet;
export const toggleMusic = () => { quiet = !quiet; try { localStorage.setItem('our-little-island-music', quiet ? '0' : '1'); } catch { } if (!knob) return; if (quiet) { level(0); clearTimeout(wait); setTimeout(() => quiet && halt(), 1200); } else next(); };
export const playing = () => knob && { src: now ? now.f + '.mp3' : '', paused: !src || ac.state !== 'running', t: src ? ac.currentTime - began : 0, vol: knob.gain.value };
