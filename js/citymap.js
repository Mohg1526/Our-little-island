// Merryport, the city. Where the streets run and where every building stands. Only numbers here, no pictures.
import { hash, noise, mix, rgb } from './draw.js';
/** width, height, middle, half its size */
export const DIM = [1640, 1490, 820, 700, 752, 604];
/** the land is almost a square with round corners */
export const shape = (x, y) => Math.abs((x - DIM[2]) / DIM[4]) ** 4.4 + Math.abs((y - DIM[3]) / DIM[5]) ** 4.4 + (noise(x * .012 + 3, y * .012) - .5) * .16;
/** the harbor: middle and half its size. A basin with straight walls */
export const HARBOR = [820, 1152, 306, 64];
export const basin = (x, y) => { const u = Math.abs((x - HARBOR[0]) / HARBOR[2]), v = Math.abs((y - HARBOR[1]) / HARBOR[3]); return Math.cbrt(u ** 9 + v ** 9) ** .67; };
// streets: left, top, right, bottom. Around every street runs a sidewalk
export const ROWS = [350, 648, 946], AVE = [[472, 516], [1124, 1168]];
const ROADS = [[104, 380, 1536, 426, 'h'], [104, 682, 1536, 740, 't'], [104, 980, 1536, 1024, 'h'], [472, 380, 516, 1024, 'v'], [1124, 380, 1168, 1024, 'v']];
/** the middle of the tram street, where its two rails run, and where the tram stops */
export const TRAM = { y: 711, x0: 168, x1: 1472, stops: [[316, 'West Side'], [820, 'The Plaza'], [1322, 'East Side']] };
export const PLAZA = [820, 546, 150, 76];
const WALKS = [[92, 346, 1548, 452], [92, 644, 1548, 768], [92, 942, 1548, 1050], [446, 346, 542, 1050], [1098, 346, 1194, 1050], [536, 440, 1104, 650], [480, 1050, 1160, 1250], [250, 1050, 306, 1120], [1330, 1050, 1390, 1130]];
/** garden paths in the park and around the balloon */
const PATHS = [[[820, 768], [820, 942]], [[740, 900], [900, 900]], [[278, 1100], [278, 1170], [200, 1196]], [[278, 1170], [380, 1186], [496, 1180]], [[278, 1170], [284, 1236]], [[1360, 1110], [1352, 1170], [1290, 1196]], [[1352, 1170], [1440, 1160]], [[1140, 1180], [1290, 1196]]];
const near = (pts, x, y) => { let m = 1e9; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], l = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)); m = Math.min(m, Math.hypot(x - a - (c - a) * t, y - b - (d - b) * t)); } return m; };
const inR = ([l, t, r, b], x, y) => Math.min(x - l, y - t, r - x, b - y), best = (L, x, y) => { let m = -1e9; for (const q of L) m = Math.max(m, inR(q, x, y)); return m; };
/** how far it is to the next stone: under 0 on a street or sidewalk */
export const offStreet = (x, y) => Math.min(Math.min(...PATHS.map(p => near(p, x, y))), -best(WALKS, x, y));
const C = Object.fromEntries(Object.entries({ tar: '#646078', tar2: '#6d6982', tar3: '#5a566e', line: '#f4e6c0', zebra: '#f2ece4', curb: '#d8ccc8', curbD: '#8c8294', curbL: '#f0e8e0', rail: '#c8d0dc', railD: '#4a4860', tie: '#786f80', hole: '#4c4860', holeL: '#8c869c', w0: '#a89cA4'.toLowerCase(), w1: '#cdc0bc', w2: '#d9cdc6', w3: '#e4dad0', w4: '#f0e8dc', r1: '#d8a890', r2: '#e4bca0', r3: '#c48c78', b1: '#8cb0c4', b2: '#a8c8d4', qg: '#786c7c', q1: '#b8a8a4', q2: '#c8b8b0', q3: '#d8cabe', wallD: '#544a66', wall: '#7c7088', wallL: '#9c90a0' }).map(([k, v]) => [k, rgb(v)]));
const jit = (c, v) => c.map(q => q * (1 + v));
/** stones of a sidewalk: big square ones, a warm row along the edge */
const walk = (x, y, e) => { const w = 15, h = 11, r = Math.floor(y / h), xx = x + (r & 1) * 7.5, q = Math.floor(xx / w), u = xx - q * w, v = y - r * h, m = Math.min(u, v, w - u, h - v), id = hash(q + 90, r + 40); if (e < 1.1) return C.curbD; if (e < 2.2) return C.curbL; if (e < 4.4) return ((x + y) % 13 < .8) ? C.curbD : C.curb; if (m < .55) return C.w0; if (v < 1.2 || u < 1.1) return C.w4; return jit(id > .8 ? C.r2 : id > .36 ? C.w2 : id > .12 ? C.w3 : C.w1, (noise(x * .4, y * .5) - .5) * .05); };
/** the plaza: rings of stones around the fountain */
const rings = (x, y) => { const [a, b, rx, ry] = PLAZA, dx = (x - a) / rx, dy = (y - b) / ry, d = Math.hypot(dx, dy); if (d > 1) return null; const an = Math.atan2(dy, dx), n = Math.floor(d * 9), u = d * 9 - n, seg = Math.max(8, n * 9), s = ((an / 6.28319 + .5) * seg + n * .5), v = s - Math.floor(s), id = hash(Math.floor(s) + 7, n + 3); if (d > .965) return C.curbD; if (d > .93) return C.curbL; if (u < .09 || v < .05 || v > .97) return C.w0; /* a star in the stones */ const star = Math.cos(an * 8) * .1 + .58; if (d < star && d > star - .12) return jit(C.b1, (id - .5) * .1); return jit(n % 3 === 1 ? C.r2 : n % 3 === 2 ? C.w3 : id > .5 ? C.r1 : C.r2, (id - .5) * .12 + (u < .2 ? .06 : 0)); };
const zebra = (x, y) => { for (const [l, r] of AVE) for (const [t, b] of [[380, 426], [682, 740], [980, 1024]]) { if (y > t + 3 && y < b - 3 && (x > l - 20 && x < l - 5 || x > r + 5 && x < r + 20)) return (y - t) % 9 < 5; } for (const [l, r] of AVE) for (const [t, b] of [[380, 426], [682, 740], [980, 1024]]) { if (x > l + 3 && x < r - 3 && (y > t - 19 && y < t - 5 && t > 400 || y > b + 5 && y < b + 19 && b < 1000)) return (x - l) % 9 < 5; } for (const c of [820]) for (const [t, b] of [[380, 426], [682, 740], [980, 1024]]) if (x > c - 21 && x < c + 21 && y > t + 3 && y < b - 3) return (y - t) % 9 < 5; return null; };
const HOLES = [[330, 400], [690, 404], [1000, 402], [1390, 400], [494, 560], [1146, 860], [1146, 560], [494, 856], [360, 1004], [700, 1002], [980, 1004], [1420, 1002]];
const tar = (x, y, e, k, q) => { const n = noise(x * .8, y * .8), m = noise(x * .025 + 4, y * .03); if (e < 1) return C.hole; for (const [a, b] of HOLES) { const d = Math.hypot((x - a) / 7, (y - b) / 4.6); if (d < 1) return d > .84 ? C.holeL : (Math.floor((x - a + 40) / 2.4) + Math.floor((y - b + 40) / 1.9)) % 2 ? C.hole : C.holeL; }
  const z = zebra(x, y); if (z) return jit(C.zebra, (n - .5) * .1); if (z === null) { if (k === 't') { const d = Math.abs(y - TRAM.y); for (const r of [-8, 6]) { const v = y - TRAM.y - r; if (v > -1.1 && v < 1.2) return v < -.3 ? C.railD : v < .6 ? C.rail : C.railD; } if (d < 14 && x > 122 && x < 1518) { const t = Math.floor(x / 7), u = x - t * 7, r = Math.floor((y - TRAM.y + 20) / 5), o = ((x + (r & 1) * 3.5) % 7); void t; void u; return o < .6 || (y - TRAM.y + 20) % 5 < .6 ? C.tar3 : jit(C.tie, (hash(Math.floor((x + (r & 1) * 3.5) / 7), r) - .5) * .16); } } else if (k === 'h' && Math.abs(y - (q[1] + q[3]) / 2) < .9 && (x + 8) % 26 < 14) return C.line; else if (k === 'v' && Math.abs(x - (q[0] + q[2]) / 2) < .9 && (y + 4) % 26 < 14 && !(y > 372 && y < 436) && !(y > 674 && y < 748) && y < 972) return C.line; if (k !== 't' && e > 2.4 && e < 3.5) return jit(C.line, -.08); }
  return jit(n > .8 ? C.tar2 : n < .16 ? C.tar3 : m > .62 ? C.tar2 : C.tar, (noise(x * .1, y * .12) - .5) * .07); };
/** what the ground is made of here. null: grass */
export function pave(x, y) {
  let r = null, e = -1e9; for (const q of ROADS) { const v = inR(q, x, y); if (v > e) { e = v; r = q; } } if (e > 0) { /* where streets cross there is no line around them */ return tar(x, y, e, ROADS.filter(q => inR(q, x, y) > 0).length > 1 ? (y > 676 && y < 746 ? 't' : 'x') : r[4], r); }
  const w = best(WALKS, x, y); if (w > 0) { if (e > -2.4) return e > -1 ? C.curbD : C.curbL; const [hx, hy, hr, hs] = HARBOR, dx = Math.abs(x - hx) - hr, dy = Math.abs(y - hy) - hs, d = Math.max(dx, dy); if (d > 0 && d < 7) return d < 1.4 ? C.wallL : (Math.floor((Math.abs(dx) < Math.abs(dy) ? x : y) / 12) * 12 - (Math.abs(dx) < Math.abs(dy) ? x : y)) > -1 ? C.qg : C.q3; if (y > 1056 && x > 480 && x < 1160) { /* wide planks of stone by the water */ const h = 12, rr2 = Math.floor(y / h), xx = x + hash(rr2, 8) * 40, q = Math.floor(xx / 34), u = xx - q * 34, v = y - rr2 * h; return u < .7 || v < .7 ? C.qg : jit(hash(q, rr2) > .5 ? C.q2 : C.q1, (v < 2 ? .07 : 0) + (noise(x * .3, y * .5) - .5) * .05); } return rings(x, y) || walk(x, y, w); }
  const p = Math.min(...PATHS.map(q => near(q, x, y))); if (p < 11 + (noise(x * .2, y * .2) - .5) * 2) return p > 9.8 ? C.qg : jit(walk(x, y, 9), -.02); return null; }
/** is this a street cars and trams use? For the sound of your steps and the walkers */
export const onRoad = (x, y) => ROADS.some(q => inR(q, x, y) > 0);
/* every building: [picture, x, y]. They all have a door and a room */
const [A, B, D] = ROWS;
export const HOUSES = [['rose', 176, A], ['tailor', 306, A], ['wood', 406, A], ['hotel', 612, A], ['hall', 820, A], ['cinema', 1030, A], ['lib', 1274, A], ['trinket', 1436, A],
  ['bake', 166, B], ['cafe', 282, B], ['seed', 396, B], ['arms', 1244, B], ['prize', 1364, B], ['studio', 1482, B],
  ['garden', 176, D], ['ice', 290, D], ['flats', 396, D], ['games', 610, D], ['bath', 1030, D], ['fish', 1268, D], ['port', 1440, D]].map(([k, x, y]) => ({ k, x, y }));
export const SPOT = { fount: [820, 556], board: [668, 530], band: [820, 896], stage: [392, 1242], balloon: [1420, 1190], folk: [1330, 1160], chest: [1484, 1100], lesson: [960, 590], recipe: [452, 1120] };
/** everything else that stands around: [thing, x, y] */
export const THINGS = [
  ...[[130, 452], [250, 452], [360, 452], [600, 452], [740, 452], [900, 452], [1040, 452], [1230, 452], [1340, 452], [1450, 452], [130, 768], [230, 768], [420, 768], [620, 768], [1020, 768], [1220, 768], [1420, 768], [1520, 768], [130, 1050], [380, 1050], [1230, 1050], [1440, 1050], [520, 1080], [660, 1080], [980, 1080], [1120, 1080]].map(p => ['c_lamp', ...p]),
  ...[[190, 454], [300, 454], [1290, 454], [1500, 454], [180, 770], [1280, 770], [1470, 770], [200, 1052], [330, 1052], [1290, 1052], [660, 640], [980, 640]].map(p => ['c_tree', ...p]),
  ...[[712, 496], [928, 496], [712, 624], [928, 624]].map(p => ['c_bench', ...p]), ['c_bench', 590, 1078], ['c_bench', 1050, 1078], ['c_bench', 140, 1150], ['c_bench', 330, 1160], ['c_bench', 820, 1078],
  ...[[640, 460], [770, 460], [870, 460], [1000, 460], [760, 1078], [880, 1078]].map(p => ['c_tub', ...p]),
  ['c_kiosk', 1054, 560], ['c_phone', 560, 448], ['c_phone', 1206, 768], ['c_post', 440, 448], ['c_post', 1086, 768], ['c_hyd', 236, 454], ['c_hyd', 1180, 1052], ['c_hyd', 556, 640],
  ['c_cafet', 246, 766], ['c_cafet', 318, 766], ['c_cafet', 600, 560], ['c_cafet', 586, 610], ['c_cart', 1040, 626], ['c_tree2', 716, 838], ['c_tree3', 924, 838], ['d0towny', 716, 930], ['c_tree2', 924, 930], ['c_bed', 764, 818], ['c_bed', 876, 818], ['c_bench', 740, 894], ['c_bench', 902, 894], ['c_bench', 200, 1188],
  ['c_stop', 316, 768], ['c_stop', 820, 768], ['c_stop', 1322, 768], ['c_crane', 1100, 1212], ['c_crate', 1060, 1232], ['c_crate', 560, 1236], ['c_barrel', 592, 1240], ['c_barrel', 1030, 1238], ['c_light', 520, 1232],
  ...[[132, 1108], [214, 1092], [352, 1102], [456, 1212], [118, 1190], [330, 1290], [230, 1286], [1206, 1120], [1262, 1106], [1218, 1246], [1300, 1276], [1396, 1274], [1510, 1180]].map(([x, y], i) => [['d0towny', 'c_tree2', 'd0towny', 'c_tree3'][i % 4], x, y]),
  ...[[130, 240], [236, 236], [346, 234], [516, 262], [712, 240], [928, 240], [1120, 262], [1356, 252], [1520, 300], [90, 560], [90, 868], [1552, 560], [1552, 868]].map(([x, y], i) => [['c_tree2', 'd0towny', 'c_tree3'][i % 3], x, y]),
  ...[[130, 486], [240, 492], [356, 486], [1216, 486], [1330, 488], [1500, 486], [130, 800], [240, 796], [1226, 800], [1360, 800], [1520, 800]].map(([x, y], i) => [['c_bush', 'c_bed2', 'c_bush'][i % 3], x, y]),
  ...[[168, 1120], [420, 1160], [246, 1206], [1254, 1160], [1500, 1236], [1330, 1222], [1180, 1290], [380, 1290]].map(p => ['c_bed', ...p])];
/** little flags from one place to the next, high above the street */
export const WIRES = [[[740, 452], [900, 452]], [[600, 452], [740, 452]], [[900, 452], [1040, 452]], [[130, 768], [230, 768]], [[1420, 768], [1520, 768]], [[520, 1080], [660, 1080]], [[980, 1080], [1120, 1080]]];
/** rounds people walk, on sidewalks and crosswalks */
export const ROUNDS = [[[130, 364], [440, 364], [544, 438], [552, 452], [440, 440], [130, 440]], [[560, 364], [1080, 364], [1080, 440], [822, 436], [822, 372]], [[1200, 364], [1510, 364], [1510, 440], [1200, 440]], [[130, 664], [440, 664], [440, 756], [130, 756]], [[1204, 664], [1510, 664], [1510, 756], [1204, 756]], [[560, 470], [700, 462], [940, 462], [1080, 470], [1080, 640], [880, 640], [760, 640], [560, 640]], [[650, 584], [820, 632], [990, 584], [990, 510], [820, 484], [650, 510]], [[130, 962], [440, 962], [440, 1038], [130, 1038]], [[1204, 962], [1510, 962], [1510, 1038], [1204, 1038]], [[560, 756], [820, 756], [820, 670], [820, 756], [1080, 756], [1080, 664], [560, 664]], [[510, 1064], [1130, 1064]], [[500, 1066], [492, 1200], [540, 1236], [640, 1238], [1000, 1240], [1146, 1200], [1140, 1066]], [[284, 1130], [278, 1170], [370, 1186], [278, 1170], [200, 1196]], [[458, 470], [458, 640], [530, 640], [530, 470]], [[1110, 782], [1110, 930], [1180, 930], [1180, 782]], [[560, 960], [1080, 960], [1080, 1038], [822, 1036], [822, 972]]];
/** a round around the middle block for cars. They take exactly as long as four rides of the tram, so they never meet at the crossing */
export const DRIVE = [[494, 403], [1146, 403], [1146, 1002], [494, 1002]], CARS = [[56, 'u_conv', 0], [9, 'u_conv', 2], [26, 'u_camper', 1], [40, 'u_conv', 4]];
void mix;
