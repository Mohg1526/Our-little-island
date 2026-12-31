// Shared pieces for the mini games: a screen, big letters, confetti and star ratings.
import { Z, art, cel, ramp } from './draw.js';
import { hat } from './drifts.js';
const $ = i => document.getElementById(i);
/** a game screen with the same size of pixels as the island itself */
export function screen(tall) { const e = $('gm'), d = devicePixelRatio || 1, wide = e.parentElement.clientWidth, K = Math.max(1, Math.round(Math.min(innerWidth, wide + 60) * d / 390)), w = Math.floor(wide * d / K), h = Math.round(tall * Z); e.width = w; e.height = h; e.style.width = w * K / d + 'px'; e.style.height = h * K / d + 'px'; const g = e.getContext('2d'); g.imageSmoothingEnabled = false; return { e, g, w, h, W: w / Z, H: h / Z }; }
export const FONT = (g, n, w = 800) => { g.font = `${w} ${Math.round(n * Z / 1.5)}px "Baloo 2",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; };
export const text = (g, t, x, y, n, col = '#fff8e8', edge = '#3a2850') => { FONT(g, n); g.lineJoin = 'round'; g.lineWidth = Math.max(4, n / 3.75); g.strokeStyle = edge; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
const paper = ['#f07484', '#ffd45c', '#7cc48c', '#6ca8dc', '#b48cf0', '#fff4e4'];
export const confetti = (w, h) => Array.from({ length: 60 }, (_, i) => ({ x: Math.random() * w, y: -Math.random() * h * .8, v: 80 + Math.random() * 94, a: Math.random() * 6, c: paper[i % 6] }));
export const rain = (g, L, dt, t) => { for (const q of L) { q.y += q.v * dt; const s = Math.sin(t * 6 + q.a); g.fillStyle = s > 0 ? q.c : ramp(q.c)[1]; g.fillRect(Math.round(q.x + Math.sin(t * 2 + q.a) * 6), Math.round(q.y), 1 + Math.abs(s * 4) | 0, 4); } };
let rs; const star = () => rs || (rs = art(44, 40, 4, g => cel(g, hat.starP(0, -17, 19, .52), '#ffd04c', 2, 6)).c.toDataURL());
export const starsRow = n => `<div class="rate">${[0, 1, 2].map(i => `<img alt="" class="${i < n ? 'on' : ''}" style="animation-delay:${i * .22}s" src="${star()}">`).join('')}</div>`;
