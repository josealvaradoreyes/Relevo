// Guarda la app para que abra sin internet. Los datos no pasan por aquí: los maneja la app.
const VERSION = 'relevo-880c6cf4e2';
const PIEZAS = ['./', 'index.html', 'app.js', 'app.css', 'manifest.webmanifest', 'paytone.woff2', 'rubik.woff2', 'icono-192.png', 'apple-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(PIEZAS.map(p => new Request(p, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('relevo-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname) || u.pathname.endsWith('.apk')) return;
  // Primero la red, para tener siempre lo último; si no hay, lo guardado.
  const pag = e.request.mode === 'navigate';
  e.respondWith((async () => {
    const c = await caches.open(VERSION), guardado = () => c.match(pag ? 'index.html' : e.request, { ignoreSearch: true });
    try {
      const r = await Promise.race([fetch(e.request), new Promise((_, no) => setTimeout(() => no(new Error('lento')), 4000))]);
      if (r.ok) { c.put(pag ? 'index.html' : e.request, r.clone()); return r; }
      return (await guardado()) || r;
    } catch { return (await guardado()) || fetch(e.request); }
  })());
});
