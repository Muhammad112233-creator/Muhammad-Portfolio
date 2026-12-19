/* ============================================================
   cursor.js — the normal system cursor is kept by design.
   This module only adds a subtle magnetic pull to [data-magnetic]
   buttons on devices with a fine pointer (mouse).
   ============================================================ */
window.App = window.App || {};

App.Cursor = (function () {
  "use strict";

  function init() {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer || App.util.prefersReducedMotion()) return;

    document.querySelectorAll("[data-magnetic]").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) / r.width;
        const y = (e.clientY - r.top - r.height / 2) / r.height;
        btn.style.transform = "translate(" + x * 8 + "px," + y * 8 + "px)";
      });
      btn.addEventListener("mouseleave", function () {
        btn.style.transform = "";
      });
    });
  }

  return { init: init };
})();
