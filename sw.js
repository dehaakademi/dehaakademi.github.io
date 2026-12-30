// Yalnız uygulamanın kabuğunu saklar; DEHA sitesi her açılışta internetten güncel gelir.
const KUTU = 'deha-kabuk-1';
const DOSYALAR = ['./', 'manifest.webmanifest', 'simge-180.png', 'simge-192.png', 'simge-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(KUTU).then(k => k.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(l => Promise.all(l.filter(a => a.startsWith('deha-kabuk-') && a !== KUTU).map(a => caches.delete(a))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), kok = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || u.origin !== kok.origin || !u.pathname.startsWith(kok.pathname)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(KUTU).then(k => k.put(e.request, c))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
