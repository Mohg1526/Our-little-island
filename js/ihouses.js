// The houses of the island friends, for when they live in the village.
import { YARD } from './yard.js';
import { WILD } from './wild.js';
import { ISLES } from './isles.js';
for (const k of ['amber', 'shell', 'frost']) { const h = ISLES[k].hero[0], o = WILD[h], li = (o.lights || [])[0]; YARD['ih_' + k] = { name: `${ISLES[k].who}’s house`, hw: o.hw, d: o.d, vil: 1, keep: 1, friend: k, ...(li ? { light: [li[0], Math.min(70, li[1]), li[3]] } : {}), get s() { return WILD[h].s; } }; }
