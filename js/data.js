// Numbers and names: what grows, what it costs, what the goals are.
export const HOUR = 3600e3;
export const CROPS = {
  radish: { n: 'Radish', h: 1, seed: 4, sell: 11 }, carrot: { n: 'Carrot', h: 3, seed: 9, sell: 25 }, berry: { n: 'Strawberry', h: 5, seed: 16, sell: 44 }, sun: { n: 'Sunflower', h: 8, seed: 24, sell: 68 }, pumpkin: { n: 'Pumpkin', h: 24, seed: 55, sell: 170 },
  bell: { n: 'Moonbell', h: 6, seed: 26, sell: 74, moon: 1 }, lily: { n: 'Dream lily', h: 12, seed: 48, sell: 140, moon: 1 }, star: { n: 'Starflower', h: 48, seed: 0, sell: 460, moon: 1 } };
export const EXTRA = { apple: { n: 'Apple', sell: 7 }, shell: { n: 'Shell', sell: 18 } };
export const STAIRS = { coins: 220, wood: 12, stone: 8 };
export const GOALS = [
  ['plant', 1, 'Plant a seed in the garden', 10], ['water', 1, 'Water a plant', 10], ['find', 3, 'Pick up 3 things from the ground', 15], ['apple', 1, 'Shake an apple tree', 10], ['sell', 1, 'Sell something at the shop', 15], ['harvest', 4, 'Harvest 4 plants', 30], ['build', 1, 'Build another garden bed', 40], ['furn', 1, 'Buy something for the house', 30], ['mail', 1, 'Help someone who sent a letter', 40], ['stairs', 1, 'Fix the stairs in the house', 60], ['gift', 1, 'Give a spirit a flower at night', 40], ['build', 3, 'Build every garden bed', 120], ['harvest', 40, 'Harvest 40 plants', 150], ['gift', 12, 'Give the spirits 12 flowers', 200]];
export const fresh = () => ({ v: 1, coins: 30, wood: 2, stone: 0, seeds: { radish: 4, carrot: 2 }, crops: {}, beds: { a: 1 }, plots: {}, up: 0, bag: {}, furn: START.map((f, i) => ({ id: 's' + i, k: f[0], m: f[1], x: f[2], y: f[3] })), found: {}, apples: {}, mail: {}, fr: {}, did: {}, goal: 0, n: 0 });
const START = [['rugr', 'home', 100, 222], ['counter', 'home', 268, 102], ['sofa', 'home', 100, 176], ['tea', 'home', 100, 212], ['dine', 'home', 252, 208], ['chair', 'home', 206, 212], ['chair', 'home', 298, 212], ['cat', 'home', 170, 138], ['fern', 'home', 38, 270],
  ['rugb', 'bed', 190, 234], ['bed', 'bed', 190, 176], ['night', 'bed', 128, 132], ['boxes', 'bed', 288, 240], ['boxes', 'bed', 62, 236]];
export const dayOf = t => { const d = new Date(t); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
/** 0 by day, 1 at night, in between at sunrise and sunset */
export const nightAt = h => h >= 20.2 || h < 5.2 ? 1 : h >= 18.2 ? (h - 18.2) / 2 : h < 7.2 ? 1 - (h - 5.2) / 2 : 0;
/** 0 new moon, .5 full moon */
export const moonAt = t => ((t / 86400e3 - 10962.76) / 29.530588 % 1 + 1) % 1;
export const moonName = p => ['New moon', 'Young crescent', 'First quarter', 'Almost full', 'Full moon', 'Just past full', 'Last quarter', 'Old crescent'][Math.round(p * 8) % 8];
export const growMs = p => CROPS[p.k].h * HOUR * (1 - .2 * Math.min(2, Object.keys(p.w || {}).length));
export const leftMs = (p, now) => Math.max(0, p.t + growMs(p) - now);
export const stageOf = (p, now) => { const f = (now - p.t) / growMs(p); return f >= 1 ? 3 : f > .6 ? 2 : f > .22 ? 1 : 0; };
export const when = ms => { const m = Math.ceil(ms / 60e3); return m < 60 ? `${m} min` : m < 1440 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${Math.floor(m / 1440)} day${m >= 2880 ? 's' : ''}${m % 1440 >= 60 ? ` ${Math.floor(m % 1440 / 60)} h` : ''}`; };
