/* Sign Pals – offline support. Always fetches the latest files when online and keeps a copy for offline use. */
const VERSION = 'sign-pals-v27';
const FILES = ['./', './index.html', './css/app.css', './manifest.webmanifest', './vendor/three.min.js', './vendor/fonts/fredoka.woff2', './vendor/fonts/nunito.woff2', './js/skeleton.js', './js/solver.js', './js/words.js', './js/characters.js', './js/stage.js', './js/signs-compiled.js', './js/personal.js', './js/app.js', './js/games.js', './js/config.js', './js/sync.js', './vendor/qrcode.js', './icons/icon-192.png', './icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Network first, so a reload always shows the latest version; the cache is only used offline.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
