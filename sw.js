// Service worker : l'application fonctionne hors ligne une fois ouverte une fois.
const VERSION = '20261211-211941';
const CACHE = 'madjid-' + VERSION;
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'db.js', 'draw.js', 'pdf.js', 'pwa.js',
  'jspdf.umd.min.js', 'jspdf.plugin.autotable.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
