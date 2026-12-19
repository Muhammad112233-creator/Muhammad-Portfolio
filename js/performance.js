/* ============================================================
   performance.js — small performance & reliability touches:
   - guards every <img> with the shared fallback art
   - caps devicePixelRatio-driven work (handled in animations.js)
   - marks the current year in the footer
   - global error logging hook (non-intrusive)
   ============================================================ */
window.App = window.App || {};

App.Performance = (function () {
  "use strict";

  function init() {
    // Fallback art for any static image that fails to load
    document.querySelectorAll("img").forEach(App.util.guardImage);

    // Current year in footer
    const year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    // Decode hint for below-the-fold imagery
    document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
      img.decoding = "async";
    });
  }

  return { init: init };
})();
