// Service Worker cho PWA - Hỗ trợ offline
const CACHE_NAME = 'boarding-house-v1'
const urlsToCache = [
  '/',
  '/manifest.json',
  // Thêm các tài nguyên tĩnh khác nếu cần
]

// Install event - Cache các tài nguyên cần thiết
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache')
        return cache.addAll(urlsToCache)
      })
  )
})

// Fetch event - Phục vụ từ cache khi offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Trả về cache nếu có, nếu không thì fetch từ network
        if (response) {
          return response
        }
        return fetch(event.request)
      })
  )
})

// Activate event - Dọn dẹp cache cũ
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
})
