/* ============================================================
   theme.js — dark / light theme with localStorage persistence
   ============================================================ */
window.App = window.App || {};

App.Theme = (function () {
  "use strict";

  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(CONFIG.theme.storageKey, theme);
    } catch (e) {
      /* private mode */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
      meta.setAttribute("content", theme === "light" ? "#F6F7FB" : "#0A0A0F");
  }

  function current() {
    return (
      document.documentElement.getAttribute("data-theme") ||
      CONFIG.theme.default
    );
  }

  function init() {
    let saved = null;
    try {
      saved = localStorage.getItem(CONFIG.theme.storageKey);
    } catch (e) {
      /* ignore */
    }
    if (saved !== "dark" && saved !== "light") {
      saved = CONFIG.theme.default === "dark" ? "dark" : "light";
    }
    apply(saved);

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        apply(current() === "dark" ? "light" : "dark");
      });
    }
  }

  return { init: init, apply: apply, current: current };
})();
