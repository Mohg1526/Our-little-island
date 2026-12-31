// Shows notifications and opens the game when one is tapped. It deliberately saves nothing, so the game is always up to date.
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => { let d = {}; try { d = e.data.json(); } catch { } e.waitUntil(self.registration.showNotification(d.title || 'Our Little Island', { body: d.body || 'Something is happening on your island.', icon: 'icon/192.png', badge: 'icon/192.png', tag: d.tag || 'island' })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(a => a.length ? a[0].focus() : self.clients.openWindow('./'))); });
