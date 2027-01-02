// Every kind of pet is good at something. It helps whoever it walks with, a little more the better friends you are, and only when it isn't hungry.
import { KINDS, levelOf } from './pets.js';
/** n: the name, t: what it does. p: how strong, from 0 to 1 */
const pc = (p, n) => Math.max(1, Math.round(p * n)) + '%';
export const PERKS = {
  fast: { n: 'Quick paws', t: p => `You walk ${pc(p, 10)} faster together`, l: 'makes you a little faster' },
  fish: { n: 'Fish friend', t: p => `Your fishing bubble is bigger, like ${Math.max(1, Math.round(p * 8))} more fishing level${Math.round(p * 8) > 1 ? 's' : ''}`, l: 'helps you fish' },
  farm: { n: 'Green paws', t: p => `${pc(p, 10)} chance of an extra crop when you pick`, l: 'helps in the garden' },
  bug: { n: 'Bug whisperer', t: () => 'Bugs let you come closer before they fly off', l: 'helps you catch bugs' },
  dig: { n: 'Super nose', t: p => `Digs ${pc(p, 50)} more often, and finds treasure more easily`, l: 'digs more than others' },
  brave: { n: 'Brave heart', t: p => `Bites harder in the dungeon, and monsters hurt you ${pc(p, 12)} less`, l: 'is brave in the dungeon' },
  light: { n: 'Night light', t: () => 'Glows in the dark and lights up your way', l: 'glows in the dark' },
  trade: { n: 'Lucky charm', t: p => `You get up to ${pc(p, 6)} more coins when you sell crops and finds`, l: 'brings luck when you sell' },
  chop: { n: 'Strong helper', t: p => `${pc(p, 50)} chance of extra wood or stone when you chop`, l: 'helps you chop' },
  love: { n: 'Charmer', t: p => `${pc(p, 50)} chance that a good talk makes a neighbor like you more`, l: 'makes neighbors smile' },
  learn: { n: 'Clever head', t: p => `You learn your skills ${pc(p, 10)} faster`, l: 'helps you learn' } };
const WHO = { fast: 'Pony,Deer,Snake,Hatchling,Fox', fish: 'Cat,Otter,Penguin,Duck,Octopus,Axolotl,Baby whale,Crab', farm: 'Bunny,Cow,Sheep,Sprout,Snail,Cactus pal', bug: 'Frog,Butterfly fairy,Bumblebee,Hedgehog,Turtle', dig: 'Dog,Pig,Mouse,Raccoon,Mushroom,Hamster', brave: 'Bear,Tiny dragon,T. rex,Triceratops,Sky serpent', light: 'Flame sprite,Phoenix,Star sprite,Ghost,Jellyfish,Bat', trade: 'Panda,Unicorn,Squirrel,Slime', chop: 'Yeti,Rock buddy,Robot,Monkey', love: 'Red panda,Cloud puff,Fuzzball,Parrot', learn: 'Owl,One-eye,Little alien' };
const OF = {}; for (const k in WHO) for (const n of WHO[k].split(',')) OF[n] = k;
export const given = OF;
export const perkOf = l => OF[(KINDS[l.k] || KINDS[0]).n] || 'love';
/** how good it is at it: from 1 of 6 when it's shy, to all of it when it's family */
export const strength = q => (levelOf(q.love || 0) + 1) / 6;
export const hungry = q => Date.now() - (q.fed || 0) > 20 * 3600e3;
/** how much your pet helps with this right now: 0 to 1 */
export const help = (s, me, k) => { const q = me.pet && (s.pets || []).find(w => w.id === me.pet); return q && perkOf(q.l) === k && !hungry(q) ? strength(q) : 0; };
