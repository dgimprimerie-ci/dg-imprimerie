// Service worker : permet d'ouvrir l'application même sans connexion.
const VERSION = 'dg-v93';
const FICHIERS = [
  './', './index.html', './styles.css', './app.js', './config.js', './manifest.webmanifest',
  'firebase-app-compat.js', 'firebase-auth-compat.js', 'firebase-firestore-compat.js', 'qrcode.js', './vitrine.html',
  'archivo-latin-400-normal.woff2', 'archivo-latin-500-normal.woff2', 'archivo-latin-600-normal.woff2',
  'archivo-latin-700-normal.woff2', 'archivo-latin-800-normal.woff2', 'archivo-black-latin-400-normal.woff2', 'noto-naskh-arabic-arabic-600-normal.woff2',
  'dg-icone-180.png', 'dg-icone-192.png', 'dg-icone-512.png', 'cachet-pdg.webp', 'cachet-admin.webp', 'cachet-caisse.webp'
];
// Les fichiers sont redemandés au serveur (pas de copie périmée du navigateur)
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== 'dg-partage').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Capture ou SMS partagé vers l'application (WhatsApp → DG Imprimerie) : on le garde puis on ouvre les encaissements
  if (e.request.method === 'POST' && url.origin === location.origin && url.searchParams.has('partage')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData(), f = fd.get('fichier'), t = [fd.get('title'), fd.get('text'), fd.get('url')].filter(Boolean).join(' ');
        const c = await caches.open('dg-partage');
        if (f && f.size) await c.put('./partage-fichier', new Response(f, { headers: { 'Content-Type': f.type || 'image/jpeg', 'X-Nom': encodeURIComponent(f.name || 'capture.jpg') } }));
        await c.put('./partage-texte', new Response(t || ''));
      } catch (err) { /* partage illisible */ }
      return Response.redirect('./?partage=ok#/encaissements', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Réseau d'abord (pour recevoir les mises à jour), sinon la copie enregistrée. La page elle-même est toujours revérifiée.
  const req = e.request.mode === 'navigate' ? fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request);
  e.respondWith(req.then(r => { const copie = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copie)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
