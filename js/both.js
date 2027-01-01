// Everything that can stand on the floor can stand anywhere: furniture outside, and garden things inside.
import { YARD } from './yard.js';
import { FURN } from './home.js';
import { view } from './decor.js';
import { funView } from './funreg.js';
import { isTree } from './lumber.js';
const lit = (o, k, f) => Object.defineProperty(o, k, { get: f, enumerable: true, configurable: true });
/** furniture as something for outside */
for (const f of Object.values(FURN)) { const k = f.id; if (!k || YARD[k] || f.hang || f.bed || f.bed0 || f.yard) continue;
  const o = { name: f.name, furn: 1, hw: Math.max(5, (f.fw || f.w * .8) / 2), d: Math.max(5, Math.min(60, f.fh || 8)), ...(f.rug ? { flat: 1 } : {}), ...(f.light ? { light: ['#ffd890', f.light[2], f.light[1]] } : {}), ...(f.sit ? { sit: f.sit } : {}), /** how much room it takes when it is turned */ dim: r => { const q = view({ k, r }); return [Math.max(5, q.fw / 2), Math.max(5, q.fh)]; } }; lit(o, 's', () => f.s); YARD[k] = o; }
/** things for outside, as furniture. Houses, fences, garden beds, docks and everything you use out there stay out there */
const OUT = /^(pet|mail|share|hive|apple|market|igame|bench)$/;
for (const k in YARD) { const o = YARD[k]; if (FURN[k] || o.furn || o.bed || o.soil || o.dock || o.wall || o.gate || o.half || o.back || o.parts || o.tram || o.house || o.cafe || o.keep || o.sap || o.posts || o.friend || o.base || o.pond || OUT.test(o.tag || '') || isTree(k) && /^(pink|gold|green|red|spruce|palm)$/.test(k) === false) continue;
  const q = { id: k, name: o.name, yard: 1, fw: Math.round(o.hw * 2), fh: Math.max(6, Math.min(24, o.d || 8)), ...(o.flat ? { rug: 1 } : {}), ...(o.light ? { light: [0, o.light[2], o.light[1]] } : {}), ...(o.tag === 'sit' && o.sit ? { tag: 'Sit', sit: o.sit } : {}) }; lit(q, 's', () => o.s); lit(q, 'w', () => o.s.w); lit(q, 'up', () => o.s.up); lit(q, 'clear', () => o.s); lit(q, 'mini', () => o.s); FURN[k] = q; }
/** the picture of a piece of furniture that stands outside */
export const outPic = f => FURN[f.k]?.fun ? funView(f).s : view({ k: f.k, r: f.r || 0 }).s;
