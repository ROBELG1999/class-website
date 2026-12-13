/* =========================================================
   Shared behaviour for every page. Loaded with defer.
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 1. Mobile navigation toggle ---------- */
  var navToggle = document.querySelector('#nav-toggle');
  var primaryNav = document.querySelector('#primary-nav');

  if (navToggle && primaryNav) {
    function setNav(open) {
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      primaryNav.classList.toggle('is-open', open);
    }

    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });

    // A link inside the menu closes it.
    primaryNav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setNav(false);
    });

    // Escape closes the menu and returns focus to the toggle.
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        navToggle.focus();
      }
    });

    // A click outside closes the menu.
    document.addEventListener('click', function (event) {
      if (navToggle.getAttribute('aria-expanded') !== 'true') return;
      if (!primaryNav.contains(event.target) && !navToggle.contains(event.target)) {
        setNav(false);
      }
    });
  }

  /* ---------- 2. Keyboard support for the clickable gallery tiles ---------- */
  document.querySelectorAll('.gallery-item[onclick], .grid-item[onclick]').forEach(function (tile) {
    tile.setAttribute('role', 'button');
    tile.setAttribute('tabindex', '0');
    var img = tile.querySelector('img');
    if (img && img.alt && !tile.getAttribute('aria-label')) {
      tile.setAttribute('aria-label', 'Open photo: ' + img.alt);
    }
    tile.addEventListener('keydown', function (event) {
      if ((event.key === 'Enter' || event.key === ' ') && tile.hasAttribute('onclick')) {
        event.preventDefault();
        tile.click();
      }
    });
  });

  /* ---------- 3. Placeholder for a photo that is not in the repo ---------- */
  var PLACEHOLDER = 'images/placeholder.svg';

  function repair(img) {
    if (!img || img.tagName !== 'IMG' || img.dataset.fallback === '1') return;
    if (!img.getAttribute('src')) return;
    img.dataset.fallback = '1';
    img.src = PLACEHOLDER;
    var item = img.closest('.gallery-item, .grid-item');
    if (item) {
      // Nothing to enlarge, so the tile stops acting like a button.
      item.classList.add('is-missing');
      item.removeAttribute('onclick');
      item.removeAttribute('tabindex');
      item.removeAttribute('role');
      item.removeAttribute('aria-label');
    }
  }

  // Catches images that fail while the page loads, and images added later.
  document.addEventListener('error', function (event) {
    if (event.target && event.target.tagName === 'IMG') repair(event.target);
  }, true);

  // Catches images that already failed before the listener was ready.
  window.addEventListener('load', function () {
    document.querySelectorAll('img').forEach(function (img) {
      if (img.complete && img.naturalWidth === 0) repair(img);
    });
  });
})();
