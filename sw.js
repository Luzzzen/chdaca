// Abre al instante desde la copia guardada (también sin señal) y la actualiza de fondo.
// Una versión nueva de la página se ve la segunda vez que se abre.
const CACHE = 'chdaca-v1';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('chdaca-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const clave = r.mode === 'navigate' ? './' : r;
  const red = fetch(r.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(clave, res.clone());
    return res;
  });
  e.waitUntil(red.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(clave)).then(m => m || red));
});
