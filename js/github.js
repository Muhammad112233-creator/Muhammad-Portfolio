/* ============================================================
   github.js — OPTIONAL GitHub REST API integration.
   - No personal access token needed for public repositories.
   - Merges public repos (not already listed in projects.json)
     into the project system under "Other Projects".
   - The site NEVER depends on this API: any failure silently
     falls back to the local JSON data only.
   ============================================================ */
window.App = window.App || {};

App.Github = (function () {
  "use strict";

  function status(msg, cls) {
    const note = document.getElementById("github-status");
    if (!note) return;
    note.textContent = msg || "";
    note.className = "api-note" + (cls ? " " + cls : "");
  }

  /** Map an API repo object to the internal project shape. */
  function repoToProject(repo) {
    return {
      id: "gh-" + repo.id,
      name: repo.name.replace(/[-_]/g, " ").replace(/\b\w/g, function (c) {
        return c.toUpperCase();
      }),
      description: repo.description || "Public repository on GitHub.",
      image: "", // no screenshot supplied → fallback art is used, never faked
      video: "",
      repoUrl: repo.html_url,
      liveUrl: repo.homepage || "",
      stack: repo.language ? [repo.language] : [],
      category: "Other Projects",
      featured: false,
      status: repo.archived ? "Archived" : "Public Repository",
      updated: repo.updated_at ? repo.updated_at.slice(0, 10) : "",
      fromApi: true,
    };
  }

  /**
   * Fetch public repos and hand any NEW ones to the projects module.
   * existingNames: Set of lower-cased names/URLs already in projects.json
   */
  async function sync(existingNames, onRepos) {
    if (!CONFIG.githubApiEnabled) return;
    status(App.i18n.t("github.syncing"));
    const url =
      "https://api.github.com/users/" +
      encodeURIComponent(CONFIG.githubUsername) +
      "/repos?per_page=" +
      CONFIG.githubApiPerPage +
      "&sort=updated&type=owner";
    try {
      const controller = new AbortController();
      const timer = setTimeout(function () {
        controller.abort();
      }, 8000);
      const res = await fetch(url, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error("GitHub API responded " + res.status);
      const repos = await res.json();
      if (!Array.isArray(repos)) throw new Error("Unexpected API response");

      const fresh = repos
        .filter(function (r) {
          return !r.fork;
        })
        .filter(function (r) {
          return (
            !existingNames.has(r.name.toLowerCase()) &&
            !existingNames.has(r.html_url.toLowerCase())
          );
        })
        .map(repoToProject);

      if (fresh.length) {
        onRepos(fresh);
        status(App.i18n.t("github.added", { n: fresh.length }), "ok");
      } else {
        status(App.i18n.t("github.inSync"), "ok");
      }
      setTimeout(function () {
        status("");
      }, 6000);
    } catch (err) {
      console.warn("[GitHub] Sync skipped:", err.message);
      status(App.i18n.t("github.unavailable"), "warn");
      setTimeout(function () {
        status("");
      }, 6000);
    }
  }

  return { sync: sync };
})();
