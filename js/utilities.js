/* ============================================================
   utilities.js — shared helpers used by every module
   ============================================================ */
window.App = window.App || {};

App.util = (function () {
  "use strict";

  /** Fetch a JSON file; on any failure return the fallback value. */
  async function loadJSON(url, fallback) {
    try {
      const res = await fetch(url, { cache: "no-cache" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (err) {
      console.warn("[App] Could not load " + url + ":", err.message);
      return fallback;
    }
  }

  /** Escape user/JSON text before injecting into HTML. */
  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /** Shorthand element creator: el('div', {class:'x'}, 'text') */
  function el(tag, attrs, text) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "class") node.className = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else if (k === "dataset") Object.assign(node.dataset, attrs[k]);
        else node.setAttribute(k, attrs[k]);
      });
    }
    if (text != null) node.textContent = text;
    return node;
  }

  /** Attach an error handler that swaps in the shared fallback image. */
  function guardImage(img) {
    img.addEventListener("error", function onErr() {
      img.removeEventListener("error", onErr);
      if (!img.src.endsWith(CONFIG.images.cardFallback))
        img.src = CONFIG.images.cardFallback;
    });
    return img;
  }

  /** Build an international WhatsApp link with a prefilled message. */
  function waLink(message) {
    const base = "https://wa.me/" + CONFIG.whatsappNumber;
    return message ? base + "?text=" + encodeURIComponent(message) : base;
  }

  /** Debounce helper. */
  function debounce(fn, wait) {
    let t;
    return function () {
      const args = arguments,
        ctx = this;
      clearTimeout(t);
      t = setTimeout(function () {
        fn.apply(ctx, args);
      }, wait || 200);
    };
  }

  /** Format a PKR numeric value into a readable label. */
  function formatPKR(value) {
    const n = Number(value);
    if (!isFinite(n) || n <= 0) return App.i18n.t("estate.priceOnRequest");
    if (n >= 10000000)
      return (
        "PKR " +
        (n / 10000000)
          .toFixed(n % 10000000 === 0 ? 0 : 2)
          .replace(/\.00$/, "") +
        " " +
        App.i18n.t("unit.crore")
      );
    if (n >= 100000)
      return (
        "PKR " +
        (n / 100000).toFixed(n % 100000 === 0 ? 0 : 1).replace(/\.0$/, "") +
        " " +
        App.i18n.t("unit.lac")
      );
    if (n >= 1000)
      return "PKR " + (n / 1000).toFixed(0) + " " + App.i18n.t("unit.k");
    return "PKR " + n.toLocaleString("en-PK");
  }

  /** True when user prefers reduced motion. */
  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /** Re-render Lucide icons if the library is available. */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      try {
        window.lucide.createIcons();
      } catch (e) {
        /* non-fatal */
      }
    }
  }

  /** Validate a URL string (http/https only); "" means hidden button. */
  function validURL(url) {
    if (!url || typeof url !== "string") return false;
    return /^https?:\/\/.+/i.test(url.trim());
  }

  return {
    loadJSON: loadJSON,
    escapeHTML: escapeHTML,
    el: el,
    guardImage: guardImage,
    waLink: waLink,
    debounce: debounce,
    formatPKR: formatPKR,
    prefersReducedMotion: prefersReducedMotion,
    refreshIcons: refreshIcons,
    validURL: validURL,
  };
})();
