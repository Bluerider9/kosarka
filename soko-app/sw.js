// SOKO service worker: samo push obavijesti (bez cachiranja, aplikacija uvijek učitava svježe).
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.naslov || 'SOKO', {
    body: d.tekst || '', tag: d.tag || 'soko', renotify: true,
    icon: 'assets/ikone/soko-192.png', badge: 'assets/ikone/soko-znacka.png', data: { cilj: d.cilj || 'index.php' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL(e.notification.data && e.notification.data.cilj || 'index.php', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    for (var i = 0; i < l.length; i++) { if ('focus' in l[i]) { l[i].navigate(url); return l[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
