// Notifications on this phone. The sending is done by .github/workflows/notify.yml.
import { pushKey, b64 } from './pushkey.js';
import * as net from './net.js';
import { me, saveMe } from './store.js';
export const KINDS = [['plants', 'Plants are ready'], ['notes', 'A message in our mailbox'], ['here', 'Someone is on the island'], ['pets', 'A pet is hungry'], ['town', 'Merryport is in town'], ['event', 'Contests and special days'], ['daily', 'Every day’s island']];
export const prefs = () => ({ plants: 1, notes: 1, here: 1, pets: 1, town: 1, event: 1, daily: 0, ...(me.push?.p || {}) });
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), app = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
/** on, off, island (play together first), home (add to Home Screen first), blocked or none */
export const state = () => !('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window) ? (ios && !app() ? 'home' : 'none') : !net.on() ? 'island' : Notification.permission === 'denied' ? 'blocked' : me.push?.on && Notification.permission === 'granted' ? 'on' : 'off';
const reg = async () => { await navigator.serviceWorker.register('sw.js'); return navigator.serviceWorker.ready; };
const tell = sub => net.setPush(JSON.stringify({ id: me.id, n: (me.look?.name || '').slice(0, 12), s: sub.toJSON(), p: prefs(), z: Intl.DateTimeFormat().resolvedOptions().timeZone, t: Date.now() }));
async function subscribe() { const r = await reg(), code = net.codeNow(), k = (await pushKey(code)).pub; let s = await r.pushManager.getSubscription(); const old = s && s.options?.applicationServerKey; if (s && (me.push?.code !== code || (old && b64(new Uint8Array(old)) !== b64(k)))) { await s.unsubscribe(); s = null; } if (!s) s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: k }); await tell(s); me.push = { ...me.push, on: 1, code }; saveMe(); return r; }
/** must be called from a tap */
export async function turnOn() { if (await Notification.requestPermission() !== 'granted') return false; const r = await subscribe(); await r.showNotification('Our Little Island', { body: 'Notifications are on. See you soon!', icon: 'icon/192.png', tag: 'hello' }); return true; }
export async function turnOff() { me.push = { ...me.push, on: 0 }; saveMe(); await net.setPush(null); const s = await (await reg()).pushManager.getSubscription(); if (s) await s.unsubscribe(); }
export async function choose(k) { me.push = { ...me.push, p: { ...prefs(), [k]: prefs()[k] ? 0 : 1 } }; saveMe(); await subscribe(); }
/** phones change their address now and then, so remind the island each time it connects */
export const refresh = () => { if (state() === 'on') subscribe().catch(() => { }); };
