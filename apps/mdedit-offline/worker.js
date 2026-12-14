const revision = "LNDY+2LWhX6zjj36opDhUOJjnoITjVt2BRt3xzAEsj4=";
const files = {"index.html":"sha256-go2qn2vdSgacENGk2Qrhty0FnoSAC0JiZwH4N5TADwU=","app.js":"sha256-2bVXZlqXx3rabM4EhGWqz4hSgazCNaQFSulXEUQ1pyA=","app-icon.png":"sha256-hStlFkEBtvdCLKyv7G+YC6ikQBfSuHMAuOU9xLZl0LM=","app-support.js":"sha256-tZrGy+9fjhk8ROBKn+/fuX2AhZsZGTqkLD2tfD9IuYM=","app-identity.js":"sha256-XsUs9+KrCCwcJ9JQgFYaXIcZ2ZwY5o2aV6dBZktAk7I=","md-host.js":"sha256-XwmpCdmJ8gH47FqTU/R6GDdb2pvIG0m0Xj++xa4IrwU=","mdedit.js":"sha256-Utx0o52DdtqNgnk9szPyb5r4P/u3yQg9aTeqnIMTi5A=","mdedit.wasm":"sha256-JH3+6QuGlfBuWG/TX6fftAR0vsRjXvy1wkh5Ktu7nPg=","notices.txt":"sha256-Tls6YD2f8sGliRP2aaXKgeu+KAWTo9RRWBU4RNY2jiw=","spelling-NOTICE.txt":"sha256-lZnhsN/wJcFbt2/9A1wjdnJdhsYxis2fV84Oha9mHiI=","app.webmanifest":"sha256-fuOUB1CXwLIl4GulXtQUW5ZGshlCe7kNf6BWPXP/BYI="};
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
