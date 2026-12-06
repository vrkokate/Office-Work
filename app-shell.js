/* Shared navigation shell and Android/WebView back handling for Office Work. */
(function () {
  'use strict';

  if (window.__officeWorkSharedNavigationLoaded) return;
  window.__officeWorkSharedNavigationLoaded = true;

  var page = (location.pathname.split('/').pop() || 'dashboard.html').toLowerCase();

  var backTargets = {
    'dashboard.html': null,
    'index.html': null,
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
    'gr-module.html': 'शासन निर्णय संग्रह',
    'chat.html': 'Office Chat',
    'advanced-tools.html': 'Advanced Tools'
  };

  function pageFromUrl(value) {
    try { return (new URL(value, location.href).pathname.split('/').pop() || '').toLowerCase(); }
    catch (_) { return ''; }
  }

  function isSameOriginReferrer() {
    if (!document.referrer) return false;
    try { return new URL(document.referrer).origin === location.origin; }
    catch (_) { return false; }
  }

  function isVisible(element) {
    if (!element || !element.isConnected || element.hidden) return false;
    var style = window.getComputedStyle(element);
    if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    var rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  var modalSelector = [
    '.logout-modal', '.ow-user-modal', '.custom-modal', '.custom-alert-overlay', '.custom-msg-overlay',
    '.modal-overlay', '.ow-modal-overlay', '.ow-notif-overlay', '.fullscreen-viewer',
    '.ow-profile-modal.open', '.ow-profile-photo-viewer.open', '.viewer', '#cropModal:not(.hidden)',
    '.modal:not(.hidden)', '#ow-dialog-overlay', '[role="dialog"][aria-modal="true"]'
  ].join(',');

  function visibleModals() {
    return Array.prototype.slice.call(document.querySelectorAll(modalSelector)).filter(isVisible);
  }

  function topVisibleModal() {
    var elements = visibleModals();
    if (!elements.length) return null;
    var top = elements[0];
    var topZ = parseInt(window.getComputedStyle(top).zIndex, 10);
    if (!Number.isFinite(topZ)) topZ = 0;
    elements.forEach(function (element) {
      var z = parseInt(window.getComputedStyle(element).zIndex, 10);
      if (!Number.isFinite(z)) z = 0;
      if (z >= topZ) { top = element; topZ = z; }
    });
    return top;
  }

  function clickFirst(element, selectors) {
    for (var i = 0; i < selectors.length; i += 1) {
      var control = element.querySelector(selectors[i]);
      if (control && isVisible(control)) { control.click(); return true; }
    }
    return false;
  }

  function closeTopModal(element) {
    if (!element) return;
    var id = element.id || '';

    // Use the page's own close functions wherever they exist, so form state is cleaned up normally.
    if (id === 'logoutModal') {
      var cancelLogout = document.getElementById('cancelLogoutButton');
      if (cancelLogout) { cancelLogout.click(); return; }
    }
    if (id === 'adminModal') {
      var adminClose = document.getElementById('closeAdminButton');
      if (adminClose) { adminClose.click(); return; }
    }
    if (id === 'actionModal' && typeof window.closeAction === 'function') { window.closeAction(); return; }
    if (id === 'resetModal' && typeof window.closeReset === 'function') { window.closeReset(); return; }
    if (id === 'photoViewer' && typeof window.closePhotoViewer === 'function') { window.closePhotoViewer(); return; }
    if (id === 'photoViewer') {
      if (typeof window.closeViewer === 'function') { window.closeViewer(); return; }
      if (typeof window.closePhotoViewer === 'function') { window.closePhotoViewer(); return; }
      element.style.display = 'none';
      var fullImage = document.getElementById('fullSizeImage');
      if (fullImage) fullImage.src = '';
      return;
    }
    if (id === 'ow-dialog-overlay') {
      var dialogCancel = element.querySelector('#ow-dialog-cancel');
      var dialogOk = element.querySelector('#ow-dialog-ok');
      if (dialogCancel && isVisible(dialogCancel)) { dialogCancel.click(); return; }
      if (dialogOk && isVisible(dialogOk)) { dialogOk.click(); return; }
    }
    if (id === 'viewer' && typeof window.closeViewer === 'function') { window.closeViewer(); return; }
    if (id === 'deleteAlert' && typeof window.closeDeleteAlert === 'function') { window.closeDeleteAlert(); return; }
    if (id === 'cropModal' && typeof window.cancelCrop === 'function') { window.cancelCrop(); return; }
    if (id === 'confirmActionModal' && typeof window.closeConfirmModal === 'function') { window.closeConfirmModal(); return; }
    if (id && typeof window.closeModal === 'function') { window.closeModal(id); return; }

    if (clickFirst(element, [
      '.modal-close-x', '.btn-close-modal', '.ow-profile-viewer-close',
      '[data-modal-close]', '[aria-label*="बंद"]', '[aria-label*="Close"]',
      'button[onclick*="closeModal"]', 'button[onclick*="closeViewer"]',
      'button[onclick*="closeDeleteAlert"]', 'button[onclick*="closeConfirmModal"]'
    ])) return;

    // Support pages whose custom dialogs listen for Escape.
    try {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    } catch (_) { /* Older WebViews may not support KeyboardEvent options. */ }
    if (!isVisible(element)) return;

    // Last-resort visual close for overlays with no dedicated close function.
    element.classList.remove('open', 'active');
    element.classList.add('hidden');
    element.style.display = 'none';
    if (id === 'viewer') {
      var pdfFrame = document.getElementById('pdfFrame');
      if (pdfFrame) pdfFrame.src = '';
    }
  }

  var modalGuardActive = !!(history.state && history.state.__owModalBackGuard);
  var ignoreNextPopState = false;
  var modalSyncScheduled = false;

  function scheduleModalSync() {
    if (modalSyncScheduled) return;
    modalSyncScheduled = true;
    window.setTimeout(function () {
      modalSyncScheduled = false;
      syncModalGuard();
    }, 0);
  }

  function syncModalGuard() {
    var hasModal = visibleModals().length > 0;
    if (hasModal && !modalGuardActive) {
      var state = Object.assign({}, history.state || {}, {
        __owPageBackGuard: true,
        __owModalBackGuard: true
      });
      try {
        history.pushState(state, '', location.href);
        modalGuardActive = true;
      } catch (error) {
        console.warn('Modal Back state जोडता आले नाही:', error);
      }
      return;
    }

    if (!hasModal && modalGuardActive) {
      modalGuardActive = false;
      if (history.state && history.state.__owModalBackGuard) {
        ignoreNextPopState = true;
        history.back();
      }
    }
  }

  function goToPreviousScreen() {
    var refPage = pageFromUrl(document.referrer);

    // Login नंतर Dashboard हा root screen आहे. Back मुळे Login स्क्रीन पुन्हा उघडू देऊ नका.
    if ((page === 'dashboard.html' && (!refPage || refPage === 'index.html')) || page === 'index.html') return;

    if (isSameOriginReferrer() || history.length > 1) {
      history.back();
      return;
    }

    var fallback = backTargets[page];
    if (fallback && fallback !== 'index.html') {
      location.replace(fallback);
    }
  }

  function installBackHandling() {
    // Login आणि Dashboard root पेजवर अतिरिक्त guard नको: Login replace होते,
    // त्यामुळे Dashboard वर Back केल्यास Login न उघडता मागील app page/बाहेर जाता येते.
    // इतर सर्व पेजवर guard ठेवा, जेणेकरून उघडे modal आधी बंद होऊ शकेल.
    if (page !== 'dashboard.html' && page !== 'index.html' &&
        !(history.state && history.state.__owPageBackGuard)) {
      var initialState = Object.assign({}, history.state || {}, { __owPageBackGuard: true });
      try { history.pushState(initialState, '', location.href); }
      catch (error) { console.warn('Page Back state जोडता आले नाही:', error); }
    }

    // Logout नंतर Back करून bfcache मधील जुने protected पेज पुन्हा दिसू देऊ नका.
    window.addEventListener('pageshow', function () {
      if (page !== 'index.html' && (sessionStorage.getItem('ow_auth_session_v1') !== 'authenticated' || sessionStorage.getItem('ow_auth_user_v1') !== localStorage.getItem('currentUser') || localStorage.getItem('isLoggedIn') !== 'true')) {
        location.replace('index.html');
      }
    });

    window.addEventListener('popstate', function () {
      if (ignoreNextPopState) {
        ignoreNextPopState = false;
        return;
      }

      var modal = topVisibleModal();
      if (modal) {
        modalGuardActive = false;
        closeTopModal(modal);
        scheduleModalSync();
        return;
      }

      modalGuardActive = false;
      // Let the current page consume Back for an internal screen before the
      // shared handler navigates to the previous HTML page.
      if (typeof window.__officeWorkHandlePageBack === 'function') {
        try {
          if (window.__officeWorkHandlePageBack() === true) return;
        } catch (error) {
          console.warn('Page-specific popstate handler failed:', error);
        }
      }
      goToPreviousScreen();
    });

    // कोणत्याही पेजवरील Modal उघडला/बंद केला तरी Back आधी तोच बंद करेल.
    if (document.documentElement && window.MutationObserver) {
      var observer = new MutationObserver(scheduleModalSync);
      observer.observe(document.documentElement, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'aria-hidden']
      });
    }
    scheduleModalSync();

    // कीबोर्ड/बाह्य कीबोर्डवर Escape किंवा Alt+Left हेदेखील Back प्रमाणे वागतील.
    document.addEventListener('keydown', function (event) {
      // closeTopModal कडून पाठवलेला synthetic Escape पुन्हा Back loop सुरू करू नये.
      if (!event.isTrusted) return;
      if (event.key === 'Escape' || (event.altKey && event.key === 'ArrowLeft')) {
        var modal = topVisibleModal();
        if (modal) {
          event.preventDefault();
          closeTopModal(modal);
          scheduleModalSync();
        }
      }
    }, true);
  }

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
      icons.href = 'all.min.css';
      icons.setAttribute('data-shared-nav-icons', 'true');
      document.head.appendChild(icons);
    }
  }

  function registerPWA() {
    if ('serviceWorker' in navigator &&
        (location.protocol === 'https:' || location.hostname === 'localhost')) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('service-worker.js')
          .catch(function (err) { console.warn('PWA नोंदणी अयशस्वी:', err); });
      }, { once: true });
    }
  }

  function mountNavigation() {
    if (!document.body) return;
    if (page === 'index.html' || page === 'dashboard.html') return;
    // MB आणि Pay Fixation पेजवर स्वतःचा Header आधीच आहे; दुसरा Header तयार करू नका.
    if (document.getElementById('shared-app-navigation') ||
        document.querySelector('header.top-header, header.ow-header, nav.payfix-top-nav')) return;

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
      // Some pages (notably Office Chat) have an internal screen stack.
      // Give that page the first Back step before falling back to page history.
      if (typeof window.__officeWorkHandleBackButton === 'function') {
        try {
          if (window.__officeWorkHandleBackButton() === true) {
            event.preventDefault();
            return;
          }
        } catch (error) {
          console.warn('Page-specific Back handler failed:', error);
        }
      }
      if (isSameOriginReferrer()) {
        event.preventDefault();
        history.back();
      }
    });

    var title = document.createElement('div');
    title.className = 'header-title shared-app-nav__title';
    title.textContent = pageTitles[page] ||
      document.title.replace(/^Digital Hub\s*-\s*/i, '').trim() || 'Office Work';

    var home = document.createElement('a');
    home.className = 'home-icon shared-app-nav__icon';
    home.href = 'dashboard.html';
    home.setAttribute('aria-label', 'मुख्य पृष्ठ');
    home.setAttribute('title', 'होम');
    home.innerHTML = '<i class="fa-solid fa-house" aria-hidden="true"></i>';

    header.appendChild(back);
    header.appendChild(title);

    if (page === 'gr-module.html') {
      header.classList.add('shared-app-nav--gr');
      var rightActions = document.createElement('div');
      rightActions.className = 'shared-app-nav__right';

      var grBell = document.createElement('button');
      grBell.type = 'button';
      grBell.id = 'grAdminBell';
      grBell.className = 'shared-app-nav__icon gr-admin-bell';
      grBell.setAttribute('aria-label', 'शासन निर्णय मंजुरी सूचना');
      grBell.setAttribute('title', 'मंजुरीसाठी GR');
      grBell.innerHTML = '<i class="fa-solid fa-bell" aria-hidden="true"></i><span id="grBellBadge" class="gr-bell-badge" aria-hidden="true"></span>';
      if (localStorage.getItem('userRole') !== 'admin') grBell.hidden = true;

      rightActions.appendChild(grBell);
      rightActions.appendChild(home);
      header.appendChild(rightActions);
    } else {
      header.appendChild(home);
    }
    document.body.insertBefore(header, document.body.firstChild);
  }

  installBackHandling();
  registerPWA();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountNavigation, { once: true });
  } else {
    mountNavigation();
  }
})();
