// Sube este número cada vez que publiques cambios
const V = 'lumbre-11', FILES = ['./', 'css/app.css', 'js/app.js', 'js/util.js', 'js/store.js', 'js/ui.js', 'js/dust.js', 'js/vision.js', 'js/hoy.js', 'js/forms.js', 'js/apuntar.js', 'js/habitos.js', 'js/tareas.js', 'js/metas.js', 'js/diario.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lumbre-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Primero la red, para recibir mejoras; sin conexión, la copia guardada
  const copia = () => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : undefined));
  // Si el servidor falla, también vale la copia
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(async r => (r.status === 401 || r.status === 429 || r.status >= 500) ? (await copia()) || r : r, async () => (await copia()) || Response.error()));
});
