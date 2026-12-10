// Keeps a copy of the game so it still opens with no internet.
// Always tries the network first, so updates show up right away.
const CACHE = 'science-bee';
const FILES = ['./', 'questions.json', 'manifest.webmanifest', 'icon.png', 'icon-180.png'];
const key = url => { const u = new URL(url); return u.origin + u.pathname.replace(/index\.html$/, ''); };

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => fetch(f, { cache: 'no-cache' }).then(r => r.ok && c.put(key(r.url), r))))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(key(e.request.url), copy))); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(key(e.request.url))).then(r => r || Response.error())));
});
