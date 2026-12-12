// Version web : enregistre le service worker (hors ligne + installation sur l'écran d'accueil).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  // Demande au navigateur de ne pas effacer les données (chantiers, photos).
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}
