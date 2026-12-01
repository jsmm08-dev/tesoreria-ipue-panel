/*
 * Panel de Recaudación · service worker
 * Permite instalar el panel como app y abrir su estructura sin conexión. Solo guarda los archivos de la web
 * (este repositorio, que es público): los datos vienen siempre del servicio y no se guardan aquí.
 * Siempre intenta primero la red, para que una versión nueva llegue en cuanto se publica.
 */
const CACHE = 'panel-v2';
const BASE = ['./', 'index.html', 'panel.js?v=2', 'servicio.js?v=2', 'inicio.js?v=1', 'tema.js?v=1', 'instalar.js?v=1',
  'vendor/fuentes.css', 'logo-ipue.png', 'icono-192.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // El servicio de Apps Script y Google van siempre directos, sin pasar por aquí.
  if (e.request.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok && r.type === 'basic') { const copia = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copia)); }
        return r;
      })
      .catch(() => caches.match(e.request).then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
