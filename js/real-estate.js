/* ============================================================
   real-estate.js — DHA Lahore property showcase.
   Renders listings from data/properties.json with transaction,
   type, phase and price filters plus search. Every card carries
   a WhatsApp inquiry link. Sample records are clearly labelled.
   ============================================================ */
window.App = window.App || {};

App.RealEstate = (function () {
  "use strict";

  var all = [];
  var state = {
    deal: "all",
    type: "all",
    phase: "all",
    price: "all",
    query: "",
  };

  var grid, search, typeSel, phaseSel, priceSel, dealPills, modal, note;

  /* ---------- validation & normalisation ---------- */
  function normalise(raw, i) {
    if (!raw || typeof raw !== "object") return null;
    const title = String(raw.title || "").trim();
    if (!title) return null;
    return {
      id: raw.id || "prop-" + i,
      title: title,
      type: String(raw.type || "House"), // House | Plot | Apartment | Commercial
      deal: String(raw.deal || "Sale"), // Sale | Rent
      usage: String(raw.usage || "Residential"), // Residential | Commercial
      price: Number(raw.price) > 0 ? Number(raw.price) : 0,
      priceLabel: String(raw.priceLabel || ""),
      location: String(raw.location || "DHA Lahore"),
      phase: String(raw.phase || ""),
      block: String(raw.block || ""),
      area: String(raw.area || ""),
      bedrooms: raw.bedrooms == null ? "" : String(raw.bedrooms),
      bathrooms: raw.bathrooms == null ? "" : String(raw.bathrooms),
      description: String(raw.description || ""),
      images: Array.isArray(raw.images) ? raw.images.filter(Boolean) : [],
      video: App.util.validURL(raw.video) ? raw.video : "",
      available: raw.available !== false,
      featured: raw.featured === true,
      sample: raw.sample === true,
    };
  }

  let typeNames = {};
  let currentProperty = null;

  function typeLabel(key, fallback) {
    const k = "type." + String(key).toLowerCase();
    const v = App.i18n.t(k);
    return v === k ? fallback : v;
  }

  function dealLabel(p) {
    return App.i18n.t(p.deal === "Rent" ? "estate.forRent" : "estate.forSale");
  }

  function refreshSelectLabels() {
    if (typeSel)
      Array.prototype.forEach.call(typeSel.options, function (o) {
        if (o.value !== "all")
          o.textContent = typeLabel(
            o.value,
            (typeNames[o.value] || o.value) + "s",
          );
      });
    if (phaseSel)
      Array.prototype.forEach.call(phaseSel.options, function (o) {
        if (o.value !== "all")
          o.textContent = App.i18n.t("estate.phaseNum", { n: o.value });
      });
  }

  function buildDealPills() {
    App.Filters.buildPills(
      dealPills,
      [
        { value: "all", label: App.i18n.t("estate.all") },
        { value: "sale", label: App.i18n.t("estate.buy") },
        { value: "rent", label: App.i18n.t("estate.rent") },
      ],
      state.deal,
      function (v) {
        state.deal = v;
        render();
      },
    );
  }

  function priceText(p) {
    if (p.priceLabel) return p.priceLabel;
    if (p.price > 0)
      return (
        App.util.formatPKR(p.price) +
        (p.deal === "Rent" ? " " + App.i18n.t("estate.perMonth") : "")
      );
    return App.i18n.t("estate.priceOnRequest");
  }

  /* ---------- filtering ---------- */
  function filtered() {
    return App.Filters.apply(all, [
      function (p) {
        return state.deal === "all" || p.deal.toLowerCase() === state.deal;
      },
      function (p) {
        return state.type === "all" || p.type.toLowerCase() === state.type;
      },
      function (p) {
        return state.phase === "all" || p.phase === state.phase;
      },
      function (p) {
        if (state.price === "all") return true;
        if (p.price <= 0) return state.price === "all"; // POA items only under "Any Price"
        const parts = state.price.split("-");
        return p.price >= Number(parts[0]) && p.price < Number(parts[1]);
      },
      function (p) {
        return App.Filters.matchesQuery(
          p,
          [
            "title",
            "location",
            "phase",
            "block",
            "area",
            "type",
            "description",
          ],
          state.query,
        );
      },
    ]).sort(function (a, b) {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return 0;
    });
  }

  /* ---------- rendering ---------- */
  function specChips(p) {
    let out = "";
    if (p.area)
      out +=
        '<span><i data-lucide="ruler"></i>' +
        App.util.escapeHTML(p.area) +
        "</span>";
    if (p.bedrooms !== "" && p.bedrooms !== "0")
      out +=
        '<span><i data-lucide="bed-double"></i>' +
        App.util.escapeHTML(p.bedrooms) +
        " Bed</span>";
    if (p.bathrooms !== "" && p.bathrooms !== "0")
      out +=
        '<span><i data-lucide="bath"></i>' +
        App.util.escapeHTML(p.bathrooms) +
        " Bath</span>";
    return out ? '<div class="spec-chips">' + out + "</div>" : "";
  }

  function cardHTML(p) {
    const img = p.images[0] || CONFIG.images.cardFallback;
    const msg =
      "Assalam-o-Alaikum Muhammad, I am interested in this property: " +
      p.title +
      " (" +
      [p.area, p.location, "DHA Phase " + p.phase].filter(Boolean).join(", ") +
      "). Reference ID: " +
      p.id;
    return (
      "" +
      '<article class="property-card card-enter" data-id="' +
      App.util.escapeHTML(p.id) +
      '" tabindex="0" role="button" aria-label="' +
      App.util.escapeHTML(App.i18n.t("proj.viewFor", { name: p.title })) +
      '">' +
      '<div class="card-media">' +
      '<div class="card-badges">' +
      '<span class="badge ' +
      (p.deal === "Rent" ? "badge-rent" : "badge-sale") +
      '">' +
      App.util.escapeHTML(dealLabel(p)) +
      "</span>" +
      (p.sample
        ? '<span class="badge badge-demo">' +
          App.util.escapeHTML(App.i18n.t("estate.demo")) +
          "</span>"
        : "") +
      (p.available
        ? ""
        : '<span class="badge badge-status">' +
          App.util.escapeHTML(App.i18n.t("estate.notAvail")) +
          "</span>") +
      "</div>" +
      '<img src="' +
      App.util.escapeHTML(img) +
      '" alt="Photo of ' +
      App.util.escapeHTML(p.title) +
      " in " +
      App.util.escapeHTML(p.location) +
      '" loading="lazy" width="1200" height="800">' +
      '<div class="card-overlay"><span><i data-lucide="maximize-2"></i>' +
      App.i18n.t("proj.viewDetails") +
      "</span></div>" +
      "</div>" +
      '<div class="card-body">' +
      '<p class="card-price">' +
      App.util.escapeHTML(priceText(p)) +
      "</p>" +
      '<h3 class="card-title">' +
      App.util.escapeHTML(p.title) +
      "</h3>" +
      '<p class="card-loc"><i data-lucide="map-pin"></i>' +
      App.util.escapeHTML(
        [
          p.block ? App.i18n.t("estate.block") + " " + p.block : "",
          p.phase ? App.i18n.t("estate.phaseLabel") + " " + p.phase : "",
          p.location,
        ]
          .filter(Boolean)
          .join(" · "),
      ) +
      "</p>" +
      specChips(p) +
      '<div class="card-actions">' +
      '<a class="btn btn-whatsapp" href="' +
      App.util.waLink(msg) +
      '" target="_blank" rel="noopener" data-stop>' +
      '<i data-lucide="message-circle"></i>' +
      App.util.escapeHTML(App.i18n.t("estate.waCard")) +
      "</a>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  function render() {
    if (!grid) return;
    const items = filtered();
    grid.innerHTML = items.length
      ? items.map(cardHTML).join("")
      : '<div class="empty-state"><p>' +
        App.util.escapeHTML(App.i18n.t("estate.empty")) +
        "</p></div>";
    grid.querySelectorAll("img").forEach(App.util.guardImage);
    if (note) {
      const hasSamples = all.some(function (p) {
        return p.sample;
      });
      note.style.display = hasSamples ? "" : "none";
    }
    App.util.refreshIcons();
  }

  /* ---------- modal ---------- */
  function openModal(p) {
    if (!modal) return;
    currentProperty = p;
    const $ = function (id) {
      return document.getElementById(id);
    };
    const img = $("prm-image");
    img.src = p.images[0] || CONFIG.images.cardFallback;
    img.alt = "Photo of " + p.title;
    App.util.guardImage(img);
    $("prm-badges").textContent = [
      typeLabel(String(p.type).toLowerCase(), p.type),
      p.usage,
      dealLabel(p),
      p.available
        ? App.i18n.t("estate.available")
        : App.i18n.t("estate.notAvail"),
      p.sample ? App.i18n.t("estate.demoListing") : "",
    ]
      .filter(Boolean)
      .join(" · ");
    $("prm-title").textContent = p.title;
    $("prm-price").textContent = priceText(p);

    const specs = [];
    if (p.area) specs.push(["ruler", App.i18n.t("estate.area"), p.area]);
    if (p.bedrooms !== "" && p.bedrooms !== "0")
      specs.push(["bed-double", App.i18n.t("estate.bedrooms"), p.bedrooms]);
    if (p.bathrooms !== "" && p.bathrooms !== "0")
      specs.push(["bath", App.i18n.t("estate.bathrooms"), p.bathrooms]);
    if (p.phase) specs.push(["map", App.i18n.t("estate.phaseLabel"), p.phase]);
    if (p.block)
      specs.push(["layout-grid", App.i18n.t("estate.block"), p.block]);
    specs.push(["map-pin", App.i18n.t("estate.location"), p.location]);
    $("prm-specs").innerHTML = specs
      .map(function (s) {
        return (
          '<li><i data-lucide="' +
          s[0] +
          '"></i><span><strong>' +
          s[1] +
          ":</strong> " +
          App.util.escapeHTML(s[2]) +
          "</span></li>"
        );
      })
      .join("");

    $("prm-description").textContent =
      p.description || App.i18n.t("estate.descFallback");
    const msg =
      "Assalam-o-Alaikum Muhammad, I am interested in this property: " +
      p.title +
      " (Reference ID: " +
      p.id +
      ").";
    $("prm-whatsapp").href = App.util.waLink(msg);
    $("prm-call").href = "tel:" + CONFIG.phoneIntl;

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
  function init(properties) {
    grid = document.getElementById("properties-grid");
    search = document.getElementById("property-search");
    typeSel = document.getElementById("property-type");
    phaseSel = document.getElementById("property-phase");
    priceSel = document.getElementById("property-price");
    dealPills = document.getElementById("property-deal-pills");
    modal = document.getElementById("property-modal");
    note = document.getElementById("listings-note");

    all = (Array.isArray(properties) ? properties : [])
      .map(normalise)
      .filter(Boolean);

    // Transaction pills
    buildDealPills();

    // Type + phase selects, built from data
    const types = {},
      phases = {};
    all.forEach(function (p) {
      if (p.type) types[p.type.toLowerCase()] = p.type;
      if (p.phase) phases[p.phase] = true;
    });
    Object.keys(types)
      .sort()
      .forEach(function (k) {
        typeSel.appendChild(
          App.util.el("option", { value: k }, types[k] + "s"),
        );
      });
    Object.keys(phases)
      .sort(function (a, b) {
        return Number(a) - Number(b);
      })
      .forEach(function (ph) {
        phaseSel.appendChild(
          App.util.el("option", { value: ph }, "Phase " + ph),
        );
      });

    typeNames = types;
    refreshSelectLabels();

    typeSel.addEventListener("change", function () {
      state.type = typeSel.value;
      render();
    });
    phaseSel.addEventListener("change", function () {
      state.phase = phaseSel.value;
      render();
    });
    priceSel.addEventListener("change", function () {
      state.price = priceSel.value;
      render();
    });
    if (search) {
      search.addEventListener(
        "input",
        App.util.debounce(function () {
          state.query = search.value;
          render();
        }, 180),
      );
    }

    // Card click / keyboard → modal
    if (grid) {
      grid.addEventListener("click", function (e) {
        if (e.target.closest("[data-stop]")) return;
        const card = e.target.closest(".property-card");
        if (!card) return;
        const p = all.find(function (x) {
          return x.id === card.dataset.id;
        });
        if (p) openModal(p);
      });
      grid.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        const card = e.target.closest(".property-card");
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
      buildDealPills();
      refreshSelectLabels();
      render();
      if (currentProperty && modal && !modal.hidden) openModal(currentProperty);
    });

    render();
  }

  return { init: init };
})();
