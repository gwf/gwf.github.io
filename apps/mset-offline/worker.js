const revision = "u1sFEK9JWdV9MUc49aOuANhn00mzkubCjzb7vVvx8Bs=";
const files = {"index.html":"sha256-BX2AZIc3MfAAItGg2cAr7BCh05m3g65kqCsxVmK1JDE=","app.js":"sha256-tt834POHj9Re0cRnNeD9d/TW52RSzwYQNTi5U8ns7jw=","shared-worker.js":"sha256-bskVO3O/2kXw1EDk9+5OEXQRh9mFMggzkU+ZoBvfqy4=","render.js":"sha256-Ce294NMXqJvZzhKz7l9/ulfNF41dxgu496HPymbYPyY=","notices.txt":"sha256-tWqqFeuBq7wVq8guL+gUDvDaYSnPdZYR02aRIEooHts=","still.html":"sha256-rb32jp18TqNyDokw489KDYNDp1vQUttVyOea4VCz6gE=","shared.js":"sha256-DUptdcpe6yOjnVt+DL7qglssuoZlqJvFWBxApCmkcd4=","footer.js":"sha256-vdPPZjBEa9Siu8c7dZSo0R+IdKY0td8hwP3VoB1+r/4=","share.js":"sha256-dxhoAbM13QTvDlHdkOQMHXN6XN8DDjjf28Iy9Hi61sk=","project.js":"sha256-DAwPTuR4fOHkr75acZrhxXvQmUY0PG1rC/MxwxdIHcQ=","footer-ui.js":"sha256-1X0PPWLw7xh5tAkRNDW2yOUIVNJsDva6rH8NKOBz++w=","default-palette.json":"sha256-HBzka7JznqXO6LUkqSGJnUXTnlyCA9HQ4k7oU5EM894=","app-support.js":"sha256-tZrGy+9fjhk8ROBKn+/fuX2AhZsZGTqkLD2tfD9IuYM=","app-identity.js":"sha256-Bj/PNxg6YOYnj8BhAgEnGthIWC28PcGs8QkGoMdPNwk=","app-icon.png":"sha256-KwqrmnAh8ED9WD6+tBt5IcgsTG8ictkG8QlbvtEUh7Y=","app.webmanifest":"sha256-Zv4Y0ry73kW8M8/S3vjAa9c3P1/ahadlydGDymAk4ug="};
const singleDocument = false;
// offlineWorker prepends the file digests and revision. Keep installations
// independent even when an origin hosts several apps in adjacent folders.
const prefix = 'x2c:' + encodeURIComponent(self.registration.scope) + ':';
const cacheName = prefix + revision;
const url = name => new URL(name, self.registration.scope).href;

self.oninstall = event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  // A partial upload must not replace a working offline copy.
  await cache.addAll(Object.entries(files).map(([name, integrity]) =>
    new Request(url(name), {cache:'reload', integrity})));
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
  if (!Object.keys(files).some(name => url(name) === target.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(target.href) || fetch(event.request);
  })());
};
