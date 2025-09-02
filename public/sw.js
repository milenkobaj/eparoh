const CACHE_NAME = 'crkvena-opstina-bor-v1';
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Инсталација Service Worker-а
self.addEventListener('install', (event) => {
  console.log('Service Worker: Инсталирање...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Service Worker: Кеширање фајлова');
        return cache.addAll(urlsToCache);
      })
      .catch((error) => {
        console.log('Service Worker: Грешка при кешу:', error);
      })
  );
});

// Активација Service Worker-а
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Активирање...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Брисање старог кеша:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch догађај - служи фајлове из кеша
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Врати из кеша ако постоји
        if (response) {
          return response;
        }
        
        // Иначе преузми са мреже
        return fetch(event.request).then((response) => {
          // Провери да ли је валидан одговор
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Клонирај одговор
          const responseToCache = response.clone();

          caches.open(CACHE_NAME)
            .then((cache) => {
              cache.put(event.request, responseToCache);
            });

          return response;
        });
      })
      .catch(() => {
        // Ако је офлајн, врати основну страницу
        return caches.match('/');
      })
  );
});