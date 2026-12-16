const revision = "bkySngQS81ORupkqMhdgUSg137nN1hR3FSF8d8V7qhE=";
const files = [["app-icon.png","sha256-hStlFkEBtvdCLKyv7G+YC6ikQBfSuHMAuOU9xLZl0LM="],["app-identity.js","sha256-YYITCbwFQLP8AKHibmGQIQNxYPlrtgZXh+XAXDCKvnE="],["app-support.js","sha256-tZrGy+9fjhk8ROBKn+/fuX2AhZsZGTqkLD2tfD9IuYM="],["app.js","sha256-I8q3knmmVN2S/Tck1Ml++SqaRjx+GYqUFxzPG89m4xM="],["app.webmanifest","sha256-fuOUB1CXwLIl4GulXtQUW5ZGshlCe7kNf6BWPXP/BYI="],["index.html","sha256-ZfJB0abF9OLaB1PGqoHVvSwIr+VPJQyEJAKeKX+0qpg="],["md-host.js","sha256-i5zvK7xNy8gJXESU9+2o6HlJTGk3hwZmB6GAnCqw6ic="],["mdedit.js","sha256-I/8EdDjvRxynRj6svveoea9GOvRW12DqdDTy0YVS7RY="],["mdedit.wasm","sha256-GKkYbkGMlXv4uJrFi/X9rDtYPYc3RZ/O00RQ4c3qy44="],["notices.txt","sha256-Tls6YD2f8sGliRP2aaXKgeu+KAWTo9RRWBU4RNY2jiw="],["spelling-NOTICE.txt","sha256-lZnhsN/wJcFbt2/9A1wjdnJdhsYxis2fV84Oha9mHiI="]];
const singleDocument = false;
// bundle.mjs prepends the file digests and revision. Keep installations
// independent even when an origin hosts several apps in adjacent folders.
const prefix = 'x2c:' + encodeURIComponent(self.registration.scope) + ':';
const cacheName = prefix + revision;
const resources = new Map(files.map(([name, digest]) =>
  [new URL(name, self.registration.scope).href, digest]));

self.oninstall = event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  // A partial upload must not replace a working offline copy.
  await cache.addAll(Array.from(resources, ([url, integrity]) =>
    new Request(url, {cache:'reload', integrity})));
  // An embedded program needs no more files. A multi-file viewer can
  // still start workers, so keep its matching files until it closes.
  if (singleDocument) await self.skipWaiting();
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
  target.hash = '';
  if (target.href === self.registration.scope) target.pathname += 'index.html';
  if (!resources.has(target.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(target.href) || fetch(event.request);
  })());
};
