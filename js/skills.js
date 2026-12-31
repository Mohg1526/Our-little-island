// What you get better at, how much it takes, and what each level gives you. Everyone has their own levels.
export const SKILLS = {
  farm: { n: 'Farming', c: '#7cbc5c', pic: 'carrot', perk: l => `${(l - 1) * 5}% chance of an extra crop when you pick` },
  fish: { n: 'Fishing', c: '#5ca8dc', pic: 'koi', perk: l => l > 1 ? 'A bigger bubble when you fish' : 'Your fishing bubble grows with each level' },
  cook: { n: 'Cooking', c: '#f0903c', pic: 'pie', perk: l => l > 1 ? 'Easier stars, and new recipes' : 'New recipes as you level up' },
  bug: { n: 'Bug catching', c: '#c87cd8', pic: 'b_monar', perk: l => l > 1 ? 'Bugs let you come closer before they fly off' : 'Bugs get less scared with each level' },
  work: { n: 'Chopping and digging', c: '#c89058', pic: 'wood', perk: l => l > 8 ? 'One swing is enough' : l > 4 ? 'Two swings are enough. One at level 9' : 'Fewer swings from level 5' } };
const NEED = [0, 40, 110, 220, 380, 600, 900, 1300, 1800, 2500];
export const TOP = 10;
export const levelOf = x => { let l = 1; while (l < TOP && x >= NEED[l]) l++; return l; };
/** how far into this level: [have, need] */
export const partOf = x => { const l = levelOf(x); return l === TOP ? [1, 1] : [x - NEED[l - 1], NEED[l] - NEED[l - 1]]; };
export const coinsAt = l => 15 * l;
/** a trophy for the house at levels 4, 7 and 10 */
export const trophyAt = (k, l) => ({ 4: 'tr_' + k + 1, 7: 'tr_' + k + 2, 10: 'tr_' + k + 3 })[l];
/** what ordinary things are worth: which skill, how much */
export const WORTH = { plant: ['farm', 3], water: ['farm', 3], harvest: ['farm', 10], grove: ['farm', 8], apple: ['farm', 4], dig: ['work', 12], chop: ['work', 8], break: ['work', 8], find: ['work', 4] };
export const xpOf = (s, id) => s.xp?.[id] || {};
export const lv = (s, id, k) => levelOf(xpOf(s, id)[k] || 0);
export const total = (s, id) => Object.keys(SKILLS).reduce((n, k) => n + lv(s, id, k), 0);
