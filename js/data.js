// Numbers and names: what grows, what it costs, what the goals are.
import { DUG } from './digs.js';
import { ISLE_CROPS } from './islecrops.js';
import { START_YARD, START_BAG } from './yard.js';
import { FISH, MEALS } from './food.js';
import { hash } from './draw.js';
import { GEMS } from './gems.js';
import { BUGS } from './bugs.js';
import { D_FOUND, D_FISH } from './drifts.js';
Object.assign(FISH, D_FISH);
export const HOUR = 3600e3;
export const CROPS = {
  // for the kitchen: ready in minutes, and worth almost nothing if you sell them
  lett: { n: 'Lettuce', h: .13, seed: 2, sell: 3, kit: 1 }, onion: { n: 'Onion', h: .22, seed: 2, sell: 3, kit: 1 }, tom: { n: 'Tomato', h: .35, seed: 2, sell: 3, kit: 1 }, pot: { n: 'Potato', h: .45, seed: 2, sell: 3, kit: 1 },
  radish: { n: 'Radish', h: 1, seed: 4, sell: 11 }, carrot: { n: 'Carrot', h: 3, seed: 9, sell: 25 }, berry: { n: 'Strawberry', h: 5, seed: 16, sell: 44 }, sun: { n: 'Sunflower', h: 8, seed: 24, sell: 68 }, pumpkin: { n: 'Pumpkin', h: 24, seed: 55, sell: 170 },
  bell: { n: 'Moonbell', h: 6, seed: 26, sell: 74, moon: 1 }, lily: { n: 'Dream lily', h: 12, seed: 48, sell: 140, moon: 1 }, star: { n: 'Starflower', h: 48, seed: 0, sell: 460, moon: 1 },
  corn: { n: 'Corn', h: 10, seed: 30, sell: 90, isle: 'amber' }, melon: { n: 'Melon', h: 16, seed: 52, sell: 156, isle: 'shell' }, snowb: { n: 'Snowberry', h: 7, seed: 26, sell: 80, isle: 'frost' },
  // these seeds only grow in the soil of their own island
  ember: { n: 'Ember flower', h: 4, seed: 18, sell: 54, isle: 'amber' }, grape: { n: 'Harvest grape', h: 18, seed: 58, sell: 176, isle: 'amber' },
  hibi: { n: 'Hibiscus', h: 6, seed: 24, sell: 72, isle: 'shell' }, pine: { n: 'Pineapple', h: 24, seed: 70, sell: 215, isle: 'shell' },
  mint: { n: 'Snow mint', h: 3, seed: 15, sell: 45, isle: 'frost' }, frostr: { n: 'Frost rose', h: 20, seed: 66, sell: 198, isle: 'frost' },
  gcap: { n: 'Glowcap', h: 5, seed: 22, sell: 66, isle: 'gem', glow: '#7cf0d0' }, cryb: { n: 'Crystal berry', h: 12, seed: 44, sell: 134, isle: 'gem' }, lotus: { n: 'Opal lotus', h: 30, seed: 84, sell: 262, isle: 'gem', glow: '#e8c0ff' },
  // won in the games of the daily islands
  ...ISLE_CROPS };
export const seedsOf = isle => Object.keys(CROPS).filter(k => CROPS[k].isle === isle);
/** things for the pantry. You can buy them any time */
export const PANTRY = { egg: 3, flour: 3, milk: 3, cheese: 4, rice: 3, beans: 3, cocoa: 3, tealf: 3, lemf: 3 };
const FOUND = { ...DUG, ore: { n: 'Star ore', sell: 6, mon: 1 }, starp: { n: 'Star piece', sell: 8 }, egg: { n: 'Egg', sell: 2, pan: 1 }, flour: { n: 'Flour', sell: 2, pan: 1 }, milk: { n: 'Milk', sell: 2, pan: 1 }, cheese: { n: 'Cheese', sell: 2, pan: 1 }, rice: { n: 'Rice', sell: 2, pan: 1 }, beans: { n: 'Coffee beans', sell: 2, pan: 1 }, cocoa: { n: 'Cocoa', sell: 2, pan: 1 }, tealf: { n: 'Tea leaves', sell: 2, pan: 1 }, lemf: { n: 'Lemon', sell: 2, pan: 1 }, ...D_FOUND, ...GEMS, honey: { n: 'Honey', sell: 16 }, mfang: { n: 'Sharp fang', sell: 8, mon: 1 }, mooze: { n: 'Glowing ooze', sell: 6, mon: 1 }, msilk: { n: 'Spider silk', sell: 9, mon: 1 }, mbone: { n: 'Old bone', sell: 10, mon: 1 }, mecto: { n: 'Ghost dust', sell: 13, mon: 1 }, membr: { n: 'Ember heart', sell: 18, mon: 1 }, acorn: { n: 'Acorn', sell: 9, isle: 'amber' }, nut: { n: 'Chestnut', sell: 14, isle: 'amber' }, shroom: { n: 'Golden mushroom', sell: 26, isle: 'amber' }, starf: { n: 'Starfish', sell: 22, isle: 'shell' }, coral: { n: 'Coral', sell: 28, isle: 'shell' }, pearl: { n: 'Pearl', sell: 95, isle: 'shell' }, cone: { n: 'Pine cone', sell: 14, isle: 'frost' }, snowd: { n: 'Snowdrop', sell: 26, isle: 'frost' }, icec: { n: 'Ice crystal', sell: 42, isle: 'frost' } };
export const EXTRA = { apple: { n: 'Apple', sell: 7 }, shell: { n: 'Shell', sell: 18 }, ...FOUND, ...FISH, ...MEALS, ...BUGS };
export { FISH, MEALS, BUGS, GEMS };
/** every fish can go on the grill. Hidden from lists on purpose, so they are not recipes or book pages, but looking one up by name works */
for (const k in FISH) { if (FISH[k].pal) continue; /* nobody grills a samurai panda */ const q = { n: 'Grilled ' + FISH[k].n.toLowerCase(), of: { [k]: 1 }, grill: k, get sell() { return Math.max(1, Math.round(FISH[k].sell * 1.1)); } }; for (const o of [MEALS, EXTRA]) Object.defineProperty(o, 'gr_' + k, { value: q }); }
export const grilled = s => Object.keys(s.crops).filter(k => (k.startsWith('gr_') || k.startsWith('dx_')) && EXTRA[k]);
/** it rains for about three hours now and then, the same for everyone */
export const rainAt = t => hash(Math.floor(t / 10800e3), 77) < .2;
/** last: what you caught just now. The same fish again is a lot less likely. On the daily islands, fish from the open sky swim along */
/** every daily island has its own fish, and only two kinds from the open sky come by */ export const skyFish = m => { const L = Object.keys(FISH).filter(k => FISH[k].isle === '~'), i = hash(m.length * 7 + m.charCodeAt(0), m.charCodeAt(2) || 3) * L.length | 0; return [L[i], L[(i + 2) % L.length]]; };
/** how special a fish is, from how often it bites: 0 common to 3 legendary */ export const RARITY = ['Common', 'Uncommon', 'Very rare', 'Legendary'], rarity = k => { const f = FISH[k]; return !f ? -1 : f.leg ? 3 : f.w <= 5 ? 2 : f.w <= 15 ? 1 : 0; };
export const fishFor = (night, rain, r, isle, last = []) => { const a = Object.entries(FISH).filter(([k, f]) => (f.isle === isle || f.isle === '*' || isle === 'vil' && !f.isle || f.isle === '~' && FISH['f' + isle] && skyFish(isle).includes(k)) && (!f.night || night) && (!f.rain || rain)).map(([k, f]) => [k, { w: f.w * (isle === 'vil' && !f.isle ? .4 : 1) * [1, .3, .12][Math.min(2, last.filter(q => q === k).length)] }]); /* a legend bites once in so many throws, no matter how many other fish there are */ const all = a.reduce((n, [k, f]) => n + (FISH[k].leg ? 0 : f.w), 0); for (const [k, f] of a) if (FISH[k].leg) f.w = all / FISH[k].one * (isle === 'vil' && !FISH[k].isle ? .4 : 1); let q = r * a.reduce((n, [, f]) => n + f.w, 0); for (const [k, f] of a) if ((q -= f.w) <= 0) return k; return a[0][0]; };
export const STAIRS = { coins: 220, wood: 12, stone: 8 };
/** what each of the four building steps of a bridge needs. You can bring it bit by bit */
export const BRIDGE = { amber: [{ wood: 10, stone: 6 }, { wood: 14, acorn: 6 }, { wood: 10, nut: 8, coins: 200 }, { stone: 10, shroom: 3, acorn: 6 }], shell: [{ wood: 12, stone: 10 }, { wood: 18, shell: 6 }, { wood: 14, starf: 6, coins: 350 }, { stone: 12, coral: 4, shell: 6 }], frost: [{ wood: 14, stone: 14 }, { wood: 20, cone: 8 }, { wood: 16, snowd: 6, coins: 500 }, { stone: 16, icec: 4, cone: 6 }], gem: [{ wood: 14, stone: 18 }, { wood: 20, g_quartz: 5 }, { wood: 16, g_rosequ: 4, coins: 450 }, { stone: 20, g_amet: 3, g_leaff: 2 }] };
export const STEPS = ['Set the beams', 'Lay the planks', 'Tie the ropes', 'Hang the lanterns'];
export const GOALS = [
  ['plant', 1, 'Plant a seed in the garden', 10], ['water', 1, 'Water a plant', 10], ['find', 3, 'Pick up 3 things from the ground', 15], ['apple', 1, 'Shake an apple tree', 10], ['sell', 1, 'Sell something at the shop', 15], ['harvest', 4, 'Harvest 4 plants', 30], ['build', 1, 'Buy another garden bed', 40], ['yard', 3, 'Decorate outside with 3 things', 30], ['furn', 1, 'Buy something for the house', 30], ['mail', 1, 'Help someone who sent a letter', 40], ['fish', 1, 'Catch a fish from the dock', 30], ['cook', 1, 'Cook something in the kitchen', 40], ['stairs', 1, 'Ask Barnaby in the village for a bedroom', 60], ['gift', 1, 'Give a spirit a flower at night', 40], ['build', 3, 'Have 4 garden beds', 120], ['harvest', 40, 'Harvest 40 plants', 150], ['gift', 12, 'Give the spirits 12 flowers', 200], ['fly', 1, 'Fly to a new island with Rusty', 60], ['want', 3, 'Bring 3 things to island friends', 150], ['bridge', 1, 'Finish a bridge to another island', 300], ['fly', 3, 'Visit all three islands', 300], ['bridge', 3, 'Finish all three bridges', 1000], ['pet', 1, 'Make friends with a wild pet', 60], ['drift', 1, 'Open a chest on a daily island', 60], ['drift', 7, 'Open chests on 7 daily islands', 400], ['drift', 31, 'Open 31 daily chests', 2000], ['game', 3, 'Play 3 games in Merryport', 100], ['show', 1, 'Enter a pet in the pet show', 100], ['bug', 5, 'Catch 5 bugs', 60], ['days', 5, 'Finish 5 daily lists', 300], ['room', 1, 'Add a new room to the house', 100], ['room', 4, 'Add 4 new rooms', 500], ['room', 7, 'Build every room in the house', 1500], ['dig', 1, 'Dig up something in the dungeon', 60], ['donate', 1, 'Give something to the museum', 60], ['donate', 20, 'Give 20 things to the museum', 500], ['dig', 40, 'Dig up 40 things', 400], ['donate', 60, 'Give 60 things to the museum', 2000]];
export const fresh = () => ({ v: 2, yard: START_YARD.map(([id, k, x, y]) => ({ id, k, x, y })), paths: {}, coins: 30, wood: 2, stone: 0, nb: 1, cents: 1, mine: {}, box: { seeds: {}, crops: {}, bag: {} }, seeds: {}, crops: {}, plots: {}, up: 0, book: {}, wall: { home: 0, bed: 1 }, floor: { home: 0, bed: 0 }, own: { w0: 1, w1: 1, f0: 1 }, bag: {}, furn: [...START.map((f, i) => ({ id: 's' + i, k: f[0], m: f[1], x: f[2], y: f[3] })), ...WALLED()], wallv: 1, found: {}, apples: {}, mail: {}, fr: {}, did: {}, goal: 0, n: 0, isles: {}, want: {}, bridge: {}, pets: [], chest: {}, wild: {}, town: {}, rec: {}, today: {}, house: {}, size: {}, grow: {} });
/** the pictures and the kitchen shelf that used to be part of the walls */
export const WALLED = () => [['wpmead', 'home', 95, 46], ['wplove', 'home', 121, 51], ['wpshelf', 'home', 268, 64], ['wpnight', 'bed', 259, 49], ['wplove', 'bed', 287, 51]].map(([k, m, x, y], i) => ({ id: 'wp' + i, k, m, x, y }));
const START = [['rugr', 'home', 100, 222], ['counter', 'home', 268, 102], ['sofa', 'home', 100, 176], ['tea', 'home', 100, 212], ['dine', 'home', 252, 208], ['chair', 'home', 206, 212], ['chair', 'home', 298, 212], ['cat', 'home', 170, 138], ['fern', 'home', 38, 270],
  ['rugb', 'bed', 190, 234], ['bed', 'bed', 190, 176], ['night', 'bed', 128, 132], ['boxes', 'bed', 288, 240], ['boxes', 'bed', 62, 236]];
export const dayOf = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
/** 0 by day, 1 at night, in between at sunrise and sunset */
export const nightAt = h => h >= 20.2 || h < 5.2 ? 1 : h >= 18.2 ? (h - 18.2) / 2 : h < 7.2 ? 1 - (h - 5.2) / 2 : 0;
/** 0 new moon, .5 full moon */
export const moonAt = t => ((t / 86400e3 - 10962.76) / 29.530588 % 1 + 1) % 1;
export const moonName = p => ['New moon', 'Young crescent', 'First quarter', 'Almost full', 'Full moon', 'Just past full', 'Last quarter', 'Old crescent'][Math.round(p * 8) % 8];
/** rooms you can add to the house. from: the room whose boarded-up door leads there. gives: what it starts with, [furniture, x, y] */
export const PLANS = [
  { id: 'kitchen', n: 'Kitchen', from: 'home', how: 'flat', pic: 'stove', c: { coins: 350, wood: 15, stone: 10 }, say: 'A room next to the living room, just for cooking.' },
  { id: 'green', n: 'Greenhouse', from: 'home', how: 'flat', pic: 'lemon', c: { coins: 600, wood: 20, stone: 20 }, say: 'Glass walls. Plants in here grow faster. Two indoor planters are included!' },
  { id: 'cellar', n: 'Cellar', from: 'kitchen', how: 'down', pic: 'barrel', c: { coins: 600, wood: 15, stone: 30 }, say: 'Down the stairs from the kitchen. Cool, quiet and secret.' },
  { id: 'bath', n: 'Bathroom', from: 'bed', how: 'flat', pic: 'tub', c: { coins: 400, wood: 15, stone: 15 }, say: 'Right next to the bedroom. Bring your own rubber duck.' },
  { id: 'attic', n: 'Attic', from: 'bed', how: 'up', pic: 'starl', c: { coins: 700, wood: 25, stone: 15 }, say: 'Way up under the leaves, with a round window.' },
  { id: 'lib', n: 'Reading room', from: 'attic', how: 'flat', pic: 'shelf', c: { coins: 900, wood: 35, stone: 15 }, say: 'The quietest spot in the whole tree.' },
  { id: 'play', n: 'Playroom', from: 'cellar', how: 'flat', pic: 'piano', c: { coins: 1000, wood: 35, stone: 25 }, say: 'For games, music and being silly.' }];
/** more space for a room you already have, twice at most */
/** making an island bigger: the home island, and the four with a bridge */
export const GROW = { out: [{ coins: 1500, wood: 40, stone: 30 }, { coins: 3500, wood: 80, stone: 60 }, { coins: 7500, wood: 150, stone: 120 }], isle: [{ coins: 1000, wood: 30, stone: 25 }, { coins: 2500, wood: 60, stone: 50 }, { coins: 5000, wood: 110, stone: 90 }] };
export const BIGGER = [{ coins: 300, wood: 12, stone: 8 }, { coins: 800, wood: 25, stone: 20 }];
/* b: how far the windmill was when it was planted */
export const growMs = p => (p.g ? .7 : 1) * (p.m === 'quick' ? .67 : 1) * (1 - .05 * Math.min(5, p.b || 0)) * CROPS[p.k].h * HOUR * (1 - .2 * Math.min(3, Object.keys(p.w || {}).length));
export const leftMs = (p, now) => Math.max(0, p.t + growMs(p) - now);
export const stageOf = (p, now) => { const f = (now - p.t) / growMs(p); return f >= 1 ? 3 : f > .6 ? 2 : f > .22 ? 1 : 0; };
export const when = ms => { const m = Math.ceil(ms / 60e3); return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${Math.floor(m / 1440)} day${m >= 2880 ? 's' : ''}${m % 1440 >= 60 ? ` ${Math.floor(m % 1440 / 60)} h` : ''}`; };
/** each new garden bed costs a bit more */
export const bedCost = n => ({ coins: 200 * n, wood: 8 + n * 7, stone: n > 1 ? n * 6 : 0 });
/** older islands had fixed scenery. Keep their beds and plants, and start the rest plain */
/** what everyone has in their bag on the first day */
export const START_SEEDS = { radish: 4, carrot: 2 };
export { START_BAG };
export const upgrade = s => { if (s.yard) return s; const f = fresh(), old = { b: ['bed4', 240, 566], c: ['bed3', 534, 528], d: ['bed3', 534, 582] }, n = { ...s, v: 2, yard: f.yard, paths: {}, bag: { ...s.bag } }; for (const k in old) if (s.beds?.[k]) n.yard.push({ id: k, k: old[k][0], x: old[k][1], y: old[k][2] }); for (const k in START_BAG) n.bag[k] = (n.bag[k] || 0) + START_BAG[k]; if (s.apples) n.apples = { t1: s.apples[1], t2: s.apples[2] }; if (n.goal > 9) n.goal += 3; else if (n.goal > 6) n.goal++; delete n.beds; return n; };

/* the café: how big it is by how many guests it had, back when it grew by itself, and what every size costs now */
export const cafeLevel = n => [6, 18, 45, 100].filter(q => n >= q).length, CAFEUP = [null, { coins: 500, wood: 30, stone: 15 }, { coins: 1500, wood: 60, stone: 40 }, { coins: 3500, wood: 110, stone: 75 }, { coins: 7000, wood: 170, stone: 120 }, { coins: 12000, wood: 250, stone: 180 }];
