// What all the things you can tap are made with: colors to pick from, and the list they go into.
import { starP, heartP, ngon } from './model.js';
export const sin = Math.sin, cos = Math.cos, PI = Math.PI, TAU = PI * 2, abs = Math.abs; export { starP, heartP, ngon };
export const WD = '#8f5a40', WO = '#b9794e', WL = '#d9a066', ST = '#b8b2be', MT = '#8c94ac', DK = '#4c4860', BK = '#383450', WH = '#fff9f0', GD = '#ffcf5c', GN = '#6cb85c', GL = '#b8e6f2', RD = '#e0605c', BL = '#5c9cd4', YE = '#ffd45c', PK = '#f49cb8', OR = '#f4943c', PU = '#a884d8', TE = '#5cb4a8', CR = '#f4e4c4';
/** a shake that fades out, and one jump. t: 0 to 1 */
export const wob = (t, n = 3) => sin(t * TAU * n) * (1 - t), hop = (t, n = 1) => abs(sin(t * PI * n)) * (1 - t * .6) * (t < 1 ? 1 : 0), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, updown = t => t < .25 ? ease(t * 4) : t > .75 ? ease((1 - t) * 4) : 1;
/** the colors something can have: [name, main, second, third] */
export const PALS = {
  bright: [['Red', RD, WH, GD], ['Blue', BL, WH, GD], ['Green', '#68b46c', WH, GD], ['Yellow', '#f8c44c', WH, RD], ['Pink', PK, WH, '#fff0a8'], ['Purple', PU, WH, GD], ['Wood', WL, WO, '#fff0d0'], ['Dark', DK, '#8c94ac', RD]],
  pastel: [['Strawberry', '#f8b0c4', '#fff6ee', '#fff0b0'], ['Mint', '#a4dcc4', '#fff6ee', '#fbd0dc'], ['Sky', '#a8d0f0', '#fff6ee', '#fff0b0'], ['Lilac', '#c8b4f0', '#fff6ee', '#fbd0dc'], ['Lemon', '#fbe48c', '#fff6ee', '#a8d8f0'], ['Peach', '#fcc8a0', '#fff6ee', '#a4dcc4']],
  wood: [['Light wood', WL, WO, '#f4e4c4'], ['Brown', WO, WD, '#e8c89c'], ['Dark wood', '#7c4c3c', '#54343c', '#c89870'], ['White', '#f4ece0', '#d8ccc4', WL], ['Blue', '#7ca8cc', '#5c84ac', WL], ['Green', '#84b488', '#5c8c68', WL], ['Pink', '#eeb0b8', '#d08c9c', WL]],
  stone: [['Stone', ST, '#948c9c', '#d8d4dc'], ['Marble', '#f0ecec', '#ccc4cc', GD], ['Sand', '#e4cca0', '#c4a47c', '#f4e4c4'], ['Moss', '#9cac8c', '#74886c', '#c4d0a8'], ['Gold', '#f4c44c', '#d09830', '#fff0b0'], ['Dark', '#6c6880', '#4c4860', '#9c98ac']],
  metal: [['Silver', '#c4ccd8', MT, RD], ['Black', BK, '#6c6c84', GD], ['Red', RD, '#a8444c', WH], ['Blue', BL, '#3c70a8', WH], ['Gold', '#f0bc4c', '#c08c30', WH], ['Green', '#5ca078', '#3c7458', WH], ['Pink', PK, '#d07494', WH]] };
/** id: { n, price, fw, fd, act, f, pal, ... }. act: ride, sit, on, play, game. w: the word on the button */
export const FUN = {}; export const T = (theme, pal0 = 'bright') => (id, n, price, fw, fd, act, w, f, o = {}) => { const { n: fr, ...q } = o; FUN['u_' + id] = { n, price, fw, fd, act, w, f, theme, fr, pal: PALS[pal0], ...q, ...(typeof o.pal === 'string' ? { pal: PALS[o.pal] } : {}) }; };
/** the three colors of look number v, without its name */
export const colsOf = (q, v = 0) => { const [, a, b, c] = q.pal[v % q.pal.length]; return [a, b || WH, c || GD]; };
/** how many pictures one round of moving has */
const clampN = (n, a, b) => Math.max(a, Math.min(b, Math.round(n)));
export const framesOf = q => q.fr === 1 ? 1 : q.act === 'play' ? clampN((q.dur || 1) * 15, 10, 44) : q.per ? clampN(q.per / (q.sym || 1) * 15, 6, 84) : 1;
/** what the painting gets for one picture. mode: i: still, o3: switched on, p3: playing, r3: riding, s-4.3: a swing, and who sits on it */
export const argsOf = (q, mode, v) => { const C = colsOf(q, v), n = framesOf(q), i = parseInt(mode.slice(1)) || 0; return mode[0] === 'o' ? [q.per ? i / n / (q.sym || 1) : 0, C, true] : mode[0] === 'p' ? [(i + .5) / n, C, false] : mode[0] === 'r' ? [i / n / (q.sym || 1), C, false] : mode[0] === 's' ? [i * .035 / q.sw, C, false, +(mode.split('.')[1] ?? 3)] : [0, C, false]; };
