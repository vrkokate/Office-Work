/* Office Work client-side session gate.
 * Requires a fresh login session for each new PWA launch.
 * This is a front-end navigation guard, not server-side access control.
 */
(function () {
  'use strict';
  var SESSION_KEY = 'ow_auth_session_v1';
  var SESSION_USER_KEY = 'ow_auth_user_v1';
  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (page === 'index.html' || page === '') return;

  // Prevent protected page contents from flashing before redirect.
  try { document.documentElement.style.visibility = 'hidden'; } catch (_) {}

  function clearSession() {
    try { sessionStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_USER_KEY); } catch (_) {}
    try {
      localStorage.removeItem('isLoggedIn');
      localStorage.removeItem('currentUser');
      localStorage.removeItem('userRole');
      localStorage.removeItem('displayName');
    } catch (_) {}
  }

  function deny() {
    clearSession();
    var target = 'index.html?auth=required';
    try { location.replace(target); } catch (_) { location.href = target; }
  }

  try {
    var sessionActive = sessionStorage.getItem(SESSION_KEY) === 'authenticated';
    var sessionUser = sessionStorage.getItem(SESSION_USER_KEY) || '';
    var loggedIn = localStorage.getItem('isLoggedIn') === 'true';
    var currentUser = localStorage.getItem('currentUser') || '';
    if (!sessionActive || !loggedIn || !currentUser || sessionUser !== currentUser) return deny();

    var allUsers = JSON.parse(localStorage.getItem('ow_users') || '{}');
    var user = allUsers && allUsers[currentUser];
    if (!user) return deny();

    var role = String(user.role || 'user').toLowerCase();
    var status = String(user.status || 'pending').trim().toLowerCase().replace(/[\s_]+/g, ' ');
    var allowedStatuses = ['approved', 'active', 'done', 'done / active', 'done/active'];
    if (!allowedStatuses.includes(status)) return deny();

    // Keep cached role/name aligned with the current user record.
    localStorage.setItem('userRole', role);
    localStorage.setItem('displayName', user.name || currentUser);
    document.documentElement.style.visibility = '';
  } catch (error) {
    deny();
  }
})();
