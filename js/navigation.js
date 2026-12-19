/* ============================================================
   navigation.js — header state, mobile menu, scroll progress,
   active section highlighting
   ============================================================ */
window.App = window.App || {};

App.Navigation = (function () {
  "use strict";

  function init() {
    const header = document.getElementById("site-header");
    const toggle = document.getElementById("nav-toggle");
    const links = document.querySelectorAll(".nav-link");
    const progress = document.getElementById("scroll-progress");

    // Mobile menu
    if (toggle && header) {
      toggle.addEventListener("click", function () {
        const open = header.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute(
          "aria-label",
          App.i18n.t(open ? "a11y.closeMenu" : "a11y.menu"),
        );
        toggle.innerHTML = open
          ? '<i data-lucide="x"></i>'
          : '<i data-lucide="menu"></i>';
        App.util.refreshIcons();
      });
      links.forEach(function (link) {
        link.addEventListener("click", function () {
          header.classList.remove("nav-open");
          toggle.setAttribute("aria-expanded", "false");
          toggle.innerHTML = '<i data-lucide="menu"></i>';
          App.util.refreshIcons();
        });
      });
    }

    // Header shadow + scroll progress
    function onScroll() {
      const y = window.scrollY || document.documentElement.scrollTop;
      if (header) header.classList.toggle("scrolled", y > 12);
      if (progress) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Active link via IntersectionObserver
    const map = {};
    links.forEach(function (l) {
      map[l.getAttribute("href").slice(1)] = l;
    });
    const sections = Object.keys(map)
      .map(function (id) {
        return document.getElementById(id);
      })
      .filter(Boolean);

    if ("IntersectionObserver" in window && sections.length) {
      const obs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              links.forEach(function (l) {
                l.classList.remove("active");
              });
              const active = map[entry.target.id];
              if (active) active.classList.add("active");
            }
          });
        },
        { rootMargin: "-40% 0px -55% 0px" },
      );
      sections.forEach(function (s) {
        obs.observe(s);
      });
    }
  }

  return { init: init };
})();
