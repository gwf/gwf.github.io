const revision = "uISwomS6Qi+qtrFxWRQR2d/XMFiXHEWuYX5NDZKCgak=";
const files = {"index.html":"sha256-DZxqR8+ZK7VCE6WBIMPQiVA9tJuf2aFQu2v77/mNFfo=","app.webmanifest":"sha256-aTC/SUfEvE3N9moSimhNr6hCqIj8cm1wSUpjf0kkjD4=","icon-192.png":"sha256-kvl4G54CMQOEdpmz4SN3cHolBDS7ZknnO0DjkKqp5t8=","icon-512.png":"sha256-lSCZ0E7rLO1bJyprgk0P71I917zfQhjduW1t3lF4uis="};
// web-app.mjs prepends the file digests and revision. Keep installations
// independent even when an origin hosts several apps in adjacent folders.
const prefix = 'x2c:' + encodeURIComponent(self.registration.scope) + ':';
const cacheName = prefix + revision;
const url = name => new URL(name, self.registration.scope).href;

self.oninstall = event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  // A partial upload must not replace a working offline copy.
  await cache.addAll(Object.entries(files).map(([name, integrity]) =>
    new Request(url(name), {cache:'reload', integrity})));
  // The running document already contains its entire program. Activate
  // the next copy before the user closes and immediately reopens the app.
  await self.skipWaiting();
})());

self.onactivate = event => event.waitUntil((async () => {
  for (const name of await caches.keys())
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  await self.clients.claim();
})());

self.onfetch = event => {
  if (event.request.method !== 'GET') return;
  const target = new URL(event.request.url);
  target.search = '';
  if (target.href === self.registration.scope) target.pathname += 'index.html';
  if (!Object.keys(files).some(name => url(name) === target.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(target.href) || fetch(event.request);
  })());
};
