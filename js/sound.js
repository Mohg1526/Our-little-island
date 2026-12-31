// Real recordings, all free to use (see CREDITS.txt). Nothing plays until the first tap, because phones don't allow it.
const NAMES = ['door', 'plant', 'water', 'pick', 'leaves', 'coin', 'build', 'place', 'purr', 'gift', 'tap', 'grass1', 'grass2', 'wood1', 'wood2'], LOOPS = ['day', 'night', 'fire'], VOL = { tap: .35, pick: .6, grass1: .16, grass2: .16, wood1: .2, wood2: .2, coin: .7, door: .6 };
let muted = false, ac, out, buf = {}, loops = {}; try { muted = localStorage.getItem('our-little-island-mute') === '1'; } catch { }
const load = async n => { try { const r = await fetch(`snd/${n}.mp3`); if (r.ok) buf[n] = await ac.decodeAudioData(await r.arrayBuffer()); } catch { } };
export const on = () => !muted;
export const toggle = () => { muted = !muted; try { localStorage.setItem('our-little-island-mute', muted ? '1' : '0'); } catch { } if (out) out.gain.value = muted ? 0 : 1; };
export function start() { if (ac) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ac.destination); NAMES.forEach(load); LOOPS.forEach(async n => { await load(n); if (!buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = 0; s.connect(g).connect(out); s.start(); loops[n] = g; }); }
addEventListener('pointerup', () => { if (ac && ac.state !== 'running') ac.resume().catch(() => { }); });
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend().catch(() => { }) : ac.resume().catch(() => { }); });
export function play(n) { if (!ac || muted || !buf[n]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = VOL[n] || .8; s.connect(g).connect(out); s.start(); }
let foot = 0; export const step = m => play((m === 'out' ? 'grass' : 'wood') + (1 + (foot ^= 1)));
/** how loud each background sound should be right now, 0 to 1 */
export const mood = v => { if (!ac) return; for (const n in loops) loops[n].gain.setTargetAtTime((v[n] || 0) * .5, ac.currentTime, .6); };
export const song = () => { };
