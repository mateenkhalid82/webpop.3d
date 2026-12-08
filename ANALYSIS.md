# Webpop Design — Site Analysis & 3D Rebuild Plan

Source: https://www.webpopdesign.com/ (analysed 2026-12-08)

## 1. What they are
London (Primrose Hill) agency, since 2008. Bespoke WordPress / WooCommerce sites, ecommerce, custom platforms.
300+ projects, 20+ sectors, fixed-price quotes, 5-star Google reviews (20).
Positioning: "Custom Websites for Ambitious Brands".

## 2. Current design system
| Token | Value |
|---|---|
| Brand accent | `#F20056` (hot pink/magenta), hover `#EB0052` |
| Heading / dark text | `#222A3A` (navy-ink) |
| Body text | `#687184` (slate grey) |
| Alt section bg | `#F7F8F9` |
| Borders | `#E6E8EC`, `#D0D0D0` |
| Font | Plus Jakarta Sans (all), H1 40px / 800 |
| Signature detail | Headings end with a pink full stop — "Featured Website Projects**.**" — echoes the "WEBPOP." logo |
| Buttons | Pill-shaped, pink fill + white circle arrow icon; ghost white pill on hero |

Overall: clean, corporate, light, safe. Competent but template-feeling — no motion, no depth. Page is ~15,000px tall (very long, text heavy).

## 3. Section inventory (in order)
| # | Section | Content | Current look |
|---|---|---|---|
| 0 | Nav | Logo, Our Work, Design▾, Development▾, Agency▾, Contact, "Work With Us" pill | White sticky bar |
| 1 | Hero | Eyebrow "CUSTOM WEBSITES FOR AMBITIOUS BRANDS", H1 "Bespoke Web Design Agency London", paragraph, View Work + Get a Proposal, ★★★★★ Google | Dark photo (Regent's canal) overlay, 548px |
| 2 | Intro | "Bespoke Web Design for Ambitious and Fast-Growing Businesses." 3 paragraphs + Read More | Floating browser-window mockups |
| 3 | Services | 8 services: Web Design London, Redesign, CMS Websites, Ecommerce, Online Store (Woo), Web Dev, Frontend, Custom Functionality | Icon + text list, 2417px (long) |
| 4 | Featured Projects | Bloomridge, All Response Media, Motorflog, DEXScanner, Everymind at Work, Cygnus Instruments | Alternating screenshot + text, 1977px |
| 5 | Process | 6 steps: Discovery → Wireframes → Build → QA → SEO → Launch | Stacked white cards with pink icon, 2051px |
| 6 | Stats | Years Experience / Websites Launched / Avg Rating / Retention % | Count-up numbers (show 0 until scrolled) |
| 7 | Testimonials | Tim Marshall, Rob Fever, Doug Atkinson, Rachael Hughes, Thubten Damcho | Carousel/cards with photos |
| 8 | Why Choose Us | 2 paragraphs + Start a Proposal | Text + 2 images |
| 9 | FAQ | 10 questions, accordion | 1627px |
| 10 | CTA | "Start Your Next Website Project With Webpop Design", phone 020 7998 3935 | Banner |
| 11 | Blog | 3 articles | Cards |
| 12 | Footer | About blurb, Design links, Development links, contact, address | Dark |

## 4. Weak spots we can beat (the pitch)
1. Hero is a stock-feeling photo — no "wow" in the first 3 seconds.
2. Sections are very long and text-heavy (services 2400px, process 2000px) — scroll fatigue.
3. No motion or interaction anywhere; feels template, which contradicts "bespoke".
4. Stats render as 0 until JS fires — looks broken at a glance.
5. Projects are flat screenshots — the strongest proof is the least exciting part.

## 5. 3D rebuild — section by section
Keep their brand (pink `#F20056`, navy `#222A3A`, Plus Jakarta Sans, the pink full stop) so it reads as *their* site, upgraded.

| # | Section | 3D / motion idea |
|---|---|---|
| P | **Preloader** | Pink "." dot grows from centre, counter 0→100, "WEBPOP." letters drop in, dot expands into a circle wipe revealing the hero |
| 1 | Hero | Three.js glossy pink liquid blob / glass sphere (the "." from logo in 3D) reacting to mouse, split-text headline reveal |
| 2 | Intro | Floating 3D browser windows (planes with project screenshots) drifting in depth, parallax on scroll |
| 3 | Services | Pinned horizontal scroll; 8 cards tilt in 3D, magnetic hover |
| 4 | Projects | Curved WebGL gallery / helix of screenshots with distortion on hover |
| 5 | Process | Pinned scroll: camera travels along a path past 6 numbered stops; dot moves along a line |
| 6 | Stats | Large count-up numbers triggered on view (fix the "0" bug) |
| 7 | Testimonials | Infinite marquee of quote cards, drag to scroll |
| 8 | Why us | Big text reveal line-by-line, small rotating 3D badge "Since 2008" |
| 9 | FAQ | Smooth accordion, pink plus → cross morph |
| 10 | CTA | Full-width pink section, giant magnetic "Let's talk." button, blob returns |
| 11 | Blog | Cards with image hover zoom |
| 12 | Footer | Giant "WEBPOP." wordmark, contact details |

## 6. Stack
Plain Vite + vanilla JS (no framework needed for a one-page pitch):
- `three` — hero blob, gallery
- `gsap` + `ScrollTrigger` — reveals, pinning, preloader timeline
- `lenis` — smooth scroll

## 7. Build order
1. Project scaffold + design tokens + nav
2. Preloader
3. Hero (3D blob)
4. Intro → Services → Projects → Process → Stats → Testimonials → Why → FAQ → CTA → Blog → Footer
5. Mobile pass + performance (reduce 3D on mobile, `prefers-reduced-motion`)
