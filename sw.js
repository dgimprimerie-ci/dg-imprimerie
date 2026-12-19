// Service worker : permet d'ouvrir l'application même sans connexion.
const VERSION = 'dg-v31';
const FICHIERS = [
  './', './index.html', './styles.css', './app.js', './config.js', './manifest.webmanifest',
  'firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js', 'qrcode.js', './vitrine.html',
  'archivo-latin-400-normal.woff2', 'archivo-latin-500-normal.woff2', 'archivo-latin-600-normal.woff2',
  'archivo-latin-700-normal.woff2', 'archivo-latin-800-normal.woff2', 'archivo-black-latin-400-normal.woff2', 'noto-naskh-arabic-arabic-600-normal.woff2',
  'icon-180.png', 'icon-192.png', 'icon-512.png'
];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Réseau d'abord (pour recevoir les mises à jour), sinon la copie enregistrée.
  e.respondWith(fetch(e.request).then(r => { const copie = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
