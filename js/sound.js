// Real recordings, all free to use (see CREDITS.txt). Nothing plays until the first tap, because phones don't allow it.
const NAMES = ['door', 'plant', 'water', 'pick', 'leaves', 'coin', 'build', 'place', 'purr', 'gift', 'tap', 'grass1', 'grass2', 'wood1', 'wood2', 'splash', 'cook', 'page', 'bite'], LOOPS = ['day', 'night', 'fire', 'rain'], VOL = { tap: .35, pick: .6, grass1: .16, grass2: .16, wood1: .2, wood2: .2, coin: .7, door: .6 };
let muted = false, ac, out, buf = {}, loops = {}; try { muted = localStorage.getItem('our-little-island-mute') === '1'; } catch { }
const load = async n => { try { const r = await fetch(`snd/${n}.mp3`); if (r.ok) buf[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch { } };
export const on = () => !muted;
export const toggle = () => { muted = !muted; try { localStorage.setItem('our-little-island-mute', muted ? '1' : '0'); } catch { } if (out) out.gain.value = muted ? 0 : 1; };
export function start() { if (ac) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ac.destination); tune(); NAMES.forEach(load); LOOPS.forEach(async n => { await load(n); if (!buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = 0; s.connect(g).connect(out); s.start(); loops[n] = g; }); }
addEventListener('pointerup', () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); });
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => { }) : ac.resume().catch(() => { }); });
export function play(n) { if (!ac || muted || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = VOL[n] || .8; s.connect(g).connect(out); s.start(); }
let foot = 0; export const step = m => play((m === 'out' ? 'grass' : 'wood') + (1 + (foot ^= 1)));
/** how loud each background sound should be right now, 0 to 1 */
export const mood = v => { if (!ac) return; for (const n in loops) loops[n].gain.setTargetAtTime((v[n] || 0) * .5, ac.currentTime, .6); };

// ---- music. One player, sent through a volume knob because iPhones ignore an audio tag's own volume.
const SONGS = { day: ['m_day1', 'm_day2', 'm_day3'], night: ['m_night1', 'm_night2'], home: ['m_home1', 'm_home2'], record: ['m_record'] };
let quiet = false, el, knob, place = '', turn = {}, spin = false, wait; try { quiet = localStorage.getItem('our-little-island-music') === '0'; } catch { }
const level = v => { if (knob) knob.gain.setTargetAtTime(v, ac.currentTime, .5); };
function next() { clearTimeout(wait); if (!el || quiet || !place) return; const a = SONGS[place], i = turn[place] = ((turn[place] ?? Math.floor(Math.random() * a.length) - 1) + 1) % a.length; el.src = `snd/${a[i]}.mp3`; el.play().then(() => level(place === 'record' ? .62 : .42)).catch(() => { }); }
function tune() { el = new Audio(); el.preload = 'auto'; knob = ac.createGain(); knob.gain.value = 0; ac.createMediaElementSource(el).connect(knob).connect(out); el.addEventListener('ended', () => { level(0); wait = setTimeout(next, place === 'record' ? 1500 : 9000); }); }
/** where you are decides the song: day, night or home. The record player wins inside the house. */
export function scene(where) { const w = spin && where === 'home' ? 'record' : where; if (w === place || !el) return; place = w; level(0); clearTimeout(wait); wait = setTimeout(next, 1600); }
export const song = v => { spin = !!v; scene('home'); };
export const musicOn = () => !quiet;
export const toggleMusic = () => { quiet = !quiet; try { localStorage.setItem('our-little-island-music', quiet ? '0' : '1'); } catch { } if (!el) return; if (quiet) { level(0); clearTimeout(wait); setTimeout(() => quiet && el.pause(), 1200); } else next(); };
document.addEventListener('visibilitychange', () => { if (!el || !el.src) return; if (document.hidden) el.pause(); else if (!quiet && !el.ended) el.play().catch(() => { }); });
export const playing = () => el && { src: el.src.split('/').pop(), paused: el.paused, t: el.currentTime, vol: knob.gain.value };
