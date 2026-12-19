/* ============================================================
   portrait.js — interactive portrait: 3D tilt, parallax layers,
   moving light glare. Disabled on touch devices and when the
   user prefers reduced motion. Never distorts the photo itself.
   ============================================================ */
window.App = window.App || {};

App.Portrait = (function () {
  "use strict";

  function init() {
    const stage = document.getElementById("portrait-stage");
    if (!stage) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer || App.util.prefersReducedMotion()) return;

    const frame = stage.querySelector(".portrait-frame");
    const glare = stage.querySelector(".portrait-glare");
    const layers = stage.querySelectorAll("[data-depth]");

    // Where the stage sits on screen (recomputed on scroll/resize cheaply)
    let rect = null;
    function measure() {
      rect = stage.getBoundingClientRect();
    }
    measure();
    window.addEventListener("resize", App.util.debounce(measure, 150));
    window.addEventListener(
      "scroll",
      function () {
        rect = null;
      },
      { passive: true },
    );

    const MAX_X = 10; // deg — left/right "look"
    const MAX_Y = 7; // deg — up/down tilt

    // Track globally so the portrait reacts before the cursor reaches it
    window.addEventListener(
      "mousemove",
      function (e) {
        if (!rect) measure();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        // Normalised distance of the cursor from the portrait centre (-1 … 1)
        const nx = Math.max(
          -1,
          Math.min(1, (e.clientX - cx) / (window.innerWidth / 2)),
        );
        const ny = Math.max(
          -1,
          Math.min(1, (e.clientY - cy) / (window.innerHeight / 2)),
        );

        if (window.gsap && CONFIG.animations.enabled) {
          gsap.to(stage, {
            rotateY: nx * MAX_X, // mouse right → look right, left → look left
            rotateX: -ny * MAX_Y, // vertical movement → tilt
            transformPerspective: 900,
            duration: 0.6,
            ease: "power2.out",
            overwrite: "auto",
          });
          layers.forEach(function (layer) {
            if (layer === stage) return;
            const d = parseFloat(layer.dataset.depth || "0");
            gsap.to(layer, {
              x: nx * d * 90,
              y: ny * d * 60,
              duration: 0.7,
              ease: "power2.out",
              overwrite: "auto",
            });
          });
        } else {
          stage.style.transform =
            "perspective(900px) rotateY(" +
            nx * MAX_X +
            "deg) rotateX(" +
            -ny * MAX_Y +
            "deg)";
        }

        // Moving light glare
        if (glare) {
          const lx = 50 + nx * 40;
          const ly = 40 + ny * 35;
          glare.style.setProperty("--gx", lx + "%");
          glare.style.setProperty("--gy", ly + "%");
        }
      },
      { passive: true },
    );

    // Gentle reset when the pointer leaves the window
    document.addEventListener("mouseleave", function () {
      if (window.gsap && CONFIG.animations.enabled) {
        gsap.to(stage, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.8,
          ease: "power3.out",
        });
        layers.forEach(function (layer) {
          gsap.to(layer, { x: 0, y: 0, duration: 0.8, ease: "power3.out" });
        });
      } else {
        stage.style.transform = "";
      }
    });

    // Multi-angle support: if you later add genuine angle photos, list them in
    // data attributes and the tilt will swap images near the extremes.
    // Example: <img id="portrait-img" data-angle-left="assets/images/profile/portrait-left.jpg" ...>
    const img = document.getElementById("portrait-img");
    if (img && (img.dataset.angleLeft || img.dataset.angleRight)) {
      const base = img.getAttribute("src");
      window.addEventListener(
        "mousemove",
        App.util.debounce(function (e) {
          if (!rect) measure();
          const nx =
            (e.clientX - (rect.left + rect.width / 2)) /
            (window.innerWidth / 2);
          let src = base;
          if (nx < -0.55 && img.dataset.angleLeft) src = img.dataset.angleLeft;
          else if (nx > 0.55 && img.dataset.angleRight)
            src = img.dataset.angleRight;
          if (img.getAttribute("src") !== src) img.setAttribute("src", src);
        }, 120),
        { passive: true },
      );
    }
  }

  return { init: init };
})();
