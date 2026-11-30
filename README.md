# The Uninteresting Company — website

Static, dependency-free homepage for the new cybersecurity company (working name). Plain HTML, CSS and JavaScript: no build step.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server, for example:

```sh
npx serve .
```

## Deploy

Works as-is on GitHub Pages (Settings → Pages → deploy from `main`, root), Netlify, Cloudflare Pages or any static host.

## Structure

| Path | What it is |
|---|---|
| `index.html` | The homepage: hero, approach, capabilities, method, work & research, contact |
| `assets/css/style.css` | All styles. Colours and fonts are tokens at the top (`:root`) |
| `assets/js/main.js` | Scroll reveals, navigation state, band parallax, active method step |
| `assets/img/mark.svg` | Favicon / mark |

## Design system

- **Palette:** `#090A0A` background, `#141515` / `#1C1D1D` surfaces, `#F2F2EF` text, `#929592` secondary text, `#EDEDE8` light sections, `#D6E34A` accent (signals only).
- **Type:** Geist for text, Geist Mono for labels, metadata and section numbers (Google Fonts).
- **Motion:** reveals on scroll, slow hero drift, one parallax band. Everything is disabled under `prefers-reduced-motion`.

## Before going live

- [ ] **Name.** "The Uninteresting Company" is a working name, used in the wordmark, title, footer and alt text. Replace it everywhere once the final name passes the trademark check.
- [ ] **Contact.** The closing link (`data-contact` in `index.html`) points to `#contact`. Set the real contact address or booking link.
- [ ] **Case studies.** The work section shows only public research and environment profiles. Client cases can be added only with the client's written consent, anonymised, without prices, contract values or architecture details.
- [ ] **Imagery.** Photos are hot-linked from Unsplash (Unsplash License, free for commercial use). Replace them with self-hosted or commissioned photography before launch; see the list below.
- [ ] **Hero scan panel.** The "External exposure scan" in the hero is labelled Illustrative: it animates the list of checks, never results or numbers. Keep it that way.
- [ ] **Facts.** The External Perimeter Test (48 h, €490 credited against the assessment) and CVE-2025-49618 are the only specific claims on the page. Keep any new figure verifiable.

## Image credits (Unsplash)

| Section | Photo ID |
|---|---|
| Hero | `photo-1580106815433-a5b1d1d53d85` |
| Approach | `photo-1591394197887-b27e1ba3b2f9` |
| Band | `photo-1488229297570-58520851e868` |
| Watch tile | `photo-1558494949-ef010cbdcc31` |
| Work · Research | `photo-1782094673136-5198a372980c` |
| Work · Lab | `photo-1538474705339-e87de81450e8` |
| Work · Manufacturing | `photo-1715026323215-a2dbb71272f6` |
| Work · Software vendors | `photo-1584169417032-d34e8d805e8b` |
| Contact | `photo-1700607101651-12f8d729a5b9` |

All images are shown in greyscale through CSS filters; the originals are untouched.
