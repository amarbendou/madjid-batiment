// Version web : enregistre le service worker (hors ligne + installation sur l'écran d'accueil).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  // Quand une nouvelle version vient d'être installée, on recharge une fois pour l'utiliser tout de suite.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' })
    .then(reg => reg.update())
    .catch(() => {});
  // Demande au navigateur de ne pas effacer les données (chantiers, photos).
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
