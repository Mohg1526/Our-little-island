// Soil mixes: put one in the ground before you plant. Each does something else. And the golden crops that the best one grows.
import { art, cel, fill, line, ell, P, mk, hash } from './draw.js';
import { CROPS, EXTRA } from './data.js';
import './money.js';
import { ITEM } from './wild.js';
import * as T from './things.js';
import { KITS } from './craft.js';
const sack = (c, f) => g => { cel(g, P('M-8 0C-9.500 -6 -8.500 -12 -5.500 -14.500L5.500 -14.500C8.500 -12 9.500 -6 8 0Z'), c, 1.400, 4); cel(g, P('M-6 -14L-7.500 -19L-2.500 -17.500L0 -19.500L2.500 -17.500L7.500 -19L6 -14Z'), c, .9, 2); line(g, 'M-6 -14.500L6 -14.5', '#8c5c3c', 1.800); cel(g, ell(0, -7, 5), '#fff6e4', .7, 1.400); f(g); };
/** name, what it does, price at the trader, colours of the crumbs in the soil */
export const SOILS = {
  quick: ['Quick soil', 'Plants grow a third faster', 30, ['#a8e070', '#e0f8b0'], sack('#84c060', g => { cel(g, P('M1.500 -11.500L-3 -6.500L-.5 -6.500L-1.500 -2.500L3 -7.500L.5 -7.5Z'), '#ffd04c', .5, 1); })],
  moist: ['Dewy soil', 'Waters itself, every time', 25, ['#8cd0f4', '#d8f2ff'], sack('#68acd8', g => { cel(g, P('M0 -11.500C3 -8 3.400 -3 0 -3C-3.400 -3 -3 -8 0 -11.5Z'), '#6cb8f0', .6, 1.300); })],
  more: ['Bumper soil', 'One more in every harvest', 50, ['#f8a86c', '#ffe0c0'], sack('#dc8450', g => { for (const [x, y] of [[-2, -5], [2, -5], [0, -8.500]]) cel(g, ell(x, y, 2), '#f07c5c', .5, 1); })],
  gold: ['Golden soil', 'Grows golden crops that sell for more. Best for big, pricey plants', 70, ['#ffd45c', '#fff6c0'], sack('#c89c4c', g => { let d = ''; for (let i = 0; i < 10; i++) { const a = i * .6283 - 1.571, q = i % 2 ? 1.900 : 4; d += `${i ? 'L' : 'M'}${Math.cos(a) * q} ${-7 + Math.sin(a) * q}`; } cel(g, P(d + 'Z'), '#ffc83c', .6, 1.200); })] };
for (const k in SOILS) KITS['s_' + k] = [SOILS[k][0], SOILS[k][1] + '. Put it in the ground before you plant', SOILS[k][4]];
/** the crumbs you see in the soil, before and while something grows in it */
const sp = {}; export const crumbs = k => sp[k] || (sp[k] = art(34, 20, 8, g => { const C = SOILS[k][3]; for (let i = 0; i < 15; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 15), x = Math.cos(a) * r * 11.5, y = Math.sin(a) * r * 6 - 1; fill(g, ell(x, y + .5, 1.3, .9), '#4c2c2c70'); fill(g, ell(x, y, 1.1 + hash(i, 4) * .4, .8), C[i % 3 ? 0 : 1]); } }));
/* golden crops: the same one, in gold */
const LUT = ['#7c4814', '#b87820', '#e8a830', '#ffd04c', '#ffe88c', '#fffbe0'].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
const golden = s => { const c = mk(s.c.width, s.c.height), q = c.getContext('2d'); q.drawImage(s.c, 0, 0); const I = q.getImageData(0, 0, c.width, c.height), d = I.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 20) continue; const v = Math.max(0, Math.min(.999, (d[i] * .35 + d[i + 1] * .45 + d[i + 2] * .2) / 255 * 1.08)) * 5, n = Math.floor(v), u = v - n; for (let j = 0; j < 3; j++) d[i + j] = LUT[n][j] + (LUT[n + 1][j] - LUT[n][j]) * u; } q.putImageData(I, 0, 0); for (const [x, y, r] of [[.7, .28, 4], [.32, .6, 3]]) { const X = Math.round(c.width * x), Y = Math.round(c.height * y); q.fillStyle = '#ffffff'; q.fillRect(X - r, Y, r * 2 + 1, 1); q.fillRect(X, Y - r, 1, r * 2 + 1); } return { ...s, c, f: undefined, u: undefined }; };
for (const k in CROPS) { const g = 'au_' + k, v = CROPS[k].sell; EXTRA[g] = { n: 'Golden ' + CROPS[k].n.toLowerCase(), sell: v + Math.min(45, Math.max(2, v)), gold: 1 }; let s; Object.defineProperty(ITEM, g, { enumerable: false, configurable: true, get: () => s || (s = golden(T.crop(k))) }); }
