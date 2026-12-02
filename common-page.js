
/*
 * Office Work - Common Page Navigation
 * File: common-page.js
 *
 * Back:
 * मागील पेज उपलब्ध असल्यास ते उघडेल.
 *
 * Home:
 * Dashboard उघडेल.
 *
 * वापर:
 * Back button: data-ow-back
 * Home button: data-ow-home
 */

(function () {
  "use strict";

  const HOME_PAGE = "dashboard.html";

  function getHomeUrl() {
    return new URL(HOME_PAGE, window.location.href).href;
  }

  function goHome() {
    window.location.assign(getHomeUrl());
  }

  function goBack() {
    const homeUrl = getHomeUrl();

    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.assign(homeUrl);
  }

  function setupNavigation() {
    document.querySelectorAll("[data-ow-back]")
      .forEach(function (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          goBack();
        });
      });

    document.querySelectorAll("[data-ow-home]")
      .forEach(function (button) {
        button.addEventListener("click", function (event) {
          event.preventDefault();
          goHome();
        });
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      setupNavigation
    );
  } else {
    setupNavigation();
  }

  window.OfficeWorkNavigation = {
    goHome: goHome,
    goBack: goBack
  };
})();
