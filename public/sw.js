// Service Worker for NAS Laan PWA
const CACHE_NAME = 'nas-laan-v1.0.0'
const STATIC_CACHE = 'nas-laan-static-v1.0.0'
const DYNAMIC_CACHE = 'nas-laan-dynamic-v1.0.0'
const API_CACHE = 'nas-laan-api-v1.0.0'

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/cars',
  '/orders',
  '/profile',
  '/login',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/offline.html'
]

// API endpoints to cache
const API_ENDPOINTS = [
  '/api/cars',
  '/api/user/profile',
  '/api/bookings'
]

// Install event - cache static assets
self.addEventListener('install', event => {
  console.log('Service Worker installing...')
  
  event.waitUntil(
    Promise.all([
      caches.open(STATIC_CACHE).then(cache => {
        console.log('Caching static assets')
        return cache.addAll(STATIC_ASSETS)
      }),
      // Skip waiting to activate immediately
      self.skipWaiting()
    ])
  )
})

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  console.log('Service Worker activating...')
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== STATIC_CACHE && 
                cacheName !== DYNAMIC_CACHE && 
                cacheName !== API_CACHE) {
              console.log('Deleting old cache:', cacheName)
              return caches.delete(cacheName)
            }
          })
        )
      }),
      // Take control of all clients
      self.clients.claim()
    ])
  )
})

// Fetch event - implement caching strategies
self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  
  // Handle different types of requests
  if (request.method === 'GET') {
    if (url.pathname.startsWith('/api/')) {
      // API requests - Network First strategy
      event.respondWith(handleApiRequest(request))
    } else if (isStaticAsset(url.pathname)) {
      // Static assets - Cache First strategy
      event.respondWith(handleStaticAsset(request))
    } else if (isNavigationRequest(request)) {
      // Navigation requests - Network First with offline fallback
      event.respondWith(handleNavigationRequest(request))
    } else {
      // Other requests - Stale While Revalidate
      event.respondWith(handleDynamicRequest(request))
    }
  }
})

// Network First strategy for API requests
async function handleApiRequest(request) {
  try {
    const networkResponse = await fetch(request)
    
    if (networkResponse.ok) {
      const cache = await caches.open(API_CACHE)
      cache.put(request, networkResponse.clone())
    }
    
    return networkResponse
  } catch (error) {
    console.log('Network failed, trying cache:', request.url)
    const cachedResponse = await caches.match(request)
    
    if (cachedResponse) {
      return cachedResponse
    }
    
    // Return offline API response
    return new Response(JSON.stringify({
      error: 'Offline',
      message: 'No network connection available'
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

// Cache First strategy for static assets
async function handleStaticAsset(request) {
  const cachedResponse = await caches.match(request)
  
  if (cachedResponse) {
    return cachedResponse
  }
  
  try {
    const networkResponse = await fetch(request)
    const cache = await caches.open(STATIC_CACHE)
    cache.put(request, networkResponse.clone())
    return networkResponse
  } catch (error) {
    console.log('Failed to fetch static asset:', request.url)
    return new Response('Asset not available', { status: 404 })
  }
}

// Network First strategy for navigation requests
async function handleNavigationRequest(request) {
  try {
    const networkResponse = await fetch(request)
    
    if (networkResponse.ok) {
      const cache = await caches.open(DYNAMIC_CACHE)
      cache.put(request, networkResponse.clone())
    }
    
    return networkResponse
  } catch (error) {
    console.log('Network failed for navigation, trying cache:', request.url)
    
    // Try to get from cache
    const cachedResponse = await caches.match(request)
    if (cachedResponse) {
      return cachedResponse
    }
    
    // Try to get main page from cache
    const mainPageCache = await caches.match('/')
    if (mainPageCache) {
      return mainPageCache
    }
    
    // Return offline page
    const offlineResponse = await caches.match('/offline.html')
    return offlineResponse || new Response('Offline - No cached content available', {
      status: 503,
      headers: { 'Content-Type': 'text/plain' }
    })
  }
}

// Stale While Revalidate strategy for dynamic requests
async function handleDynamicRequest(request) {
  const cache = await caches.open(DYNAMIC_CACHE)
  const cachedResponse = await caches.match(request)
  
  const fetchPromise = fetch(request).then(networkResponse => {
    if (networkResponse.ok) {
      cache.put(request, networkResponse.clone())
    }
    return networkResponse
  }).catch(() => null)
  
  return cachedResponse || await fetchPromise || new Response('Content not available', {
    status: 404
  })
}

// Background sync for offline actions
self.addEventListener('sync', event => {
  console.log('Background sync event:', event.tag)
  
  if (event.tag === 'background-sync-bookings') {
    event.waitUntil(syncBookings())
  } else if (event.tag === 'background-sync-favorites') {
    event.waitUntil(syncFavorites())
  } else if (event.tag === 'background-sync-reviews') {
    event.waitUntil(syncReviews())
  }
})

// Push notifications
self.addEventListener('push', event => {
  console.log('Push notification received:', event)
  
  const options = {
    body: 'You have new updates from NAS Laan',
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: '2'
    },
    actions: [
      {
        action: 'explore',
        title: 'View Details',
        icon: '/icons/checkmark.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icons/xmark.png'
      }
    ]
  }
  
  if (event.data) {
    const data = event.data.json()
    options.body = data.body || options.body
    options.data = data
  }
  
  event.waitUntil(
    self.registration.showNotification('NAS Laan', options)
  )
})

// Notification click handler
self.addEventListener('notificationclick', event => {
  console.log('Notification click received.')
  
  event.notification.close()
  
  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    )
  } else if (event.action === 'close') {
    // Just close, no action needed
  } else {
    // Default action - open app
    event.waitUntil(
      clients.openWindow('/')
    )
  }
})

// Utility functions
function isStaticAsset(pathname) {
  return pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|woff|woff2|ttf|eot|ico)$/)
}

function isNavigationRequest(request) {
  return request.mode === 'navigate' || 
         (request.method === 'GET' && request.headers.get('accept').includes('text/html'))
}

// Background sync functions
async function syncBookings() {
  try {
    // Get pending bookings from IndexedDB
    const pendingBookings = await getPendingBookings()
    
    for (const booking of pendingBookings) {
      try {
        const response = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(booking)
        })
        
        if (response.ok) {
          await removePendingBooking(booking.id)
          console.log('Synced booking:', booking.id)
        }
      } catch (error) {
        console.error('Failed to sync booking:', booking.id, error)
      }
    }
  } catch (error) {
    console.error('Background sync failed:', error)
  }
}

async function syncFavorites() {
  // Similar implementation for favorites
  console.log('Syncing favorites...')
}

async function syncReviews() {
  // Similar implementation for reviews
  console.log('Syncing reviews...')
}

// IndexedDB helpers (simplified)
async function getPendingBookings() {
  return [] // In real implementation, would query IndexedDB
}

async function removePendingBooking(id) {
  // Remove from IndexedDB
  console.log('Removing pending booking:', id)
}

console.log('Service Worker loaded successfully')