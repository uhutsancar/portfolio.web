/* eslint-disable no-restricted-globals -- a service worker addresses itself as `self` */
// An earlier version of this site registered a service worker. This one
// replaces it, clears its caches and unregisters itself, so returning
// visitors always get the current site from the network.
self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.map(key => caches.delete(key)))
    await self.registration.unregister()
    const clients = await self.clients.matchAll({ type: 'window' })
    clients.forEach(client => client.navigate(client.url))
  })())
})
