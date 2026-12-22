const CACHE_VERSION = 'v2';
const SHELL_CACHE = `examguid-shell-${CACHE_VERSION}`;
const ASSETS_CACHE = `examguid-assets-${CACHE_VERSION}`;
const FONTS_CACHE = `examguid-fonts-${CACHE_VERSION}`;

const SHELL_ASSETS = [
  '/',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

// Automatically injected with all built JS/CSS chunks during `vite build`
const BUILD_PRECACHE_ASSETS = /* __EXAMGUID_PRECACHE__ */ [];

const OFFLINE_FALLBACK_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>examguid — Offline</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #f5f5f5; color: #0a0a0a; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; box-sizing: border-box; }
      .card { background: #fff; border: 1px solid #e5e5e5; border-radius: 24px; padding: 28px; max-width: 400px; text-align: center; box-shadow: 0 2px 10px rgba(0,0,0,0.06); }
      h1 { font-size: 20px; margin: 0 0 8px; }
      p { font-size: 13px; color: #525252; line-height: 1.5; margin: 0 0 18px; }
      button { background: #0a0a0a; color: #fafafa; border: 0; border-radius: 18px; padding: 10px 20px; font-size: 13px; font-weight: 600; cursor: pointer; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>You are offline</h1>
      <p>Reconnect once to download the latest app shell. Your saved notes, quizzes, and PYQs stay safe on this device.</p>
      <button onclick="location.reload()">Try again</button>
    </div>
  </body>
</html>`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const shellCache = await caches.open(SHELL_CACHE);
      await Promise.allSettled(
        SHELL_ASSETS.map((url) =>
          fetch(url, { cache: 'reload' }).then((res) => {
            if (res.ok) return shellCache.put(url, res);
          })
        )
      );
      if (BUILD_PRECACHE_ASSETS.length > 0) {
        const assetsCache = await caches.open(ASSETS_CACHE);
        await Promise.allSettled(
          BUILD_PRECACHE_ASSETS.map(async (url) => {
            const exists = await assetsCache.match(url);
            if (!exists) {
              const res = await fetch(url);
              if (res.ok) await assetsCache.put(url, res);
            }
          })
        );
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, ASSETS_CACHE, FONTS_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Never intercept API calls — return clean offline JSON when unreachable
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              error: 'You are currently offline. Saved notes, quizzes, PYQs, and syllabi remain available.',
              offline: true,
            }),
            {
              status: 503,
              headers: { 'Content-Type': 'application/json' },
            }
          )
      )
    );
    return;
  }

  // CacheFirst for Google Fonts so typography works offline
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(
      caches.open(FONTS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const res = await fetch(request);
          if (res.ok || res.type === 'opaque') {
            cache.put(request, res.clone()).catch(() => undefined);
          }
          return res;
        } catch {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // CacheFirst for immutable hashed Vite build assets (/assets/*)
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.open(ASSETS_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        try {
          const res = await fetch(request);
          if (res.ok) {
            cache.put(request, res.clone()).catch(() => undefined);
          }
          return res;
        } catch {
          return Response.error();
        }
      })
    );
    return;
  }

  // NetworkFirst with guaranteed offline fallback for SPA HTML navigations
  if (request.mode === 'navigate') {
    event.respondWith(
      (async () => {
        try {
          const res = await fetch(request);
          if (res.ok) {
            const cache = await caches.open(SHELL_CACHE);
            cache.put('/', res.clone()).catch(() => undefined);
          }
          return res;
        } catch {
          const cache = await caches.open(SHELL_CACHE);
          const cached = (await cache.match('/')) || (await cache.match('/index.html'));
          if (cached) return cached;
          return new Response(OFFLINE_FALLBACK_HTML, {
            status: 200,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }
      })()
    );
    return;
  }

  // StaleWhileRevalidate for icons, manifest, images, and static files
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const networkPromise = fetch(request)
        .then((res) => {
          if (res.ok) {
            cache.put(request, res.clone()).catch(() => undefined);
          }
          return res;
        })
        .catch(() => undefined);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }
      const networkRes = await networkPromise;
      return networkRes || Response.error();
    })
  );
});
