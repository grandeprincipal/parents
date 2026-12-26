/* Grande Montessori · Parents: news on the parent's phone (Version 62, events: Version 68). This small file runs on the phone also when the app is closed.
   The school system sends one locked letter (n, r, b, p or e); the words stand here. Never a child's name, a mark or an amount. It keeps nothing,
   it reads nothing, and it changes no page: it only shows the line and opens the app. */
var WORDS = {
  n: 'New notice from Grande Montessori. Open the app.',
  r: 'A report card is ready. Open the Grande Montessori app.',
  b: 'New school bill from Grande Montessori. Open the app.',
  p: 'New receipt from Grande Montessori. Open the app.',
  e: 'There is a school event tomorrow. Open the Grande Montessori app.'
};
self.addEventListener('install', function () { self.skipWaiting(); });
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
