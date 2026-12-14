const MEDIA_CACHE = 'romantic-museum-media-v1';

function isCacheableFrameImage(request) {
  if (!request || request.method !== 'GET') return false;
  if (request.headers && request.headers.has('range')) return false;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return false;

  const pathname = url.pathname;
  if (
    pathname.startsWith('/__project_sync__/') ||
    pathname === '/custom/project-state.json' ||
    pathname.startsWith('/custom/tv-video-') ||
    /\.(mp4|m4v|webm|mov|ogg|ogv)$/i.test(pathname)
  ) {
    return false;
  }

  return (
    pathname.startsWith('/custom/frames-web/') ||
    pathname.startsWith('/custom/frames/') ||
    pathname === '/couple_photo.jpg'
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('romantic-museum-media-') && k !== MEDIA_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (!isCacheableFrameImage(event.request)) return;

  event.respondWith(
    caches.open(MEDIA_CACHE).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;

      const response = await fetch(event.request);
      if (response && response.ok && response.status === 200) {
        cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    })
  );
});
