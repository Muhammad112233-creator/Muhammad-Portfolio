/* ============================================================
   projects.js — renders digital projects from data/projects.json
   Features: category filters, search, featured-first ordering,
   Load More pagination, detail modal, GitHub API merge.
   All content comes from the JSON — no markup changes needed
   to add a project.
   ============================================================ */
window.App = window.App || {};

App.Projects = (function () {
  "use strict";

  var PAGE = 6;
  var all = []; // every project (JSON + API)
  var state = { category: "all", query: "", shown: PAGE };

  var grid, pills, search, loadMoreBtn, modal;

  /* ---------- validation & normalisation ---------- */
  function normalise(raw, i) {
    if (!raw || typeof raw !== "object") return null;
    const name = String(raw.name || "").trim();
    if (!name) return null; // a project without a name is skipped
    return {
      id: raw.id || "p-" + i,
      name: name,
      description: String(raw.description || "No description provided yet."),
      image:
        App.util.validURL(raw.image) ||
        /\.(svg|png|jpe?g|webp|gif)$/i.test(raw.image || "")
          ? raw.image || ""
          : "",
      video: App.util.validURL(raw.video) ? raw.video : "",
      repoUrl: App.util.validURL(raw.repoUrl) ? raw.repoUrl : "",
      liveUrl: App.util.validURL(raw.liveUrl) ? raw.liveUrl : "",
      stack: Array.isArray(raw.stack)
        ? raw.stack.map(String).filter(Boolean)
        : [],
      category: String(raw.category || "Other Projects"),
      featured: raw.featured === true,
      status: String(raw.status || "Active"),
      updated: String(raw.updated || ""),
      fromApi: raw.fromApi === true,
    };
  }

  /* ---------- filtering ---------- */
  function filtered() {
    return App.Filters.apply(all, [
      function (p) {
        return state.category === "all" || p.category === state.category;
      },
      function (p) {
        return App.Filters.matchesQuery(
          p,
          ["name", "description", "stack", "category"],
          state.query,
        );
      },
    ]).sort(function (a, b) {
      if (a.featured !== b.featured) return a.featured ? -1 : 1; // featured first
      return (b.updated || "").localeCompare(a.updated || ""); // then newest
    });
  }

  /* ---------- rendering ---------- */
  function cardHTML(p) {
    const img = p.image || CONFIG.images.cardFallback;
    const tags = p.stack
      .slice(0, 4)
      .map(function (t) {
        return '<span class="tag">' + App.util.escapeHTML(t) + "</span>";
      })
      .join("");
    const live = p.liveUrl
      ? '<a class="btn btn-primary" href="' +
        App.util.escapeHTML(p.liveUrl) +
        '" target="_blank" rel="noopener" data-stop><i data-lucide="external-link"></i>' +
        App.i18n.t("proj.liveDemo") +
        "</a>"
      : "";
    const repo = p.repoUrl
      ? '<a class="btn btn-outline" href="' +
        App.util.escapeHTML(p.repoUrl) +
        '" target="_blank" rel="noopener" data-stop><i data-lucide="github"></i>' +
        App.i18n.t("proj.repo") +
        "</a>"
      : "";
    return (
      "" +
      '<article class="project-card card-enter" data-id="' +
      App.util.escapeHTML(p.id) +
      '" tabindex="0" role="button" aria-label="' +
      App.util.escapeHTML(App.i18n.t("proj.viewFor", { name: p.name })) +
      '">' +
      '<div class="card-media">' +
      (p.featured
        ? '<div class="card-badges"><span class="badge badge-featured">' +
          App.i18n.t("proj.featured") +
          "</span></div>"
        : "") +
      '<img src="' +
      App.util.escapeHTML(img) +
      '" alt="' +
      App.util.escapeHTML(App.i18n.t("proj.screenshotOf", { name: p.name })) +
      '" loading="lazy" width="1200" height="800">' +
      '<div class="card-overlay"><span><i data-lucide="maximize-2"></i>' +
      App.i18n.t("proj.viewDetails") +
      "</span></div>" +
      "</div>" +
      '<div class="card-body">' +
      '<h3 class="card-title">' +
      App.util.escapeHTML(p.name) +
      "</h3>" +
      '<p class="card-desc">' +
      App.util.escapeHTML(p.description) +
      "</p>" +
      '<div class="tag-row">' +
      tags +
      "</div>" +
      '<div class="card-actions">' +
      live +
      repo +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function render() {
    if (!grid) return;
    const items = filtered();
    const visible = items.slice(0, state.shown);

    grid.innerHTML = visible.length
      ? visible.map(cardHTML).join("")
      : '<div class="empty-state"><p>' +
        App.util.escapeHTML(App.i18n.t("proj.empty")) +
        "</p></div>";

    grid.querySelectorAll("img").forEach(App.util.guardImage);

    if (loadMoreBtn) {
      loadMoreBtn.hidden = state.shown >= items.length;
      loadMoreBtn.querySelector("svg") && App.util.refreshIcons();
    }

    // Update the hero counter with the real number of loaded projects
    const stat = document.getElementById("stat-projects");
    if (stat) stat.dataset.count = String(all.length || 50);

    App.util.refreshIcons();
  }

  let currentProject = null;
  let categoryList = [];

  function buildCategoryPills() {
    App.Filters.buildPills(
      pills,
      categoryList.map(function (c) {
        return { value: c, label: c === "all" ? App.i18n.t("proj.all") : c };
      }),
      state.category,
      function (v) {
        state.category = v;
        state.shown = PAGE;
        render();
      },
    );
  }

  /* ---------- modal ---------- */
  function openModal(p) {
    if (!modal) return;
    currentProject = p;
    const $ = function (id) {
      return document.getElementById(id);
    };
    const img = $("pm-image");
    img.src = p.image || CONFIG.images.cardFallback;
    img.alt = App.i18n.t("proj.screenshotOf", { name: p.name });
    App.util.guardImage(img);
    $("pm-category").textContent =
      p.category + (p.fromApi ? " · via GitHub API" : "");
    $("pm-title").textContent = p.name;
    $("pm-description").textContent = p.description;
    $("pm-stack").innerHTML = p.stack
      .map(function (t) {
        return '<span class="tag">' + App.util.escapeHTML(t) + "</span>";
      })
      .join("");
    $("pm-status").textContent = p.status || "—";
    $("pm-updated").textContent = p.updated || "—";
    const live = $("pm-live"),
      repo = $("pm-repo");
    live.hidden = !p.liveUrl;
    if (p.liveUrl) live.href = p.liveUrl;
    repo.hidden = !p.repoUrl;
    if (p.repoUrl) repo.href = p.repoUrl;

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    App.util.refreshIcons();
    const closeBtn = modal.querySelector(".modal-close");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  }

  /* ---------- public API ---------- */
  function init(projects) {
    grid = document.getElementById("projects-grid");
    pills = document.getElementById("project-pills");
    search = document.getElementById("project-search");
    loadMoreBtn = document.getElementById("projects-load-more");
    modal = document.getElementById("project-modal");

    all = (Array.isArray(projects) ? projects : [])
      .map(normalise)
      .filter(Boolean);

    // Category pills: fixed order from the spec, plus anything extra in data
    const SPEC = [
      "Frontend Development",
      "JavaScript Applications",
      "UI/UX Projects",
      "Shopify",
      "SEO",
      "Web Applications",
      "AI Tools",
      "Utility Applications",
      "Other Projects",
    ];
    const present = {};
    all.forEach(function (p) {
      present[p.category] = true;
    });
    const cats = ["all"].concat(
      SPEC.filter(function (c) {
        return present[c];
      }),
    );
    Object.keys(present).forEach(function (c) {
      if (cats.indexOf(c) === -1) cats.push(c);
    });

    categoryList = cats;
    buildCategoryPills();

    if (search) {
      search.addEventListener(
        "input",
        App.util.debounce(function () {
          state.query = search.value;
          state.shown = PAGE;
          render();
        }, 180),
      );
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", function () {
        state.shown += PAGE;
        render();
      });
    }

    // Card click / keyboard → modal (links opt out via data-stop)
    if (grid) {
      grid.addEventListener("click", function (e) {
        if (e.target.closest("[data-stop]")) return;
        const card = e.target.closest(".project-card");
        if (!card) return;
        const p = all.find(function (x) {
          return x.id === card.dataset.id;
        });
        if (p) openModal(p);
      });
      grid.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        const card = e.target.closest(".project-card");
        if (!card) return;
        e.preventDefault();
        const p = all.find(function (x) {
          return x.id === card.dataset.id;
        });
        if (p) openModal(p);
      });
    }

    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target.closest("[data-close]")) closeModal();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeModal();
      });
    }

    document.addEventListener("i18n:change", function () {
      buildCategoryPills();
      render();
      if (currentProject && modal && !modal.hidden) openModal(currentProject);
    });

    render();
  }

  /** Merge additional repositories fetched by App.Github. */
  function addFromApi(fresh) {
    const normalised = fresh.map(normalise).filter(Boolean);
    all = all.concat(normalised);
    render();
  }

  function existingKeys() {
    const set = new Set();
    all.forEach(function (p) {
      set.add(p.name.toLowerCase());
      if (p.repoUrl) set.add(p.repoUrl.toLowerCase());
    });
    return set;
  }

  return { init: init, addFromApi: addFromApi, existingKeys: existingKeys };
})();
