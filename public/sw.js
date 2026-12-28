// Red primero; si no hay internet o el servidor falla, la última copia. Subir el número de N en cada cambio.
const N = 'turnos-4', L = ['./', 'app.css', 'core.js', 'contenido/basica.js', 'contenido/primero.js', 'contenido/fisio.js', 'contenido/segundo.js', 'contenido/tercero.js', 'contenido/practica.js', 'contenido/consulta.js', 'laminas.js', 'cuerpo.js', 'app.js', 'texto.woff', 'titulo.woff2', 'icono.svg', 'icono-192.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(N).then((c) => c.addAll(L)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('turnos-') && x !== N).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const copia = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(N).then((x) => x.put(e.request, c))); }
    return r.status < 500 ? r : copia().then((g) => g || r);
  }).catch(() => copia().then((r) => r || Response.error())));
});
