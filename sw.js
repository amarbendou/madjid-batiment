// Service worker : l'application fonctionne hors ligne une fois ouverte une fois.
// Avec du réseau : toujours la dernière version publiée. Sans réseau (ou réseau trop lent) : la copie gardée.
const VERSION = '20261211-215455';
const CACHE = 'madjid-' + VERSION;
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'db.js', 'draw.js', 'pdf.js', 'pwa.js',
  'jspdf.umd.min.js', 'jspdf.plugin.autotable.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  // cache: 'reload' = ignore le cache HTTP du navigateur (GitHub Pages garde les fichiers 10 min).
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const net = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    // Réseau d'abord, mais au bout de 4 s sur le chantier on sert la copie gardée.
    const timeout = new Promise(r => setTimeout(r, 4000));
    try {
      const res = await Promise.race([net, timeout]);
      if (res) return res;
    } catch (err) { /* hors ligne */ }
    const hit = await cache.match(req, { ignoreSearch: true });
    return hit || net;
  })());
});
