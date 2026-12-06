// Service worker de la app del móvil (generado al compilar): guarda en el dispositivo TODO el programa para que la app
// abra y funcione sin conexión. No guarda datos: el temario y el progreso viven en el almacenamiento de la app.
const VERSION = '4ccd32f7146f';
const FILES = ["","apple-touch-icon.png","assets/index-BZ4F8bE1.js","assets/index-DIa3PJyn.css","assets/inter-cyrillic-ext-wght-normal-B2xhLi22.woff2","assets/inter-cyrillic-wght-normal-CMZtQduZ.woff2","assets/inter-greek-ext-wght-normal-CGAr0uHJ.woff2","assets/inter-greek-wght-normal-CaVNZxsx.woff2","assets/inter-latin-ext-wght-normal-CFHvXkgd.woff2","assets/inter-latin-wght-normal-C2S99t-D.woff2","assets/inter-vietnamese-wght-normal-CBcvBZtf.woff2","assets/sqlite3-Con_VOcu.wasm","assets/sqlite3-opfs-async-proxy-Ck-yCayi.js","assets/sqlite3-worker1-rI9pESZz.js","favicon.ico","favicon.svg","icon-192.png","icon-512.png","icon-maskable-512.png","index.html","manifest.webmanifest"];
const CACHE = `academia-gc-movil-${VERSION}`;
const BASE = new URL('./', self.location.href).pathname;
const url = (f) => BASE + f;

self.addEventListener('install', (e) => {
  // Cada archivo se pide con la versión en la dirección: así la CDN no puede devolver una mezcla de versiones
  // (por ejemplo, un index.html antiguo que apunte a un programa que ya no está guardado).
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(FILES.map(async (f) => {
      const res = await fetch(`${url(f)}?v=${VERSION}`, { cache: 'reload' });
      if (!res.ok) throw new Error(`${f}: ${res.status}`);
      await c.put(url(f), res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('academia-gc-movil-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(BASE)) return;
  if (req.mode === 'navigate') {
    // Cualquier página de la app: el programa guardado (la app decide qué mostrar). Sin copia, la red.
    e.respondWith(caches.open(CACHE).then((c) => c.match(url('index.html'), { ignoreVary: true, ignoreSearch: true })).then((hit) => hit || fetch(req)));
    return;
  }
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true, ignoreVary: true })).then((hit) => hit || fetch(req)));
});
