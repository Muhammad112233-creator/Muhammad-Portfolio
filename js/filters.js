/* ============================================================
   filters.js — generic, reusable filtering helpers shared by the
   projects system and the real-estate system.
   ============================================================ */
window.App = window.App || {};

App.Filters = (function () {
  "use strict";

  /** Case-insensitive "any field contains the query" test. */
  function matchesQuery(item, fields, query) {
    if (!query) return true;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return fields.some(function (f) {
      const v = item[f];
      if (Array.isArray(v)) return v.join(" ").toLowerCase().indexOf(q) !== -1;
      return (
        String(v == null ? "" : v)
          .toLowerCase()
          .indexOf(q) !== -1
      );
    });
  }

  /**
   * Render a pill button group into a container.
   * values: [{value, label}]  •  onChange(value)
   */
  function buildPills(container, values, activeValue, onChange) {
    if (!container) return;
    container.innerHTML = "";
    values.forEach(function (v) {
      const btn = App.util.el(
        "button",
        {
          class: "pill" + (v.value === activeValue ? " active" : ""),
          type: "button",
          role: "tab",
          "aria-selected": String(v.value === activeValue),
        },
        v.label,
      );
      btn.addEventListener("click", function () {
        container.querySelectorAll(".pill").forEach(function (p) {
          p.classList.remove("active");
          p.setAttribute("aria-selected", "false");
        });
        btn.classList.add("active");
        btn.setAttribute("aria-selected", "true");
        onChange(v.value);
      });
      container.appendChild(btn);
    });
  }

  /** Apply a map of predicate functions to a list of items. */
  function apply(items, predicates) {
    return items.filter(function (item) {
      return predicates.every(function (p) {
        return p(item);
      });
    });
  }

  return { matchesQuery: matchesQuery, buildPills: buildPills, apply: apply };
})();
