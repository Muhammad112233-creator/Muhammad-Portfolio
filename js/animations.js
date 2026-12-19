/* ============================================================
   animations.js — GSAP + ScrollTrigger scroll animations,
   hero entrance after the intro, counters for REAL data only,
   card tilt, and a subtle Three.js particle field in the hero.
   Every feature degrades gracefully if a library is missing.
   ============================================================ */
window.App = window.App || {};

App.Animations = (function () {
  "use strict";

  /* ---------------- Three.js hero particles ---------------- */
  function initHeroCanvas() {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas || !window.THREE) return;
    if (App.util.prefersReducedMotion()) {
      canvas.remove();
      return;
    }

    try {
      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: false,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
      camera.position.z = 8;

      const COUNT = window.innerWidth < 768 ? 220 : 480;
      const positions = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 24;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

      const matA = new THREE.PointsMaterial({
        color: 0x00d4ff,
        size: 0.035,
        transparent: true,
        opacity: 0.75,
      });
      const matB = new THREE.PointsMaterial({
        color: 0x6c63ff,
        size: 0.05,
        transparent: true,
        opacity: 0.55,
      });
      const half = Math.floor(COUNT / 2);
      const geoA = geo.clone();
      geoA.setDrawRange(0, half);
      const geoB = geo.clone();
      geoB.setDrawRange(half, COUNT - half);
      const pointsA = new THREE.Points(geoA, matA);
      const pointsB = new THREE.Points(geoB, matB);
      scene.add(pointsA);
      scene.add(pointsB);

      let mouseX = 0,
        mouseY = 0,
        raf = null,
        visible = true;
      window.addEventListener(
        "mousemove",
        function (e) {
          mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
          mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
        },
        { passive: true },
      );

      function resize() {
        const hero = canvas.parentElement;
        const w = hero.clientWidth,
          h = hero.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      window.addEventListener("resize", App.util.debounce(resize, 150));
      resize();

      // Pause when hero is off-screen (performance)
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
        }).observe(canvas);
      }

      let t = 0;
      (function loop() {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        t += 0.0016;
        pointsA.rotation.y = t;
        pointsB.rotation.y = -t * 0.7;
        pointsA.rotation.x = t * 0.4;
        pointsB.rotation.x = t * 0.25;
        camera.position.x += (mouseX * 0.6 - camera.position.x) * 0.04;
        camera.position.y += (-mouseY * 0.4 - camera.position.y) * 0.04;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
      })();
    } catch (err) {
      console.warn("[Three] Hero canvas disabled:", err.message);
      canvas.remove();
    }
  }

  /* ---------------- counters (real numbers only) ---------------- */
  function initCounters(useGsap) {
    document.querySelectorAll("[data-count]").forEach(function (el) {
      const target = parseInt(el.dataset.count, 10);
      if (!isFinite(target)) return;
      if (useGsap && window.ScrollTrigger) {
        const obj = { v: 0 };
        gsap.to(obj, {
          v: target,
          duration: 1.4,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
          onUpdate: function () {
            el.textContent = String(Math.round(obj.v));
          },
        });
      } else {
        el.textContent = String(target);
      }
    });
  }

  /* ---------------- card tilt (fine pointer only) ---------------- */
  function initTilt() {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (App.util.prefersReducedMotion()) return;
    document.addEventListener(
      "mousemove",
      App.util.debounce(function () {}, 1000),
      { passive: true },
    ); // keep listener pool warm (noop)
    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -4;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 4;
        card.style.transform =
          "perspective(800px) rotateX(" +
          rx +
          "deg) rotateY(" +
          ry +
          "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------------- main ---------------- */
  function init() {
    const useGsap =
      CONFIG.animations.enabled &&
      !!window.gsap &&
      !App.util.prefersReducedMotion();

    if (useGsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);

      // Section reveals
      gsap.utils.toArray(".reveal").forEach(function (el) {
        gsap.fromTo(
          el,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
            onComplete: function () {
              el.classList.add("revealed");
            },
          },
        );
      });

      // Gentle parallax on the orbs
      gsap.utils.toArray(".hero-orb").forEach(function (orb, i) {
        gsap.to(orb, {
          yPercent: i === 0 ? 22 : -18,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });
      });
    } else {
      // No-GSAP fallback: reveal via IntersectionObserver + CSS transition
      document.documentElement.classList.add("no-gsap");
      const els = document.querySelectorAll(".reveal");
      if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (en) {
              if (en.isIntersecting) {
                en.target.classList.add("revealed");
                obs.unobserve(en.target);
              }
            });
          },
          { rootMargin: "0px 0px -10% 0px" },
        );
        els.forEach(function (el) {
          obs.observe(el);
        });
      } else {
        els.forEach(function (el) {
          el.classList.add("revealed");
        });
      }
    }

    // Hero entrance once the intro has finished
    document.addEventListener("app:introDone", function onDone() {
      document.removeEventListener("app:introDone", onDone);
      if (useGsap) {
        gsap.from(".hero-copy > *", {
          opacity: 0,
          y: 26,
          duration: 0.8,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "all",
        });
        gsap.from(".portrait-stage", {
          opacity: 0,
          scale: 0.92,
          duration: 1,
          ease: "power3.out",
          clearProps: "opacity,transform",
        });
      }
      initCounters(useGsap);
    });

    initHeroCanvas();
    initTilt();
  }

  return { init: init };
})();
