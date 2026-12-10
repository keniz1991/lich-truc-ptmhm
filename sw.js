const CACHE = 'ptmhm-doctor-type-refined';
const FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png'];
self.addEventListener('install', e => {
 e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
 e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ptmhm-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
 if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
 if (e.request.cache === 'reload' && new URL(e.request.url).pathname.endsWith('/index.html')) {
   e.respondWith(fetch(e.request, {cache:'reload'})); return;
 }
 e.respondWith((async () => {
   const cache = await caches.open(CACHE);
   try {
     const response = await fetch(e.request, {cache: 'no-cache'});
     if (response.ok) {
       try { await cache.put(e.request, response.clone()); } catch (_) {}
       return response;
     }
     return (await cache.match(e.request)) || (e.request.mode === 'navigate' ? await cache.match('./index.html') : undefined) || response;
   } catch (_) {
     return (await cache.match(e.request)) || (e.request.mode === 'navigate' ? await cache.match('./index.html') : undefined) || Response.error();
   }
 })());
});
