
/* Shared navigation shell for all authenticated app pages.
 * New pages: include <script src="app-shell.js" defer></script> in <head>.
 */
(function () {
  'use strict';
  if (window.__officeWorkSharedNavigationLoaded) return;
  window.__officeWorkSharedNavigationLoaded = true;

  var page = (location.pathname.split('/').pop() || 'dashboard.html').toLowerCase();

  var backTargets = {
    'dashboard.html': 'index.html',
    'establishment.html': 'dashboard.html',
    'mb-dashboard.html': 'establishment.html',
    'mb-je.html': 'mb-dashboard.html',
    'mb-register.html': 'mb-dashboard.html',
    'mb-work-list.html': 'mb-dashboard.html',
    'mb-bill-reg.html': 'mb-dashboard.html',
    'mb-add-entry.html': 'mb-register.html',
    'pay-fixation.html': 'establishment.html',
    'user-management.html': 'dashboard.html',
    'profile.html': 'dashboard.html',
    'gr-module.html': 'dashboard.html',
    'chat.html': 'dashboard.html',
    'advanced-tools.html': 'dashboard.html'
  };

  function addStyles() {
    if (!document.querySelector('link[data-shared-nav-css]')) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'common-nav.css';
      css.setAttribute('data-shared-nav-css', 'true');
      document.head.appendChild(css);
    }
  }

  function registerPWA() {
    if ('serviceWorker' in navigator &&
        (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('service-worker.js')
          .catch(function (err) {
            console.warn('PWA नोंदणी अयशस्वी:', err);
          });
      }, { once: true });
    }
  }

  function mountNavigation() {
    if (!document.body) return;

    addStyles();

    if (document.getElementById('shared-app-navigation')) return;

    if (page === 'index.html' || page === 'dashboard.html') return;

    var nav = document.createElement('nav');
    nav.id = 'shared-app-navigation';
    nav.className = 'shared-app-nav';
    nav.setAttribute('aria-label', 'मुख्य नेव्हिगेशन');

    var back = document.createElement('a');
    back.className = 'shared-app-nav__icon';
    back.href = backTargets[page] || 'dashboard.html';
    back.setAttribute('aria-label', 'मागील पृष्ठ');
    back.setAttribute('title', 'मागे');
    back.innerHTML =
      '<svg class="shared-app-nav__svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    back.addEventListener('click', function (event) {
      var ref = document.referrer;
      if (ref) {
        try {
          if (new URL(ref).origin === location.origin) {
            event.preventDefault();
            history.back();
          }
        } catch (_) {}
      }
    });

    var home = document.createElement('a');
    home.className = 'shared-app-nav__icon';
    home.href = 'dashboard.html';
    home.setAttribute('aria-label', 'मुख्य पृष्ठ');
    home.setAttribute('title', 'होम');
    home.innerHTML =
      '<svg class="shared-app-nav__svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 11h3v10h6v-6h2v6h6V11h3L12 3Z" fill="currentColor"/></svg>';

    if (page === 'user-management.html' || page === 'profile.html') {
      nav.classList.add('shared-app-nav--user-management');

      var heading = document.createElement('strong');
      heading.className = 'shared-app-nav__title';
      heading.textContent =
        page === 'profile.html' ? 'माझे प्रोफाइल' : 'User Management';

      nav.appendChild(back);
      nav.appendChild(heading);
      nav.appendChild(home);
    } else {
      nav.appendChild(back);
      nav.appendChild(home);
    }

    document.body.insertBefore(nav, document.body.firstChild);
  }

  registerPWA();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountNavigation, { once: true });
  } else {
    mountNavigation();
  }
})();
