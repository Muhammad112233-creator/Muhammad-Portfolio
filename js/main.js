/* ============================================================
   main.js — application orchestrator.
   Loads JSON content, renders profile/about/skills/services/
   experience, then boots every module. GitHub sync is optional
   and non-blocking.
   ============================================================ */
window.App = window.App || {};

(function () {
  "use strict";

  /* ---------- static content renderers (JSON-driven) ---------- */

  function renderProfile(profile) {
    const aboutCopy = document.getElementById("about-copy");
    if (aboutCopy && Array.isArray(profile.bio)) {
      aboutCopy.innerHTML = profile.bio
        .map(function (p) {
          // Escape everything, then restore the one allowed emphasis tag.
          const safe = App.util
            .escapeHTML(p)
            .replace(/&lt;strong&gt;/g, "<strong>")
            .replace(/&lt;\/strong&gt;/g, "</strong>");
          return "<p>" + safe + "</p>";
        })
        .join("");
    }
    const roleList = document.getElementById("role-list");
    if (roleList && Array.isArray(profile.roles)) {
      roleList.innerHTML = profile.roles
        .map(function (r) {
          return (
            '<li><i data-lucide="' +
            App.util.escapeHTML(r.icon || "check-circle-2") +
            '"></i>' +
            App.util.escapeHTML(r.label) +
            "</li>"
          );
        })
        .join("");
    }
  }

  function renderSkills(skills) {
    const grid = document.getElementById("skills-grid");
    if (!grid || !Array.isArray(skills)) return;
    grid.innerHTML = skills
      .map(function (s) {
        if (!s || !s.name) return "";
        return (
          '<div class="skill-card reveal">' +
          '<i data-lucide="' +
          App.util.escapeHTML(s.icon || "sparkles") +
          '"></i>' +
          "<div><strong>" +
          App.util.escapeHTML(s.name) +
          "</strong>" +
          (s.note ? "<small>" + App.util.escapeHTML(s.note) + "</small>" : "") +
          "</div></div>"
        );
      })
      .join("");
  }

  function renderServices(services) {
    const digital = document.getElementById("digital-services");
    const estate = document.getElementById("estate-services");
    function cards(list, icon) {
      return (Array.isArray(list) ? list : [])
        .map(function (s) {
          if (!s || !s.title) return "";
          return (
            '<div class="service-card">' +
            '<i data-lucide="' +
            App.util.escapeHTML(s.icon || icon) +
            '"></i>' +
            "<div><strong>" +
            App.util.escapeHTML(s.title) +
            "</strong>" +
            (s.description
              ? "<small>" + App.util.escapeHTML(s.description) + "</small>"
              : "") +
            "</div></div>"
          );
        })
        .join("");
    }
    if (digital) digital.innerHTML = cards(services.digital, "code-2");
    if (estate) estate.innerHTML = cards(services.realEstate, "building-2");
  }

  function renderExperience(experience, education) {
    const section = document.getElementById("experience");
    if (!section) return;
    const expList = document.getElementById("experience-list");
    const eduList = document.getElementById("education-list");
    const expCol = document.getElementById("experience-col");
    const eduCol = document.getElementById("education-col");

    const exp = (Array.isArray(experience) ? experience : []).filter(
      function (e) {
        return e && e.role;
      },
    );
    const edu = (Array.isArray(education) ? education : []).filter(
      function (e) {
        return e && e.title;
      },
    );

    if (!exp.length && !edu.length) {
      section.hidden = true;
      return;
    }

    if (exp.length) {
      expList.innerHTML = exp
        .map(function (e) {
          return (
            '<div class="service-card"><i data-lucide="' +
            App.util.escapeHTML(e.icon || "briefcase") +
            '"></i>' +
            "<div><strong>" +
            App.util.escapeHTML(e.role) +
            "</strong>" +
            (e.org
              ? "<small>" +
                App.util.escapeHTML(e.org) +
                (e.period ? " · " + App.util.escapeHTML(e.period) : "") +
                "</small>"
              : "") +
            (e.description
              ? "<small>" + App.util.escapeHTML(e.description) + "</small>"
              : "") +
            "</div></div>"
          );
        })
        .join("");
    } else if (expCol) {
      expCol.hidden = true;
    }

    if (edu.length) {
      eduList.innerHTML = edu
        .map(function (e) {
          return (
            '<div class="service-card"><i data-lucide="' +
            App.util.escapeHTML(e.icon || "graduation-cap") +
            '"></i>' +
            "<div><strong>" +
            App.util.escapeHTML(e.title) +
            "</strong>" +
            (e.institution
              ? "<small>" +
                App.util.escapeHTML(e.institution) +
                (e.period ? " · " + App.util.escapeHTML(e.period) : "") +
                "</small>"
              : "") +
            "</div></div>"
          );
        })
        .join("");
    } else if (eduCol) {
      eduCol.hidden = true;
    }

    section.hidden = false;
  }

  function renderOffice() {
    const office = CONFIG.office || {};
    const section = document.getElementById("office");
    if (!section || !office.mapEmbedUrl) return;
    const frame = document.getElementById("office-map");
    const link = document.getElementById("office-link");
    const name = document.getElementById("office-name");
    const interactive = document.getElementById("office-interactive");
    const preview = document.getElementById("office-preview");
    if (interactive && frame) {
      interactive.addEventListener("click", function () {
        if (!frame.src) frame.src = office.mapEmbedUrl; // Google frame loads only on request
        frame.hidden = false;
        if (preview) preview.hidden = true;
        interactive.hidden = true;
      });
    }
    if (link && office.mapsLink) link.href = office.mapsLink;
    if (name && office.name) name.textContent = office.name;
    section.hidden = false;
  }

  /* ---------- boot ---------- */
  document.addEventListener("DOMContentLoaded", async function () {
    // Instant modules first (no network)
    App.Theme.init();
    const i18nReady = App.i18n.init();
    App.Loader.init();
    App.Navigation.init();
    App.Cursor.init();
    App.Portrait.init();
    App.Contact.init();
    App.Performance.init();

    await i18nReady; // dictionary must exist before anything renders text

    // Load all JSON content in parallel; each falls back safely
    const results = await Promise.all([
      App.util.loadJSON("data/profile.json", {}),
      App.util.loadJSON("data/skills.json", []),
      App.util.loadJSON("data/services.json", {}),
      App.util.loadJSON("data/projects.json", []),
      App.util.loadJSON("data/properties.json", []),
      App.util.loadJSON("data/experience.json", []),
      App.util.loadJSON("data/education.json", []),
    ]);
    const profile = results[0],
      skills = results[1],
      services = results[2],
      projects = results[3],
      properties = results[4],
      experience = results[5],
      education = results[6];

    // Render JSON-driven static content
    renderProfile(profile);
    renderSkills(skills);
    renderServices(services);
    renderExperience(experience, education);
    renderOffice();

    // Data-driven systems
    App.Projects.init(projects);
    App.RealEstate.init(properties);

    // Icons for everything rendered so far
    App.util.refreshIcons();

    // Animations after content exists
    App.Animations.init();

    // Optional GitHub enrichment — never blocks the UI
    if (CONFIG.githubApiEnabled) {
      App.Github.sync(App.Projects.existingKeys(), function (fresh) {
        App.Projects.addFromApi(fresh);
        App.util.refreshIcons();
      });
    }
  });
})();
