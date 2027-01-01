// The calendar of the village: what is on, and when. The notifications read it too.
const dateOf = d => new Date(Math.floor(d / 1e4), Math.floor(d / 100) % 100 - 1, d % 100, 12);
/** what happens on a day: 'cook', 'lamp' or nothing */
export const fest = day => { const d = dateOf(day); if (d.getDay() !== 6) return ''; return Math.floor(d.getTime() / 6048e5) % 2 ? 'cook' : 'lamp'; };
/** what there is, how big the town has to be (see NEED in city.js), and how many houses that is */
export const EVENTS = { dance: ['Dance contest', 1, 4, 'Look for the stage!'], pie: ['Pie eating contest', 2, 8, 'Look for the long table!'], fire: ['Fireworks night', 3, 13, 'Tonight, when it gets dark!'] };
/** what is on today. Every kind you already have takes its turn */
export const eventOn = (day, size) => { const d = dateOf(day), w = d.getDay(); if (w !== 0 && w !== 3) return ''; const L = Object.keys(EVENTS).filter(k => size >= EVENTS[k][1]); if (!L.length) return ''; const n = Math.floor((d.getTime() / 864e5 + 4) / 7) * 2 + (w === 3 ? 1 : 0); return L[n % L.length]; };
/** the message for a phone: [title, text, only from this hour on] */
export const eventNews = (day, size, folk) => ({ dance: ['Dance contest today!', 'The judges are waiting at the stage in the village.'], pie: ['Pie eating contest today!', 'Come hungry. The long table in the village is ready.'], fire: ['Fireworks night!', 'It’s getting dark in the village. Come and light one.', 17], cook: ['Cooking contest today!', 'The judges want to taste something you made.'], lamp: ['Lantern night!', 'Make a wish in the village and let it fly.', 17] })[eventOn(day, size) || (folk ? fest(day) : '')];
