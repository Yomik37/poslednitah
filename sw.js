// Apka funguje i bez internetu. Na stejné doméně běží další hry,
// proto se mažou jen staré mezipaměti s předponou téhle apky.
const PREFIX = 'poslednitah-', CACHE = PREFIX + '1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'fonts/latin.woff2', 'fonts/latin-ext.woff2'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(PREFIX) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  // Stránka: nejdřív síť, ať se nové verze ukážou hned. Zbytek: nejdřív mezipaměť.
  if (r.mode === 'navigate') e.respondWith(fetch(r).then(x => {
    if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./', y))); }
    return x;
  }).catch(() => caches.open(CACHE).then(c => c.match('./'))));
  else e.respondWith(caches.open(CACHE).then(c => c.match(r)).then(x => x || fetch(r)));
});
