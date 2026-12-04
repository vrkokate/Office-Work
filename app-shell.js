
/* Shared navigation shell for authenticated app pages.
 * Header layout and icon sizing intentionally match mb-dashboard.html:
 * .top-header, .back-btn, .header-title and .home-icon in common.css.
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

  var pageTitles = {
    'establishment.html': 'Establishment',
    'pay-fixation.html': 'वेतन निश्चिती प्रणाली',
    'user-management.html': 'User Management',
    'profile.html': 'माझे प्रोफाइल',
    'gr-module.html': 'GR संग्रह',
    'chat.html': 'Office Chat',
    'advanced-tools.html': 'Advanced Tools'
  };

  function addStyles() {
    if (!document.querySelector('link[data-shared-nav-css]')) {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'common-nav.css';
      css.setAttribute('data-shared-nav-css', 'true');
      document.head.appendChild(css);
    }

    if (!document.querySelector('link[data-shared-nav-icons]') &&
        !document.querySelector('link[href*="font-awesome"]')) {
      var icons = document.createElement('link');
      icons.rel = 'stylesheet';
      icons.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css';
      icons.setAttribute('data-shared-nav-icons', 'true');
      document.head.appendChild(icons);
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
    if (page === 'index.html' || page === 'dashboard.html') return;
    if (document.getElementById('shared-app-navigation')) return;

    addStyles();

    var header = document.createElement('header');
    header.id = 'shared-app-navigation';
    header.className = 'top-header shared-app-nav';
    header.setAttribute('aria-label', 'मुख्य नेव्हिगेशन');

    var back = document.createElement('a');
    back.className = 'back-btn shared-app-nav__icon';
    back.href = backTargets[page] || 'dashboard.html';
    back.setAttribute('aria-label', 'मागील पृष्ठ');
    back.setAttribute('title', 'मागे');
    back.innerHTML = '<i class="fa-solid fa-arrow-left" aria-hidden="true"></i>';

    back.addEventListener('click', function (event) {
      var ref = document.referrer;
      if (!ref) return;
      try {
        if (new URL(ref).origin === location.origin) {
          event.preventDefault();
          history.back();
        }
      } catch (_) {
        // Keep the normal href fallback when the referrer cannot be parsed.
      }
    });

    var title = document.createElement('div');
    title.className = 'header-title shared-app-nav__title';
    title.textContent = pageTitles[page] ||
      document.title.replace(/^Digital Hub\s*-\s*/i, '').trim() ||
      'Office Work';

    var home = document.createElement('a');
    home.className = 'home-icon shared-app-nav__icon';
    home.href = 'dashboard.html';
    home.setAttribute('aria-label', 'मुख्य पृष्ठ');
    home.setAttribute('title', 'होम');
    home.innerHTML = '<i class="fa-solid fa-house" aria-hidden="true"></i>';

    header.appendChild(back);
    header.appendChild(title);
    header.appendChild(home);

    document.body.insertBefore(header, document.body.firstChild);
  }

  registerPWA();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountNavigation, { once: true });
  } else {
    mountNavigation();
  }
})();
