/* ============================================================
   loader.js — cinematic intro sequence (GSAP timeline)
   - Plays once per session (sessionStorage)
   - Skip Intro button always available
   - Respects prefers-reduced-motion and missing GSAP
   ============================================================ */
window.App = window.App || {};

App.Loader = (function () {
  "use strict";

  var finished = false;

  function finish(intro) {
    if (finished) return;
    finished = true;
    intro.classList.add("intro-done");
    try {
      sessionStorage.setItem(CONFIG.animations.introSessionKey, "1");
    } catch (e) {
      /* ignore */
    }
    document.dispatchEvent(new CustomEvent("app:introDone"));
    setTimeout(function () {
      intro.remove();
    }, 900);
  }

  function splitLetters(el) {
    const text = el.textContent;
    el.textContent = "";
    text.split("").forEach(function (ch) {
      const span = document.createElement("span");
      span.className = "char";
      span.textContent = ch === " " ? " " : ch;
      el.appendChild(span);
    });
  }

  function init() {
    const intro = document.getElementById("intro");
    if (!intro) {
      document.dispatchEvent(new CustomEvent("app:introDone"));
      return;
    }

    // Already seen this session → skip instantly.
    let seen = false;
    try {
      seen = sessionStorage.getItem(CONFIG.animations.introSessionKey) === "1";
    } catch (e) {
      /* ignore */
    }
    if (seen) {
      intro.remove();
      document.dispatchEvent(new CustomEvent("app:introDone"));
      return;
    }

    document.body.style.overflow = "hidden";
    const release = function () {
      document.body.style.overflow = "";
    };

    const skip = document.getElementById("skip-intro");
    if (skip)
      skip.addEventListener("click", function () {
        release();
        finish(intro);
      });

    // Reduced motion or no GSAP or animations disabled → brief fade only.
    if (
      App.util.prefersReducedMotion() ||
      !window.gsap ||
      !CONFIG.animations.enabled
    ) {
      setTimeout(function () {
        release();
        finish(intro);
      }, 700);
      return;
    }

    const name = document.getElementById("intro-name");
    splitLetters(name);

    const tl = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: function () {
        release();
        finish(intro);
      },
    });

    tl.to("#intro-kicker", { opacity: 1, duration: 0.5 }, 0.15)
      .to(
        "#intro-name .char",
        {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          duration: 0.7,
          stagger: 0.06,
          ease: "power4.out",
        },
        0.3,
      )
      .to("#intro-role-dev", { opacity: 1, y: 0, duration: 0.45 }, "-=0.25")
      .to(".intro-divider", { opacity: 1, duration: 0.35 }, "<")
      .to("#intro-role-estate", { opacity: 1, y: 0, duration: 0.45 }, "<+0.1")
      .to(
        "#intro-portrait",
        {
          opacity: 1,
          scale: 1,
          filter: "blur(0px)",
          duration: 0.6,
          ease: "power2.out",
        },
        "-=0.15",
      )
      .to({}, { duration: 0.55 }); // brief hold before transition into the site
  }

  return { init: init };
})();
