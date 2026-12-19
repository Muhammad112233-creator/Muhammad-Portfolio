/* ============================================================
   contact.js — contact cards + inquiry form.
   This is a static site with no backend: the form validates
   input, then opens the visitor's email client (mailto:) or
   WhatsApp with a structured, prefilled message.
   ============================================================ */
window.App = window.App || {};

App.Contact = (function () {
  "use strict";

  function init() {
    /* ----- contact cards from config ----- */
    const emailText = document.getElementById("contact-email-text");
    const emailCard = document.getElementById("contact-email-card");
    if (emailText) emailText.textContent = CONFIG.email;
    if (emailCard) emailCard.href = "mailto:" + CONFIG.email;

    const waText = document.getElementById("contact-whatsapp-text");
    const waCard = document.getElementById("contact-whatsapp-card");
    if (waText) waText.textContent = CONFIG.whatsappDisplay;
    if (waCard)
      waCard.href = App.util.waLink(
        "Assalam-o-Alaikum Muhammad, I would like to get in touch.",
      );

    const ghCard = document.getElementById("contact-github-card");
    if (ghCard) ghCard.href = CONFIG.githubUrl;

    const liCard = document.getElementById("contact-linkedin-card");
    if (liCard && App.util.validURL(CONFIG.social.linkedin)) {
      liCard.hidden = false;
      liCard.href = CONFIG.social.linkedin;
      const label = document.getElementById("contact-linkedin-text");
      if (label)
        label.textContent = CONFIG.social.linkedin.replace(/^https?:\/\//, "");
    }

    /* ----- footer social icons ----- */
    const socialWrap = document.getElementById("footer-social");
    if (socialWrap) {
      const map = {
        github: "github",
        linkedin: "linkedin",
        twitter: "twitter",
        instagram: "instagram",
      };
      Object.keys(map).forEach(function (key) {
        const url = CONFIG.social[key];
        if (!App.util.validURL(url)) return;
        const a = App.util.el("a", {
          class: "icon-btn",
          href: url,
          target: "_blank",
          rel: "noopener",
          "aria-label": key.charAt(0).toUpperCase() + key.slice(1),
        });
        a.innerHTML = '<i data-lucide="' + map[key] + '"></i>';
        socialWrap.appendChild(a);
      });
    }

    /* ----- form ----- */
    const form = document.getElementById("contact-form");
    if (!form) return;

    const name = document.getElementById("cf-name");
    const email = document.getElementById("cf-email");
    const inquiry = document.getElementById("cf-inquiry");
    const message = document.getElementById("cf-message");
    const feedback = document.getElementById("form-feedback");

    let channel = "email";
    form.querySelectorAll("button[type=submit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        channel = btn.dataset.channel || "email";
      });
    });

    function mark(field, ok) {
      field.classList.toggle("invalid", !ok);
      return ok;
    }

    function validate() {
      let ok = true;
      ok = mark(name, name.value.trim().length >= 2) && ok;
      ok = mark(inquiry, inquiry.value !== "") && ok;
      ok = mark(message, message.value.trim().length >= 10) && ok;
      if (email.value.trim()) {
        ok =
          mark(email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) &&
          ok;
      } else {
        mark(email, true);
      }
      return ok;
    }

    [name, email, inquiry, message].forEach(function (f) {
      f.addEventListener("input", function () {
        f.classList.remove("invalid");
        feedback.textContent = "";
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate()) {
        feedback.textContent = App.i18n.t("contact.errIncomplete");
        feedback.className = "form-feedback error";
        return;
      }

      const subject =
        "[" + inquiry.value + "] Inquiry for Muhammad — " + name.value.trim();
      const bodyLines = [
        "Name: " + name.value.trim(),
        email.value.trim() ? "Email: " + email.value.trim() : null,
        "Inquiry Type: " + inquiry.value,
        "",
        message.value.trim(),
      ].filter(Boolean);
      const body = bodyLines.join("\n");

      if (channel === "whatsapp") {
        window.open(App.util.waLink(body), "_blank", "noopener");
        feedback.textContent = App.i18n.t("contact.okWa");
      } else {
        const href =
          "mailto:" +
          CONFIG.email +
          "?subject=" +
          encodeURIComponent(subject) +
          "&body=" +
          encodeURIComponent(body);
        window.location.href = href;
        feedback.textContent = App.i18n.t("contact.okEmail");
      }
      feedback.className = "form-feedback ok";
    });
  }

  return { init: init };
})();
