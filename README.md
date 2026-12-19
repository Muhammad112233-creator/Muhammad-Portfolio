# Muhammad — Dual-Profession Interactive Portfolio

A premium, futuristic, fully interactive personal portfolio representing **two professional identities equally**:

1. **Frontend Web Developer & UI/UX Designer** (JavaScript · Shopify · SEO)
2. **Real Estate Agent — DHA Lahore Specialist** (Buying · Selling · Rentals)
   .

---

## Features

- **Cinematic intro** (GSAP timeline, letter-by-letter reveal, Skip Intro, once per session, respects reduced motion)
- **Dual-profession hero** with equal-weight cards, CTAs and real-data stats
- **Interactive portrait** — 3D tilt, parallax layers, moving light glare (touch devices skip the effect automatically)
- **Three.js particle field** in the hero (optional, degrades gracefully)
- **Projects system** — JSON-driven, category filters, search, featured-first, Load More, detail modal, **optional GitHub REST API sync** with automatic local fallback
- **Real estate showcase** — JSON-driven DHA Lahore listings with Buy/Rent, type, phase and price filters, search, detail modal and **WhatsApp inquiry links** on every card
- **Services** — digital and real-estate groups, equally presented
- **Contact** — validated form that opens the visitor's **email app (mailto:)** or **WhatsApp** (no fake backend)
- **Dark / light theme** with localStorage persistence
- **SEO** — semantic HTML, meta/OG/Twitter tags, JSON-LD, sitemap, robots, canonical
- **Accessible** — keyboard navigation, focus states, ARIA labels, reduced-motion support, image fallbacks

## Technology Stack

| Layer     | Choice                      | Notes                                    |
| --------- | --------------------------- | ---------------------------------------- |
| Markup    | HTML5                       | Semantic, single entry `index.html`      |
| Styling   | CSS3 (custom properties)    | 5 modular stylesheets, dark/light themes |
| Logic     | Vanilla JavaScript ES6+     | 16 small modules, no framework           |
| Animation | GSAP 3.12.5 + ScrollTrigger | Pinned CDN, site works without it        |
| 3D        | Three.js r128               | Hero particles only — genuinely useful   |
| Icons     | Lucide 0.462.0              | Pinned CDN, graceful fallback            |
| Fonts     | Google Fonts (Sora + Inter) | `display=swap`                           |
| Data      | Local JSON files            | Content management without touching code |
| Hosting   | GitHub Pages                | `.nojekyll` included                     |

## Folder Structure

```
Muhammad-Portfolio/
├── index.html              # Single-page application entry
├── 404.html                # GitHub Pages not-found page
├── README.md               # This file
├── .nojekyll               # Disables Jekyll so all files are served as-is
├── robots.txt              # Crawler rules
├── sitemap.xml             # Sitemap for search engines
├── site.webmanifest        # PWA-style metadata
│
├── css/
│   ├── themes.css          # Design tokens + dark/light themes
│   ├── main.css            # Base, layout, header, hero, sections
│   ├── components.css      # Buttons, cards, pills, modals, forms
│   ├── animations.css      # Cinematic intro, reveals, keyframes
│   └── responsive.css      # Breakpoints 1024/768/560/380
│
├── js/
│   ├── config.js           # ★ Central config — edit contact details HERE
│   ├── utilities.js        # Shared helpers (fetch, escape, WhatsApp links…)
│   ├── theme.js            # Dark/light switcher
│   ├── loader.js           # Cinematic intro sequence
│   ├── navigation.js       # Header, mobile menu, scroll progress, active link
│   ├── cursor.js           # Magnetic buttons (system cursor kept on purpose)
│   ├── portrait.js         # Interactive 3D portrait tilt/parallax
│   ├── filters.js          # Generic filter/pill helpers
│   ├── github.js           # Optional GitHub REST API sync (token-free)
│   ├── projects.js         # Projects: render/filter/search/modal/pagination
│   ├── real-estate.js      # Properties: render/filter/search/modal/WhatsApp
│   ├── contact.js          # Contact cards + validated mailto/WhatsApp form
│   ├── animations.js       # GSAP ScrollTrigger, counters, Three.js hero
│   ├── performance.js      # Image fallbacks, misc reliability
│   └── main.js             # Orchestrator — loads JSON, boots modules
│
├── data/                   # ★ ALL content lives here — edit to update the site
│   ├── profile.json        # Name, bio, professional roles
│   ├── projects.json       # Digital projects (featured + archive)
│   ├── skills.json         # Frontend skills grid
│   ├── experience.json     # Experience entries
│   ├── education.json      # Education entries (empty array = hidden)
│   ├── services.json       # Digital + real-estate services
│   ├── properties.json     # DHA Lahore property listings
│   ├── testimonials.json   # Testimonials (empty = hidden, never faked)
│   └── social-links.json   # Social profiles ("" = hidden)
│
├── assets/
│   ├── images/
│   │   ├── profile/        # portrait.svg  ← replace with your real photo
│   │   ├── hero/           # hero-specific imagery (optional)
│   │   ├── about/          # about imagery (optional)
│   │   ├── projects/       # project-1.svg … project screenshots go here
│   │   ├── real-estate/    # dha-banner.svg — DHA banner imagery
│   │   ├── properties/     # property-1.svg … property photos go here
│   │   ├── backgrounds/    # fallback-card.svg — shared image fallback
│   │   ├── logos/          # logo.svg
│   │   └── icons/          # favicon.svg
│   ├── videos/{hero,projects,real-estate}/   # optional video previews
│   ├── models/portrait/    # optional GLB/GLTF for future 3D portrait
│   ├── fonts/              # optional self-hosted fonts
│   └── documents/          # CV / brochures (linked manually if desired)
│
├── components/             # Reference partials (inlined in index.html —
│   ├── header.html         #   GitHub Pages cannot process HTML imports,
│   ├── footer.html         #   so these document the markup; the card files
│   ├── project-card.html   #   document the JS-generated templates)
│   ├── property-card.html
│   └── contact-section.html
│

```

## Managing Content (no coding required)

| I want to…                        | I edit…                                                          |
| --------------------------------- | ---------------------------------------------------------------- |
| Change email / WhatsApp / socials | `js/config.js`                                                   |
| Add a project                     | `data/projects.json` (+ screenshot in `assets/images/projects/`) |
| Add a property                    | `data/properties.json` (+ photos in `assets/images/properties/`) |
| Change my bio / roles             | `data/profile.json`                                              |
| Change skills                     | `data/skills.json`                                               |
| Change services                   | `data/services.json`                                             |
| Add education / experience        | `data/education.json`, `data/experience.json`                    |

## Replacing the Profile Picture

1. Save your photo as `portrait.jpg` (or `.png`) in `assets/images/profile/`.
2. Open `index.html`, find `id="portrait-img"` and change `src` to your file:
   `assets/images/profile/portrait.jpg`
3. Do the same for the intro portrait image inside `<!-- CINEMATIC INTRO -->`.
4. Optional: for a multi-angle effect, add `data-angle-left` / `data-angle-right`
   attributes pointing at genuine left/right angle photos — the tilt will swap
   images near the extremes (see `js/portrait.js`).

## License

Personal portfolio of Muhammad. You may reuse the code structure for your own portfolio with attribution.

## Image credits (section backgrounds)

Section background photos are from [Unsplash](https://unsplash.com), used under the free [Unsplash License](https://unsplash.com/license) (free for commercial use; credited here as good practice). Files are in `assets/images/backgrounds/`:

| File               | Section                  | Unsplash photo ID          |
| ------------------ | ------------------------ | -------------------------- |
| bg-hero.jpg        | Hero                     | 1635776062043-223faf322554 |
| bg-about.jpg       | About                    | 1597673030062-0a0f1a801a31 |
| bg-development.jpg | Frontend Development     | 1516259762381-22954d7d3ad2 |
| bg-projects.jpg    | Digital Projects         | 1515879218367-8466d910aaa4 |
| bg-real-estate.jpg | Real Estate & DHA Lahore | 1685514823717-7e1ff6ee0563 |
| bg-services.jpg    | Services                 | 1549923746-c502d488b3ea    |
| bg-experience.jpg  | Experience & Education   | 1600434890250-44df6e4c0d05 |
| bg-contact.jpg     | Contact                  | 1758518729240-7162d07427b8 |

To change a background, save a new image with the same file name in `assets/images/backgrounds/`. The SVG placeholders in `projects/`, `properties/`, `real-estate/`, `profile/` and `icons/` were redrawn in a consistent professional style; replace them with your own photos using the same file names or the paths in the JSON files.
