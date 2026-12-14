const revision = "R0eS98f2vsBaK0e8ahHcdahR0DtJQHUBo9JEjaSwgQA=";
const files = {"index.html":"sha256-BX2AZIc3MfAAItGg2cAr7BCh05m3g65kqCsxVmK1JDE=","app.js":"sha256-tsJG5aFI1myslo0yKqQi/7HUpH1I3Rhv85n2VP9m070=","shared-worker.js":"sha256-GVfMThpnvO0wRox7KbY5gPzlTOlrp/eE62bsyJVTxg4=","render.js":"sha256-Ce294NMXqJvZzhKz7l9/ulfNF41dxgu496HPymbYPyY=","notices.txt":"sha256-tWqqFeuBq7wVq8guL+gUDvDaYSnPdZYR02aRIEooHts=","still.html":"sha256-EqkbZ3Z+W9Tis0aO+ZV/12RB2BhQNXHPavLh8kQGPME=","shared.js":"sha256-Xqs5Y5YhiYAWC3jrj40Ekn+0bLtvwLx4jgUr8EozQxQ=","footer.js":"sha256-vdPPZjBEa9Siu8c7dZSo0R+IdKY0td8hwP3VoB1+r/4=","share.js":"sha256-nnELeUy/MBKB9sUrRI2tUys4FDcWwtGjuMni/i5gzPQ=","project.js":"sha256-DAwPTuR4fOHkr75acZrhxXvQmUY0PG1rC/MxwxdIHcQ=","footer-ui.js":"sha256-1X0PPWLw7xh5tAkRNDW2yOUIVNJsDva6rH8NKOBz++w=","default-palette.json":"sha256-HBzka7JznqXO6LUkqSGJnUXTnlyCA9HQ4k7oU5EM894=","app-support.js":"sha256-tZrGy+9fjhk8ROBKn+/fuX2AhZsZGTqkLD2tfD9IuYM=","app-identity.js":"sha256-ih2V19slW5i24Ju58mYpmzx2XCX8yB5vTKw/ZnWnN4w=","app-icon.png":"sha256-/QfSz1XrLoZ2GEEvN22rM88c+Jx2QLvcgj1FBWHHfGg=","app.webmanifest":"sha256-Omjx+VUjYpcVOFGhuXqqRk6SpE2dY76YTdUjWMhctR4="};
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
