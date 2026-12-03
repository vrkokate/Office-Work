'use strict';

const CACHE_NAME = 'office-work-shell-v5';

const APP_FILES = [
  './',
  './index.html',
  './dashboard.html',
  './establishment.html',
  './user-management.html',
  './profile.html',
  './gr-module.html',
  './chat.html',
  './advanced-tools.html',
  './mb-dashboard.html',
  './mb-je.html',
  './mb-register.html',
  './mb-work-list.html',
  './mb-bill-reg.html',
  './mb-add-entry.html',
  './pay-fixation.html',
  './common.css',
  './common-nav.css',
  './common.js',
  './app-shell.js',
  './manifest.webmanifest',
  './app-icon.svg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        await Promise.all(
          APP_FILES.map(async file => {
            try {
              await cache.add(file);
            } catch (error) {
              console.warn('Cache नोंदणी वगळली:', file, error);
            }
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => key !== CACHE_NAME)
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then(cached => {
      const network = fetch(request).then(response => {
        if (response && response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(request, copy);
          });
        }

        return response;
      });

      return cached || network.catch(() => {
        if (request.mode === 'navigate') {
          return caches.match('./dashboard.html');
        }

        return new Response('', {
          status: 504,
          statusText: 'Offline'
        });
      });
    })
  );
});
