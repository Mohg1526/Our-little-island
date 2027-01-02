// The crazy ones: who they are, where they live and what they are worth. The pictures are in leg1 to leg4.
import { LEG1 } from './leg1.js';
import { LEG2 } from './leg2.js';
import { LEG3 } from './leg3.js';
import { LEG4 } from './leg4.js';
/* key: name, where, one in how many throws, coins, usual length in cm, what you say, when (n: only at night, r: only in the rain) */
const T = {
  turtle: ['Island turtle', '', 1500, 2000, 210, 'Somebody LIVES on it! Sorry! Sorry!'], thunder: ['Thunder eel', '', 1500, 1800, 190, 'My hair! MY HAIR!', 'r'],
  clockshark: ['Clockwork shark', 'vil', 1500, 2200, 200, 'Tick, tock, CHOMP.'], captain: ['Ghost captain', 'vil', 1500, 2400, 200, 'Aye aye! Please don’t haunt me!', 'n'],
  pumpkraken: ['Pumpkin kraken', 'amber', 1500, 2200, 190, 'That’s the last time I plant pumpkins by the pond.', 'n'], ninetail: ['Nine-tail', 'amber', 1500, 2400, 180, 'One tail, two tails... wait, hold still!'],
  kraken: ['The Kraken', 'shell', 1500, 3000, 230, 'Let go of the chest. Let go of ME.'], megalodon: ['Megalodon', 'shell', 1500, 2800, 230, 'We’re gonna need a bigger EVERYTHING.'],
  wyvern: ['Ice wyvern', 'frost', 1500, 2800, 200, 'It sneezed. Now my eyebrows are ice.'], yeticrab: ['Yeti crab', 'frost', 1500, 2200, 180, 'So fluffy! So pinchy!'],
  lavagolem: ['Lava golem', 'gem', 1500, 2800, 210, 'Hot hot hot hot HOT!'], voidserpent: ['Void serpent', 'gem', 1500, 3000, 220, 'I looked into its eyes and saw space. All three of them.'],
  spacewhale: ['Space whale', '*', 5000, 5000, 240, 'There are whole planets in there!'],
  candy: ['Candy leviathan', 'candy', 500, 1500, 190, 'Don’t lick it. Don’t lick it. ...It’s strawberry.'], glow: ['Mushroom giant', 'glow', 500, 1500, 180, 'I don’t think I should eat this one.'], cloud: ['Thunderhead', 'cloud', 500, 1500, 180, 'Somebody woke up on the wrong side of the sky.'], dune: ['Mummy shark', 'dune', 500, 1800, 190, 'It’s been asleep for four thousand years. Oops.'],
  bloom: ['Petal phoenix', 'bloom', 500, 1600, 180, 'It smells like spring!'], ember: ['Cerberus', 'ember', 500, 2000, 190, 'Who’s a good boy? Who’s a good boy? And who’s a good boy?'], bambo: ['Samurai panda', 'bambo', 500, 1800, 170, 'He bowed. So I bowed. He won’t stop bowing.'], gemis: ['Crystal hydra', 'gemis', 500, 1800, 190, 'They’re arguing about who bit the hook.'],
  honey: ['Honey bear king', 'honey', 500, 1500, 180, 'I’m stuck to him. Help.'], ruin: ['Stone guardian', 'ruin', 500, 1800, 190, 'I think I just broke a very old rule.'], teais: ['Teapot monster', 'teais', 500, 1500, 170, 'One lump or two? ...It said ALL the lumps.'], toyis: ['Wind-up robot', 'toyis', 500, 1600, 180, 'BEEP BOOP to you too!'],
  starr: ['Alien visitor', 'starr', 500, 2000, 190, 'Take me to your leader! Wait, that’s their line.'], nesty: ['Griffin', 'nesty', 500, 1800, 190, 'Half lion, half eagle, all attitude.'], spook: ['The Reaper', 'spook', 500, 2000, 190, 'He says it’s not my time yet. Phew.'], merry: ['Evil snowman', 'merry', 500, 1600, 180, 'He does NOT want to build a snowman.'],
  rainb: ['Rainbow unicorn', 'rainb', 500, 1800, 190, 'I KNEW they were real!'], berri: ['Jam monster', 'berri', 500, 1500, 170, 'I’m never making toast again.'], jungl: ['Feathered serpent', 'jungl', 500, 1800, 200, 'So many feathers, and it still can’t fly!'], music: ['Boombox beast', 'music', 500, 1500, 180, 'WHAT? I CAN’T HEAR YOU!'],
  story: ['Spell book', 'story', 500, 1600, 170, 'It wants to read ME a story. I’m scared.'], tulip: ['Windmill giant', 'tulip', 500, 1500, 200, 'Careful with the arms! All six of them!'], reefy: ['Lost diver', 'reefy', 500, 1800, 180, 'Hello? Is somebody still in there?'], auror: ['Aurora wolf', 'auror', 500, 2000, 190, 'It howled, and the whole sky lit up.'],
  laven: ['Dream moth', 'laven', 500, 1600, 180, 'I suddenly feel so... sleepy... zzz.'], citru: ['Lemonade genie', 'citru', 500, 1600, 170, 'Three wishes! I wish for lemonade. ...Oh.'], clock: ['Time eater', 'clock', 500, 1800, 190, 'Was I here yesterday? Or tomorrow?'], jello: ['Slime king', 'jello', 500, 1500, 180, 'He’s wearing a crown, so I have to be polite.'],
  party: ['Wild piñata', 'party', 500, 1500, 180, 'Nobody get the stick. It can hear us.'], dinoo: ['Bone rex', 'dinoo', 500, 2000, 210, 'You need a snack. And some skin.'], wooly: ['Yarn monster', 'wooly', 500, 1500, 170, 'Somebody knitted this. On purpose.'], towny: ['Lighthouse crab', 'towny', 500, 1800, 190, 'It’s very bright. In every way.'],
};
export const ART = { ...LEG4 }, CRAZY = {}, PAY = {}, SAY = {};
const DRAW = { ...LEG1, ...LEG2, ...LEG3 };
for (const [k, [n, isle, one, pay, cm, say, when]] of Object.entries(T)) { const id = 'lg_' + k; CRAZY[id] = { n, sell: pay, c: '#8c6ce0', b: '#ffe89c', w: .2, sp: '#ffe89c', leg: 1, pal: 1, wide: 1, one, cm, ...(isle ? { isle } : {}), ...(when === 'n' ? { night: 1 } : when === 'r' ? { rain: 1 } : {}) }; PAY[id] = pay; SAY[id] = say; ART[id] = DRAW[k]; }
