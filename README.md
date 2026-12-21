# local-bistro-onepage

[Korean](README.ko.md)

A responsive one-page business website template for small shops and
restaurants. Plain HTML, CSS and vanilla JavaScript — no framework, no CDN,
no external fonts. Open `index.html` and it works.

> Demo content: the name (온기 키친), address, menu, contact details and
> photos are fictional.

| Light mode (hero) | Dark mode (menu) |
| --- | --- |
| ![Light mode demo](docs/preview-light.jpg) | ![Dark mode demo](docs/preview-dark.jpg) |

Live demo: <https://eunbino.github.io/local-bistro-onepage/>

## What is on the page

| Area | Content |
| --- | --- |
| Hero | Headline, CTA and key facts over a photo (open status, hours, closed day, booking rule) |
| Live open status | Open / break / closed / weekly day off from the visitor's clock, refreshed every minute |
| Menu tabs | Signature, brunch, dessert, drinks; keyboard support (←/→/Home/End) |
| Space gallery | Photos with captions |
| Directions | Copy-address button, weekly hours table, inline SVG map without a map API |
| Enquiry form | Validates required fields, phone format, past dates and the Monday closure, then builds a copyable summary |
| Theme | Follows OS light/dark preference; manual toggle stored in `localStorage` |
| Responsive | 360px phones to wide desktops, `clamp()` fluid type, mobile drawer |
| Accessibility | Semantic markup, skip link, `aria-*` state, focus rings, `prefers-reduced-motion` |
| SEO/sharing | Meta description, Open Graph, `Restaurant` JSON-LD, SVG favicon |
| Performance | Zero external requests, lazy-loaded compressed images (~830 KB total) |

## Stack

- HTML5 (semantic markup, JSON-LD)
- CSS3 (custom-property themes, Grid/Flex, `clamp()`, `color-mix()`)
- Vanilla JavaScript (ES2019, IIFE modules, IntersectionObserver, Clipboard API)
- No build step, no `npm install`.

## Run

```bash
# 1) open the file
open index.html            # macOS (Windows: start index.html)

# 2) or serve locally
python3 -m http.server 8000
# → http://localhost:8000
```

## Files

```
local-bistro-onepage/
├── index.html              # the whole page (hero, story, menu, space, visit, reserve)
├── assets/
│   ├── css/style.css       # design tokens + components + responsive rules
│   ├── js/main.js          # theme, menu, open status, form validation, map
│   └── img/                # demo photos
├── docs/                   # README screenshots
└── LICENSE
```

## Changing the shop details

| What | Where |
| --- | --- |
| Name, slogan, intro | `.brand`, `.hero`, `#story` in `index.html` |
| Menu and prices | `.dish` cards inside `#menu` (`menu-panel` per tab) |
| Hours shown on the page | `.hours` table in `#visit` |
| Open/closed logic | `HOURS` object at the top of `assets/js/main.js` (minutes; Monday closed) |
| Address and contact | `#visit` section, `mailto:` link, JSON-LD, footer |
| Colours | `:root` / `[data-theme="dark"]` variables in `assets/css/style.css` (`--accent`) |
| Photos | Replace files in `assets/img/` (suggested: 1600px wide, JPEG ≤ 85%) |

The enquiry form validates client-side and copies a summary to the clipboard
— no backend. To send for real, swap the `submit` handler in `main.js` for
Formspree, Google Apps Script or your own API.

## GitHub Pages

```bash
gh repo create local-bistro-onepage --public --source=. --push
# Settings → Pages → Source: Deploy from a branch → main / (root)
```

## Checked

- Chrome render: hero, menu tabs (mouse and keyboard), gallery, directions, form
- Form: empty submit shows five field errors; valid input produces the summary
- Light/dark toggle and theme persistence after reload (`localStorage`)
- Live open-status widget
- HTML5 parser and JS syntax checks pass; no missing image/CSS/JS paths
- Zero external network requests (fonts, icons, images all local)
- Mobile layout at 360, 390, 768 and 1024px breakpoints (three CSS media queries)

MIT License · [Issues](https://github.com/eunbino/local-bistro-onepage/issues) · Contact: bidscope.kr@gmail.com
