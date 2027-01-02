// Playing together. One island is one secret code. Everyone with the code shares its world and sees each other move.
import { FIREBASE } from './config.js';
import * as store from './store.js';
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', test = /^(localhost|127\.)/.test(location.hostname) && new URLSearchParams(location.search).has('emu');
let F, db, uid, code = null, stops = [], online = false, last = '', sentAt = 0, offAt = Date.now(), booting = null;
/** everyone else who is on right now: { uid: { n, l, m, x, y, d, p, e } } */
export const others = {};
/* in the dungeon you only see whoever came in with you. q.py says which trip somebody is on; for everybody else the same floor is another place */
let trip = ''; const placed = (m, py) => /^cave\d/.test(m || '') && (py || '') !== trip ? m + '~' : m; export const party = v => { if (v === trip) return; trip = v; for (const k in others) { const q = others[k]; q.m = placed(q.m0 ?? q.m, q.py); } };
export const on = () => !!code, isOnline = () => online, codeNow = () => code;
export const show = c => c.slice(0, 5) + '-' + c.slice(5), tidy = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/0/g, 'O').replace(/1/g, 'I').slice(0, 10);
export const fits = c => /^[A-HJ-NP-Z2-9]{10}$/.test(c);
const make = () => [...crypto.getRandomValues(new Uint32Array(10))].map(n => LETTERS[n % 32]).join('');
let hear = {}; /** hear({ change, came, left, emote }) */ export const listen = h => { hear = h; };

const boot = () => booting ||= (async () => {
  F = await import('./vendor/firebase.js'); const app = F.initializeApp(test ? { ...FIREBASE, databaseURL: 'http://127.0.0.1:9000?ns=demo-isle' } : FIREBASE);
  const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] }); if (test) F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  uid = (await F.signInAnonymously(auth)).user.uid; db = F.getDatabase(app); F.onValue(F.ref(db, '.info/connected'), s => { online = !!s.val(); if (!online) offAt = Date.now(); if (online && code) arrive(); hear.change && hear.change(); });
})().catch(e => { booting = null; throw e; });
const soon = (p, ms = 15000) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow')), ms))]);
const at = p => F.ref(db, `islands/${code}/${p}`);
/** the same change that just ran on this phone, run again on the shared island. If both of you act at once, the second one is worked out from the first. */
const send = f => F.runTransaction(at('world'), cur => { if (cur === null) return null; const s = store.open(cur), r = f(s); return r === false || r === undefined ? undefined : store.pack(s); }).catch(() => { hear.trouble && hear.trouble(); });
/** photos live next to the world, one by one */
export const photo = (id, text) => { if (!code || !db) return Promise.reject(new Error('off')); const r = at('photos/' + id); return text ? F.set(r, text) : F.remove(r); };
const arrive = () => { last = ''; F.onDisconnect(at('live/' + uid)).remove(); };
function open(c) {
  if (code) close(); code = c; for (const k in others) delete others[k]; let first = true;
  return soon(new Promise((yes, no) => {
    stops.push(F.onValue(at('world'), s => { const v = s.val(); if (v === null) return no(new Error('none')); store.apply(store.open(v), c); if (first) { first = false; store.share(send); arrive(); hear.joined && hear.joined(); yes(); } }, no));
    stops.push(F.onValue(at('live'), s => { const v = s.val() || {}; for (const k in others) if (!v[k]) { const o = others[k]; delete others[k]; hear.left && hear.left(o, k); } for (const k in v) { if (k === uid) continue; const q = { py: '', dg: '', ...v[k] }; q.m0 = q.m; q.m = placed(q.m, q.py); let l = null; try { l = JSON.parse(q.l); } catch { } if (!l) continue; const o = others[k], fresh = !o, was = o && o.e; if (o && o.m === q.m) Object.assign(o, { ...q, l, tx: q.x, ty: q.y, x: o.x, y: o.y }); else others[k] = { ...o, ...q, l, tx: q.x, ty: q.y, f: 0 }; if (q.e && !fresh && was !== q.e) hear.emote && hear.emote(others[k], q.e.split(':')[0], q.e.split(':')[1]); if (fresh) hear.came && hear.came(others[k], k); } hear.change && hear.change(); }));
  })).then(() => { stops.push(F.onValue(at('photos'), s => hear.photos && hear.photos(s.val() || {}), () => { })); }).catch(e => { close(); throw e; });
}
function close() { stops.forEach(f => f()); stops = []; if (code && db) { F.onDisconnect(at('live/' + uid)).cancel(); F.remove(at('live/' + uid)).catch(() => { }); } code = null; for (const k in others) delete others[k]; }
export async function start(world) { await soon(boot()); const c = make(); await soon(F.set(F.ref(db, `islands/${c}/world`), store.pack(world))); await open(c); return c; }
export async function join(c) { await soon(boot()); await open(c); }
export const leave = () => { close(); store.share(null); hear.change && hear.change(); };
/** where to send this phone's notifications, or null for none */
export const setPush = v => { if (!code || !db) return Promise.resolve(); const r = at('push/' + uid); return v ? F.set(r, v) : F.remove(r); };
/** a short drop is fine, but after that changes might never reach the shared island */
store.guarded(() => { if (online || Date.now() - offAt < 6000) return true; hear.offline && hear.offline(); return false; });
/** tell the others where you are, at most about eight times a second */
/* 'b' changes now and then, so a dropped connection never leaves you invisible */
export const uid2 = () => uid;
let told = null, folkNow = '', folkSent = '', folkAt = 0; /** where the neighbors are, from the phone that moves them */ export const folk = s => { folkNow = s; };
export function here(p) { if (!code || !online || document.hidden) return; p.b = Math.floor(Date.now() / 12000); const s = JSON.stringify(p), t = Date.now(), v = folkNow !== folkSent && t - folkAt > 600; if (s === last && !v || t - sentAt < 125) return; if (!last) { told = null; folkSent = ''; } const full = !told, o = full ? { ...p } : {}; if (!full) for (const k in p) if (JSON.stringify(p[k]) !== JSON.stringify(told[k])) o[k] = p[k]; if (!full) for (const k in told) if (!(k in p)) o[k] = null; if (v || full && folkNow) { o.vf = folkNow; folkSent = folkNow; folkAt = t; } last = s; sentAt = t; told = JSON.parse(s); (full ? F.set : F.update)(at('live/' + uid), o).catch(() => { last = ''; }); }
document.addEventListener('visibilitychange', () => { if (!code || !db) return; if (document.hidden) F.remove(at('live/' + uid)).catch(() => { }); else last = ''; });
addEventListener('pagehide', () => { if (code && db) F.remove(at('live/' + uid)).catch(() => { }); });
