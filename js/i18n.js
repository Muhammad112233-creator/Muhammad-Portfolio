/* ============================================================
   i18n.js — multilingual UI. English is the default.
   Dictionaries live in data/translations.json. Static text uses
   data-i18n (text), data-i18n-html (trusted markup) and
   data-i18n-attr="attr:key;attr:key" (attributes). Scripts call
   App.i18n.t(key, vars). The choice is saved in localStorage and
   "i18n:change" is dispatched after every switch.
   ============================================================ */
window.App = window.App || {};

App.i18n = (function () {
  "use strict";

  var LANGS = {
    en: { name: "English", dir: "ltr" },
    ur: { name: "اردو", dir: "rtl" },
    hi: { name: "हिन्दी", dir: "ltr" },
    ru: { name: "Русский", dir: "ltr" },
    zh: { name: "中文", dir: "ltr" },
    es: { name: "Español", dir: "ltr" },
    ar: { name: "العربية", dir: "rtl" },
    fr: { name: "Français", dir: "ltr" },
    bn: { name: "বাংলা", dir: "ltr" },
  };

  var dict = null; // { en: {key: text}, ur: {...}, ... } once loaded
  var lang = "en";

  function storageKey() {
    return (CONFIG.i18n && CONFIG.i18n.storageKey) || "muhammad-lang";
  }

  /** Translate a key. Falls back to English, then to the key itself. */
  function t(key, vars) {
    var s = null;
    if (dict) {
      s = (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]);
    }
    if (s == null) s = key;
    if (vars) {
      s = String(s).replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] != null ? String(vars[k]) : m;
      });
    }
    return s;
  }

  function apply() {
    var root = document.documentElement;
    root.lang = lang;
    root.dir = LANGS[lang].dir;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = t(el.getAttribute("data-i18n-html"));
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr")
        .split(";")
        .forEach(function (pair) {
          var i = pair.indexOf(":");
          if (i < 1) return;
          el.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
        });
    });

    // The footer copy is rebuilt from translation markup, so refill the year.
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    // Mobile menu label depends on its open state.
    var toggle = document.getElementById("nav-toggle");
    if (toggle) {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute(
        "aria-label",
        t(open ? "a11y.closeMenu" : "a11y.menu"),
      );
    }

    var sel = document.getElementById("lang-select");
    if (sel) sel.value = lang;

    if (App.util && App.util.refreshIcons) App.util.refreshIcons();
    document.dispatchEvent(
      new CustomEvent("i18n:change", { detail: { lang: lang } }),
    );
  }

  function resolveInitial() {
    var saved = null;
    try {
      saved = localStorage.getItem(storageKey());
    } catch (e) {
      /* private mode */
    }
    if (saved && LANGS[saved]) return saved;
    var def = (CONFIG.i18n && CONFIG.i18n.default) || "en";
    return LANGS[def] ? def : "en";
  }

  function load() {
    return fetch("data/translations.json")
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (json) {
        dict = json;
      })
      .catch(function (err) {
        console.warn(
          "[i18n] Translations unavailable, English only:",
          err.message,
        );
        dict = null;
      });
  }

  /** Switch language. Ignored until the dictionary has loaded. */
  function set(code) {
    if (!LANGS[code] || !dict) return;
    lang = code;
    try {
      localStorage.setItem(storageKey(), code);
    } catch (e) {
      /* ignore */
    }
    apply();
  }

  function init() {
    lang = resolveInitial();
    var sel = document.getElementById("lang-select");
    if (sel) {
      sel.value = lang;
      sel.addEventListener("change", function () {
        set(sel.value);
      });
    }
    return load().then(function () {
      if (!dict) {
        lang = "en";
        if (sel) sel.value = "en";
      }
      apply();
    });
  }

  return {
    init: init,
    t: t,
    set: set,
    current: function () {
      return lang;
    },
    languages: LANGS,
  };
})();
