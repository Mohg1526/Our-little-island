// Old recipes: on some of the daily islands somebody left a scroll. What it says can be made at the workbench, by both of you, forever.
import { art, cel, fill, line, ell, rr, P, ramp } from './draw.js';
import { WILD } from './wild.js';
/** which island teaches what. w: a weapon, p: a piece of armor, x: a ring, necklace or charm */
export const RECIPES = { candy: ['w:icane'], honey: ['w:ihoney', 'x:drop'], glow: ['w:iglowc'], reefy: ['w:iswfis', 'x:pearl'], ember: ['w:ivolca'], music: ['w:iguita'], jungl: ['w:ivineb'], spook: ['w:ipumpk'], dinoo: ['w:idclub'], clock: ['w:ixbow'], ruin: ['w:iruins'], starr: ['w:ifalls'], auror: ['w:iauror', 'p:helm:8', 'p:mail:8', 'p:boots:8'], story: ['w:istory'], laven: ['p:helm:12', 'p:mail:12', 'p:boots:12'], rainb: ['x:rainb'], cloud: ['x:cloud'], bloom: ['x:bloom'] };
/** what the accessories are made of */
export const XNEED = { drop: { i0honey: 3, honey: 2, ore: 3 }, pearl: { i0reefy: 3, i1reefy: 1, ore: 6 }, rainb: { i0rainb: 3, i1rainb: 2, ore: 8 }, cloud: { i0cloud: 3, i1cloud: 2, ore: 10 }, bloom: { i0bloom: 3, i1bloom: 2, ore: 12 } };
let st, sc; const ST = ramp('#a8a0b0');
/** the stone it floats over */
WILD.oldrec = { hw: 15, d: 9, tall: 0, lights: [['#ffe8a0', 54, 0, -30]], get s() { return st || (st = art(52, 30, 8, g => { cel(g, P('M-18 3L-16 -4L16 -4L18 3Q0 8 -18 3Z'), ST, 1.400, 4); cel(g, P('M-11 -3L-9 -18L9 -18L11 -3Z'), ST, 1.400, 4); cel(g, rr(-13, -23, 26, 6, 1.600), ST, 1.200, 3.400); line(g, 'M-5 -14L0 -10L5 -14M0 -10L0 -6', '#ffe08c', 1.200); for (const [x, y, z] of [[-14, 1, 5], [13, 2, 4]]) cel(g, ell(x, y, z, z * .5), '#7cb464', .8, 2); })); } };
/** the scroll itself */
export const scroll = () => sc || (sc = art(34, 26, 4, g => { cel(g, P('M-11 -21L11 -21L10 -3L-10 -3Z'), '#fbeecb', 1, 3); for (const [y, w] of [[-17, 6], [-14, 7], [-11, 5], [-8, 7]]) line(g, `M${-w} ${y}L${w} ${y}`, '#b89468', .9); fill(g, ell(5, -7, 2.400), '#d8485c'); for (const y of [-22, -2]) { cel(g, rr(-14, y - 2, 28, 4.400, 2), '#f0d8a0', .9, 2); for (const n of [-1, 1]) cel(g, ell(n * 14.500, y, 1.800, 2.200), '#c8783c', .6, 1.300); } }));
