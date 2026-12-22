const CACHE_VERSION = 'v3';
const SHELL_CACHE = `examguid-shell-${CACHE_VERSION}`;
const ASSETS_CACHE = `examguid-assets-${CACHE_VERSION}`;
const FONTS_CACHE = 'examguid-fonts-v1';
// Persistent caches preserved across app updates so notes, PYQ PDFs & quizzes stay available offline
const PDF_CACHE = 'examguid-pdfs';
const STUDY_DATA_CACHE = 'examguid-study-data';
const STUDY_SNAPSHOT_URL = '/offline-data/study-pack.json';

const SHELL_ASSETS = [
  '/',
  '/manifest.json',
  '/icon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

// Automatically injected during `vite build`
const BUILD_PRECACHE_ASSETS = /* __EXAMGUID_PRECACHE__ */ [];
const STATIC_PDF_ASSETS = /* __EXAMGUID_PDF_PRECACHE__ */ [];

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
      <p>Reconnect once to download the latest app shell. Your cached study notes, PYQ PDFs, and quizzes stay available on this device.</p>
      <button onclick="location.reload()">Try again</button>
    </div>
  </body>
</html>`;

/**
 * Supports HTTP Range requests against a cached PDF Response
 * so mobile Safari / Chrome embedded PDF viewers render reliably offline.
 */
async function serveCachedRangeOrFull(request, cachedResponse) {
  const rangeHeader = request.headers.get('range');
  if (!rangeHeader) return cachedResponse;

  try {
    const match = /bytes=(\d+)-(\d*)/i.exec(rangeHeader);
    if (!match) return cachedResponse;

    const buffer = await cachedResponse.clone().arrayBuffer();
    const total = buffer.byteLength;
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start > end || start >= total) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${total}` },
      });
    }

    const slice = buffer.slice(start, end + 1);
    const headers = new Headers(cachedResponse.headers);
    headers.set('Content-Range', `bytes ${start}-${end}/${total}`);
    headers.set('Content-Length', String(slice.byteLength));
    headers.set('Accept-Ranges', 'bytes');

    return new Response(slice, {
      status: 206,
      statusText: 'Partial Content',
      headers,
    });
  } catch {
    return cachedResponse;
  }
}

function isPdfRequest(url, request) {
  return (
    url.pathname.startsWith('/offline-papers/') ||
    /\.pdf(\?|$)/i.test(url.pathname) ||
    (request.headers.get('accept') || '').includes('application/pdf')
  );
}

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

      if (STATIC_PDF_ASSETS.length > 0) {
        const pdfCache = await caches.open(PDF_CACHE);
        await Promise.allSettled(
          STATIC_PDF_ASSETS.map(async (url) => {
            const exists = await pdfCache.match(url);
            if (!exists) {
              const res = await fetch(url);
              if (res.ok) await pdfCache.put(url, res);
            }
          })
        );
      }
    })()
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, ASSETS_CACHE, FONTS_CACHE, PDF_CACHE, STUDY_DATA_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'CACHE_STUDY_SNAPSHOT' && typeof data.payload === 'string') {
    // Guard against accidentally storing gigantic payloads (> 18 MB)
    if (data.payload.length > 18 * 1024 * 1024) return;
    event.waitUntil(
      caches.open(STUDY_DATA_CACHE).then((cache) =>
        cache.put(
          STUDY_SNAPSHOT_URL,
          new Response(data.payload, {
            status: 200,
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'X-Offline-Cached-At': new Date().toISOString(),
            },
          })
        )
      )
    );
    return;
  }

  if (data.type === 'WARM_PDF_URLS' && Array.isArray(data.urls)) {
    const urls = data.urls
      .filter((u) => typeof u === 'string' && /^(\/|https?:\/\/)/i.test(u))
      .slice(0, 40);
    event.waitUntil(
      caches.open(PDF_CACHE).then(async (cache) => {
        await Promise.allSettled(
          urls.map(async (u) => {
            const exists = await cache.match(u);
            if (exists) return;
            const res = await fetch(u);
            if (res.ok) await cache.put(u, res);
          })
        );
      })
    );
    return;
  }

  if (data.type === 'GET_OFFLINE_STATUS' && event.ports && event.ports[0]) {
    const replyPort = event.ports[0];
    event.waitUntil(
      (async () => {
        try {
          const [assetsKeys, pdfKeys, snapshotRes] = await Promise.all([
            caches.open(ASSETS_CACHE).then((c) => c.keys()),
            caches.open(PDF_CACHE).then((c) => c.keys()),
            caches.open(STUDY_DATA_CACHE).then((c) => c.match(STUDY_SNAPSHOT_URL)),
          ]);
          replyPort.postMessage({
            ok: true,
            version: CACHE_VERSION,
            assetsCount: assetsKeys.length,
            pdfCount: pdfKeys.length,
            hasStudySnapshot: Boolean(snapshotRes),
            cachedAt: snapshotRes ? snapshotRes.headers.get('X-Offline-Cached-At') : null,
          });
        } catch {
          replyPort.postMessage({ ok: false });
        }
      })()
    );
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

  // Never intercept live API writes/AI endpoints — return crisp offline JSON when unreachable
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request).catch(
        () =>
          new Response(
            JSON.stringify({
              error: 'You are currently offline. Saved study notes, PYQ PDFs, and quizzes remain available.',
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

  // Offline study snapshot JSON — CacheFirst (always kept fresh by app sync)
  if (url.origin === self.location.origin && url.pathname.startsWith('/offline-data/')) {
    event.respondWith(
      caches.open(STUDY_DATA_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        return new Response(JSON.stringify({ error: 'No offline snapshot saved yet.' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
    return;
  }

  // Dedicated PDF cache (supports synthetic /offline-papers/*.pdf and same-origin/CORS .pdf files with Range support)
  if (isPdfRequest(url, request)) {
    event.respondWith(
      caches.open(PDF_CACHE).then(async (cache) => {
        const cached = await cache.match(url.href) || await cache.match(url.pathname);
        if (cached) {
          return serveCachedRangeOrFull(request, cached);
        }
        if (url.pathname.startsWith('/offline-papers/')) {
          return new Response('PDF not yet cached offline.', { status: 404 });
        }
        try {
          const res = await fetch(request);
          if (res.ok && res.status === 200) {
            cache.put(url.href, res.clone()).catch(() => undefined);
          }
          return res;
        } catch {
          return new Response('PDF unavailable offline.', { status: 503 });
        }
      })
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

  // CacheFirst for immutable hashed Vite build assets (/assets/*) — covers every lazy route & quiz bank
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
