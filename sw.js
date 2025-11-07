const CACHE_NAME = 'eduplatform-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/home.html',
  '/courses.html',
  '/course-detail.html',
  '/profile.html',
  '/quiz.html',
  '/style.css',
  '/nav.js',
  '/manifest.json'
];

// 安裝：快取所有資源
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

// 啟動：清理舊快取
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// 攔截請求：先快取，沒命中再 fetch
self.addEventListener('fetch', event => {
  event.respondWith(
    (async () => {
      try {
        const cachedResponse = await caches.match(event.request);
        if (cachedResponse) return cachedResponse;

        const networkResponse = await fetch(event.request);
        // 可選：把新資源加入快取
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, networkResponse.clone());
        return networkResponse;
      } catch (err) {
        console.error('Fetch failed:', err);
        // 可選 fallback
        return new Response('網路異常，請稍後再試', {
          status: 503,
          statusText: 'Service Unavailable'
        });
      }
    })()
  );
});
