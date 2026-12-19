/* ============================================================
   config.js — central configuration. EDIT THIS FILE to update
   your contact details, social links and site preferences.
   ============================================================ */
window.CONFIG = {
  // ---- Identity ----
  fullName: "Muhammad",
  titles: {
    primary: "Frontend Web Developer | Real Estate Agent",
    dev: "Frontend Web Developer",
    estate: "Real Estate Agent — DHA Lahore Specialist",
  },

  // ---- Contact (edit these) ----
  email: "muhammaddev369@gmail.com", // TODO: replace with your real email address
  whatsappNumber: "923238883327", // International format, no "+" or spaces
  whatsappDisplay: "0323 888 3327", // Human-readable local format
  phoneIntl: "+923238883327", // Used for tel: links

  // ---- Office location (Google Maps embed) ----
  office: {
    name: "A&A Properties",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3401.58357613761!2d74.44076697628614!3d31.508128147745513!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39190fe0b2389c85%3A0x7d10b81c06b191da!2sA%26A%20Properties!5e0!3m2!1sen!2s!4v1797585638541!5m2!1sen!2s",
    mapsLink:
      "https://www.google.com/maps/search/?api=1&query=A%26A+Properties",
  },

  // ---- GitHub ----
  githubUsername: "Muhammad112233-creator",
  githubUrl: "https://github.com/Muhammad112233-creator", // TODO: replace with your GitHub profile URL
  githubApiEnabled: true, // Set false to rely only on data/projects.json
  githubApiPerPage: 100,

  // ---- Social links (leave "" to hide) ----
  social: {
    github: "https://github.com/Muhammad112233-creator",
    linkedin: "https://www.linkedin.com/in/muhammaddev", // TODO: e.g. "https://www.linkedin.com/in/your-handle"
    twitter: "https://x.com/MuhammadCh369", // TODO (optional)
    instagram: "https://www.instagram.com/muhammadch.369", // TODO (optional)
  },

  // ---- SEO / site ----
  siteTitle: "Muhammad — Frontend Web Developer & Real Estate Agent",
  siteUrl: "https://Muhammad112233-creator.github.io/Muhammad-Portfolio/",

  // ---- Preferences ----
  theme: {
    default: "light", // "dark" | "light"
    storageKey: "muhammad-theme",
  },
  animations: {
    enabled: true, // Master switch for GSAP animations
    introSessionKey: "muhammad-intro-seen", // sessionStorage key so intro plays once per session
  },

  // ---- Languages (English is the default) ----
  i18n: {
    default: "en", // en | ur | hi | ru | zh | es | ar | fr | bn
    storageKey: "muhammad-lang",
  },

  // ---- Fallback imagery ----
  images: {
    portrait: "assets/images/profile/Muhammad.png",
    cardFallback: "assets/images/backgrounds/fallback-card.svg",
  },
};
