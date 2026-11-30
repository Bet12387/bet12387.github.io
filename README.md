# Durendal Labs — website

Static, dependency-free homepage for Durendal Labs, the new cybersecurity company. Plain HTML, CSS and JavaScript: no build step.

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

- [ ] **Name.** "Durendal Labs" is the chosen name. Before filing the trademark, have a trademark lawyer check prior rights in Italy: an Italian security company already operates as "Durendal" (durendal.it).
- [ ] **Contact.** The closing link (`data-contact` in `index.html`) points to `#contact`. Set the real contact address or booking link.
- [ ] **Case studies.** The work section shows only public research and environment profiles. Client cases can be added only with the client's written consent, anonymised, without prices, contract values or architecture details.
- [ ] **Imagery.** Photos are hot-linked from Unsplash (Unsplash License, free for commercial use). Replace them with self-hosted or commissioned photography before launch; see the list below.
- [ ] **Hero scan panel.** The "External exposure scan" in the hero is labelled Illustrative: it animates the list of checks, never results or numbers. Keep it that way.
- [ ] **Facts.** The 48-hour External Perimeter Test and CVE-2025-49618 are the only specific claims on the page. No prices are shown on the site. Keep any new figure verifiable.

## Image credits (Unsplash)

| Section | Photo ID |
|---|---|
| Hero, rack cabling | `photo-1683322499436-f4383dd59f5a` |
| Approach, network switch | `photo-1680691257251-5fead813b73e` |
| Band, fibre optics | `photo-1604869515882-4d10fa4b0492` |
| Watch tile, server rack | `photo-1762163516269-3c143e04175c` |
| Work, research: cloud router | `photo-1691435828932-911a7801adfb` |
| Work, lab: blade servers | `photo-1792164559462-425260f43099` |
| Work, manufacturing: patch panel | `photo-1544197150-b99a580bb7a8` |
| Work, software vendors: switch ports | `photo-1682559736721-c2e77ff4c650` |
| Contact, Earth at night from orbit | `photo-1451187580459-43490279c0fa` |

All images are shown in greyscale through CSS filters; the originals are untouched.
