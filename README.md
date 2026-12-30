# Nirnoy — Architecture & Interior Studio (Demo)

A premium, fully responsive demo site for an architecture & interior studio.
Built as a single self-contained static page — no build step, no framework.

## Motion reference system

Motion language studied and adapted from **21ar/open-ui** (AI.md workflow):

| Reference | What we borrowed |
| --- | --- |
| **Sage Space by Bandit®** — OpenUI ref `4880563207` ([browse](https://github.com/21ar/open-ui/blob/main/browse/motion-5.md), [guide](https://github.com/21ar/open-ui/blob/main/guides/references/4880563207/DESIGN.md)) | Editorial panel rhythm: masked line-rise headlines, snappy panel slides + crossfades, wordmark type-on with tracking-settle, calm serif/sans alternation. |
| **Ample by Fiasco** — OpenUI ref `4865287028` ([browse](https://github.com/21ar/open-ui/blob/main/browse/motion-6.md), [guide](https://github.com/21ar/open-ui/blob/main/guides/references/4865287028/DESIGN.md)) | Cinemagraph logic: every background surface is ~90% still with **one living element** (a light band drifting, a scan line sweeping, dust breathing). Videos loop seamlessly and pause off-screen. |

## Stack

- **GSAP 3 + ScrollTrigger** — entrances, parallax drift, counters, marquee
- **Lenis** — inertial smooth scrolling wired into GSAP's ticker
- 5 ambient H.264 background videos (generated, ~4.4 MB total) + poster fallbacks
- Local `vendor/` fallbacks if CDNs are blocked

## Performance choices

- Videos: `preload="none"` outside the hero, IntersectionObserver play/pause, muted, looped, 1280×720
- Images: lazy-loaded, ≤ 1200px, ~100–150 KB each
- Reduced-motion: all animation disabled, static posters shown
- No horizontal overflow from 360px → 4K (tested at 390 / 768 / 1440)

## Structure

```
index.html          — everything (inline CSS + JS)
assets/img/*.jpg    — portfolio imagery (8)
assets/vid/*.mp4    — ambient loops (5) + posters
vendor/*.js         — GSAP, ScrollTrigger, Lenis fallbacks
```

Demo content only — the contact form does not send anything.
