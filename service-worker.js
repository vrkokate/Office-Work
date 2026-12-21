
'use strict';

/*
 * Office Work PWA Service Worker
 * Cache v93: Pay Fixation annual increment and 6th CPC pay-band calculation correction.
 */

const CACHE_NAME = 'office-work-global-notification-v93';

const APP_FILES = [
  './',
  './index.html',
  './ow-photo-store.js',
  './auth-guard.js',
  './dashboard.html',
  './home-bg.jpg',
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
  './med-bill.html',
  './med-bill-data.js',
  './med-bill-storage.js',
  './med-bill-utils.js',
  './mb-bill-reg-components.css',
  './common.css',
  './common-nav.css',
  './common-navigation-table.css',
  './common-page.css',
  './common-components.css',
  './design-tokens.css',
  './advanced-tools-components.css',
  './chat-components.css',
  './establishment-components.css',
  './gr-module-components.css',
  './home-components.css',
  './login-components.css',
  './mb-add-entry-components.css',
  './mb-dashboard-components.css',
  './mb-je-components.css',
  './mb-register-components.css',
  './mb-work-list-components.css',
  './notifications-components.css',
  './pay-fixation-components.css',
  './profile-components.css',
  './user-management-components.css',
  './common.js',
  './mb-transfer-enhancements.js',
  './common-notification.js',
  './app-shell.js',
  './manifest.webmanifest',
  './app-icon.svg',
  './all.min.css',
  './fa-solid-900.woff2',
  './fa-regular-400.woff2',
  './fa-brands-400.woff2',
  './fa-v4compatibility.woff2'
];

/* INSTALL */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        await Promise.all(
          APP_FILES.map(async file => {
            try {
              await cache.add(file);
            } catch (error) {
              console.warn(
                'Cache नोंदणी वगळली:',
                file,
                error
              );
            }
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

/* ACTIVATE */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

/* FETCH */
self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(response => {

        if (response && response.ok) {
          const responseCopy = response.clone();

          caches.open(CACHE_NAME).then(cache =>
            cache.put(request, responseCopy)
          );
        }

        return response;
      })

      .catch(async () => {

        const cached = await caches.match(request, {
          ignoreSearch: true
        });

        if (cached) return cached;

        if (request.mode === 'navigate') {
          const dashboard = await caches.match(
            './dashboard.html'
          );

          if (dashboard) return dashboard;
        }

        return new Response('', {
          status: 504,
          statusText: 'Offline'
        });

      })
  );
});
