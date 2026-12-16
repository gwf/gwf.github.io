const revision = "OfWYa59XCKuuPosnMrH+ZVcWkWlsgisgpRaQlPo5I3I=";
const files = [["app-icon.png","sha256-KwqrmnAh8ED9WD6+tBt5IcgsTG8ictkG8QlbvtEUh7Y="],["app-identity.js","sha256-XM51L4ayTXURXhPwuD7uRc+0a0g5p3s92LwZ2r5KYW8="],["app-support.js","sha256-tZrGy+9fjhk8ROBKn+/fuX2AhZsZGTqkLD2tfD9IuYM="],["app.js","sha256-ZNxdLDyCFKibe6lz6DD9uHHOWrdFnOIEQJoc7XBwPjo="],["app.webmanifest","sha256-U8ChIyWhjnVQEUztzjHgKFLMoBWtFHCKCEWbhXstXSI="],["default-palette.json","sha256-HBzka7JznqXO6LUkqSGJnUXTnlyCA9HQ4k7oU5EM894="],["footer-ui.js","sha256-AivKBY93DGRD72zhTqJpi/kexUsz5/DZR5eAPPOxkpE="],["footer.js","sha256-scoj57r0dHwb6KHHZP2lIxbX1AxFlrM0EJbWSfU0hoA="],["index.html","sha256-2rPY8+5tpQwKZEaq+xGcr8Zu60QjrswxNkju2OVmIYc="],["notices.txt","sha256-tWqqFeuBq7wVq8guL+gUDvDaYSnPdZYR02aRIEooHts="],["project.js","sha256-DAwPTuR4fOHkr75acZrhxXvQmUY0PG1rC/MxwxdIHcQ="],["render.js","sha256-Ce294NMXqJvZzhKz7l9/ulfNF41dxgu496HPymbYPyY="],["share.js","sha256-Y1E73f+tZgI07dT86rqDpT5raqlmySTieGJT1EwTw2s="],["shared-worker.js","sha256-rOi2BLQgLRNaZoZd9Nnd6jHm8Vnw/g1mU1Up9ML5SUA="],["shared.js","sha256-DUptdcpe6yOjnVt+DL7qglssuoZlqJvFWBxApCmkcd4="],["still.html","sha256-JCdcIL0JV9sTZzZxBDVza3jzreaA1LmBvmD2F48ZJmo="]];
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
