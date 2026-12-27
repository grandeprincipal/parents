/* Grande Montessori · Parents: news on the parent's phone (Version 62, events: Version 68, holiday reminders: Version 69). This small file runs on the phone also when the app is closed.
   The school system sends one locked letter (n, r, b, p, e, h, t, v or c); the words stand here. Never a child's name, a mark or an amount. It reads
   nothing, and it changes no page: it only shows the line and opens the app. */
var WORDS = {
  n: 'New notice from Grande Montessori. Open the app.',
  r: 'A report card is ready. Open the Grande Montessori app.',
  b: 'New school bill from Grande Montessori. Open the app.',
  p: 'New receipt from Grande Montessori. Open the app.',
  e: 'There is a school event tomorrow. Open the Grande Montessori app.',
  h: 'There is no school soon. Open the Grande Montessori app to see the day.',
  t: 'No school tomorrow. Open the Grande Montessori app.',
  v: 'A school event comes soon. Open the Grande Montessori app.',
  c: 'A school date has changed. Open the Grande Montessori app.'
};
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(fetch('./').then(function (r) { if (!r.ok || r.redirected) return; return caches.open('gm-parents-page').then(function (k) { return k.put(new URL(self.registration.scope).pathname, r); }); }).catch(function () {})); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var k = ''; try { k = e.data ? e.data.text() : ''; } catch (x) { k = ''; }
  if (!Object.prototype.hasOwnProperty.call(WORDS, k)) k = 'n';
  e.waitUntil(self.registration.showNotification('Grande Montessori', { body: WORDS[k], icon: 'icon-192.png', badge: 'sign-96.png', tag: 'gm-' + k, renotify: true, lang: 'en' }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (L) {
    for (var i = 0; i < L.length; i++) if (L[i].url.indexOf(self.registration.scope) === 0 && 'focus' in L[i]) { try { L[i].postMessage('gm-news'); } catch (x) {} return L[i].focus(); }
    return self.clients.openWindow ? self.clients.openWindow('./') : null;
  }));
});

/* Version 71 (27 Dec 2026): the first page (the address page of the parent app) also stands on this phone. The newest one is asked for each time; when no answer came after 1.5 seconds, or there is no
   internet, the one from last time opens, and the newest is put in its place for the next opening. No name, no amount and no answer of the school system is kept here. */
var PAGES = 'gm-parents-page', ROOT = new URL(self.registration.scope).pathname;
self.addEventListener('fetch', function (e) {
  if (e.request.mode !== 'navigate' || e.request.method !== 'GET') return;
  var p = new URL(e.request.url); if (p.origin !== self.location.origin || (p.pathname !== ROOT && p.pathname !== ROOT + 'index.html')) return;
  var net = fetch(ROOT, { cache: 'no-cache' }).then(function (r) {
    if (!r.ok || r.redirected) return r; var c = r.clone();
    return caches.open(PAGES).then(function (k) { return k.put(ROOT, c); }).then(function () { return r; }, function () { return r; });
  });
  e.waitUntil(net.then(function () {}, function () {}));
  e.respondWith(caches.open(PAGES).then(function (k) { return k.match(ROOT); }).catch(function () { return null; }).then(function (old) {
    if (!old) return net;
    return new Promise(function (ok) {
      var done = false, end = function (r) { if (done) return; done = true; clearTimeout(t); ok(r); }, t = setTimeout(function () { end(old); }, 1500);
      net.then(function (r) { end(r.ok ? r : old); }, function () { end(old); });
    });
  }));
});
