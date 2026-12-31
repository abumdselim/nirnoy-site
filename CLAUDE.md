# CLAUDE.md — Nirnoy digital platform

Living decision log for the Nirnoy platform. Every agent working on this repo reads this file first and treats it as the source of truth. Update it when a decision changes; never contradict it silently.

**Status:** Phase 2 (design system + /styleguide) BUILT on branch `v2` — awaiting review. Phase 1 decisions locked below. `main` still serves the v1 demo at nirnoy.mishu.dev; v2 deploys only as preview (`nirnoy-v2` Pages project) until approved.

---

## 1. Project context

- **What Nirnoy is (DECIDED):** integrated design–build studio — architecture + engineering + construction under one brand. The story leads with design authority and engineering intelligence together; the estimator/tools support the core story rather than replacing it.
- **Primary conversion goal (DECIDED):** consultation request. "Book a consultation" is the single primary CTA on every page; the planner and estimator feed into it, not beside it.
- **Languages (DECIDED):** English only for v2. i18n scaffolding (locale-aware routing, content collections without locale fields) kept cheap to add later, but no Bangla fonts/routing now.
- **Vision:** one platform combining (1) corporate luxury — authority & trust, (2) engineering intelligence — visible technical expertise, (3) interactive tools — planner, estimator, AI assistant, booking, (later) portal & commerce.
- **Live demo:** https://nirnoy.mishu.dev — single static HTML page, Cloudflare Pages project `nirnoy` (subdomain `nirnoy-15h.pages.dev`, custom domain CNAME in zone `mishu.dev`; Pages domain status shows `pending` but serves 200 OK, cert propagation cosmetic).
- **Repo:** `abumdselim/nirnoy-site` on GitHub; local at `/home/z/projects/Nirnoy.co/nirnoy-site`. One commit on `main` (the demo).
- **Sandbox locations:** site `/home/z/projects/Nirnoy.co/nirnoy-site/`, media-generation scripts `/home/z/projects/Nirnoy.co/scripts/` (video pipeline), deliverables `/home/z/projects/Nirnoy.co/download/`.

## 2. Ground rules (non-negotiable)

1. **No invented facts.** Never invent projects, clients, statistics, certifications, awards or testimonials. Where real content does not exist, render `[PLACEHOLDER: description]`. The current demo's invented content (projects, counts 120/14/26/9/98, client quotes) is demo-only and must not be carried into v2 — it gets replaced by marked placeholders or removed.
2. **No secrets in the repo.** API keys live only in Cloudflare Pages env vars / wrangler secrets, server-side. (Fixed during audit: GitHub PAT was embedded in `.git/config` remote URL — removed; pushes now require per-command auth. Nothing secret was ever tracked in files.)
3. **Phase gates.** Work only the phase the user gives. Stop at every gate. Build design system before any page. No page before chrome review. Content lives in structured data, never hard-coded in components.
4. **Quality bar:** consistent design language; purposeful motion (never decoration for its own sake); excellent on mid-range Android; WCAG 2.2 AA; SEO-ready; typed, component-based, maintainable; tests for money/math logic.
5. **Estimator language:** always "preliminary estimate", never "quotation". AI assistant never gives structural-safety or code-compliance verdicts, answers only from approved company content, always offers human handoff.

## 3. Audit of current repository (2026-12-31)

**What exists**
- `index.html` (52 KB) — entire single-page demo: inline CSS + JS, 6 sections + header/footer/marquee, contact form (demo only, sends nothing).
- `assets/img/` — 8 AI-generated placeholder JPGs (84–208 KB each, ≤1200px).
- `assets/vid/` — 5 generated ambient loops (168 KB–2.0 MB, 12 s, 1280×720) + poster JPGs; IntersectionObserver play/pause; regeneration pipeline in `scripts/make_videos.sh`.
- `vendor/` — gsap 3.12.5, ScrollTrigger, Lenis 1.1.13 (local CDN fallbacks).
- `README.md` — documents motion reference system (OpenUI refs, below).
- Motion: Lenis smooth scroll + GSAP; masked line-rise headlines; preloader type-on with tracking-settle; parallax drift; custom cursor (touch-disabled); reduced-motion respected.
- Verified live (200 OK, TTFB ~88 ms), responsive 390/768/1440 px without horizontal overflow; zero console errors in headless testing.

**Strengths to carry into v2:** the motion language and its documented derivation; tiny media budget; poster-fallback pattern; IO-gated video; reduced-motion path; custom-domain deploy pipeline.

**Gaps (what v2 must add)**
- Architecture: single 52 KB HTML file; no framework, components, routing, typing, build or tests; content hard-coded in markup; no CMS layer; no server side; form is fake; no auth.
- Accessibility: no skip link; no Escape/close + focus trap on mobile menu; no `aria-live` error messaging (only `role="status"` on success); hover-only reveals without keyboard equivalents; contrast of muted tokens to be verified against AA; `tabindex` management absent.
- SEO: no canonical, no OG/Twitter cards, no JSON-LD, no robots.txt / sitemap.xml / web manifest.
- Ops: no error pages (404 is host default), no page transitions, no per-page metadata, no analytics.
- Content: everything is invented demo content (violates Rule 1 if carried forward).

## 4. Architecture (DECIDED)

**Stack:** Astro 5 + TypeScript (static-first pages) · React islands (TypeScript) for interactive tools · Tailwind v4 with design tokens as CSS custom properties · GSAP + Lenis retained for motion · Cloudflare Pages + Pages Functions (API) · Cloudflare D1 (SQLite) for leads/consultations/rates/auth · Cloudflare R2 for media · Zod validation on client AND server · Vitest for unit/property tests.

**Why:** the deployment infra is already Cloudflare (Pages, R2, zone `mishu.dev`); static-first Astro ships zero JS on content pages → meets the mid-range-Android budget, while islands give the tools full interactivity; Astro content collections are a typed, git-based CMS layer (content as Markdown/JSON + Zod schema) matching the "no hard-coded content" rule; D1/R2 keep every API key server-side in Pages env vars.

**Alternatives considered:** Next.js (heavier client JS on low-end devices, friction on Cloudflare); keep pure static HTML (cannot express planner/estimator/dashboard/auth).

**Performance budget (mid-range Android, Moto G-class, 4G):** LCP < 2.5 s · CLS < 0.1 · INP < 200 ms · initial JS < 150 KB gz · CSS ≤ 30 KB gz/page · hero headline + CTA server-rendered, zero-JS critical path · every 3D/video element has a static poster fallback · ambient video ≤ 5 MB/page, IO-gated, muted, pausable · fonts self-hosted WOFF2, subset, `font-display: swap`.

**Repo strategy `[PROPOSED]`:** evolve `nirnoy-site` on a `v2` branch; `main` keeps serving the live demo until the v2 homepage is approved, then v2 becomes production branch. Alternative (new repo `nirnoy-platform`) listed as open question.

## 5. Sitemap `[PROPOSED]`

```
/                       Home (cinematic — the one story)
/about                  Studio, people, verified credentials (else placeholders)
/services               Index
/services/[slug]        Service detail (scope, deliverables, method, FAQ)
/projects               Index (filters by type/service)
/projects/[slug]        Case study: brief → constraints → engineering approach
                        → drawings → result (metrics only if verified)
/process                Site survey → handover phases
/insights               Articles index
/insights/[slug]        Article
/careers                Open roles (real listings only, else placeholder notice)
/contact                Contact + consultation request entry
/legal/privacy          Privacy policy
/legal/terms            Terms (estimator disclaimer lives here + on every output)
/plan                   Project planner (multi-step, produces summary)
/estimate               Cost estimator (preliminary estimate, admin-editable rates)
/assistant              AI assistant (approved-content-only, human handoff)
/book                   Consultation booking
/admin                  Lead dashboard + rate editor (auth-gated, RBAC)
/portal                 Client portal — PROPOSAL ONLY, do not build
/styleguide             Design system reference (noindex)
404                     Custom error page (+ global error state)
```

Header: transparent over hero → solid on scroll; desktop mega menu over Services (columns by discipline + featured case study); utility: consultation CTA. Mobile nav: full-screen, thumb-zone, focus-trapped, closes on Escape and route change. Footer: sitemap, contact, consultation CTA, legal.

## 6. Data model `[PROPOSED]`

**Content collections** (typed, Zod-validated, git-based; each entry carries `status: verified | placeholder` so templates can render the marker):

| Collection | Key fields |
| --- | --- |
| `site_config` | company facts, address, contacts, socials, credentials (verified only), nav, footer |
| `services` | slug, title, summary, scope[], deliverables[], method, faq[], relatedProjects[], heroMedia, seo |
| `projects` | slug, client (`"Undisclosed"` allowed), type, location, year, status, brief, constraints[], engineeringApproach, drawings[], gallery[], result, metrics[], services[] |
| `process_phases` | order, title, description, activities[], deliverables[] |
| `insights` | slug, title, date, author, tags[], body, cover |
| `jobs` | slug, title, team, location, employmentType, responsibilities[], requirements[], openUntil |
| `team` | name, role, credentials (real people or placeholder rows) |
| `testimonials` | only verified ones; otherwise collection stays empty and the section renders a placeholder |
| `rates` | buildingType, baseRate, regionMultiplier[], floorFactor[], contingencyPct, currency, effectiveFrom (versioned, admin-editable, audit-trailed) |
| `legal` | slug, body, lastReviewed |

**D1 tables (server side):** `leads` (id, name, email, phone, source, plannerSummaryJson, status: new→qualified→booked→won/lost, timestamps) · `consultations` (id, leadId, slot, channel, notes, status) · `estimator_runs` (inputs + output snapshot, rateVersion — auditability) · `ai_conversations` (id, leadId?, messages, handoffFlag, handoffReason) · `admin_users` + `admin_roles` (owner/admin/editor/viewer) · `sessions` · `rate_overrides` (who/when/what). All writes: server-side Zod validation, per-IP rate limiting, honeypot + spam checks, privacy notice at capture, RBAC on admin routes.

**Estimator logic** lives in a pure TS module `src/lib/estimator.ts` (no I/O) so Vitest can pin: boundary inputs, multipliers, rounding, region factors, "preliminary estimate" labelling on every output.

## 7. Folder structure `[PROPOSED]`

```
nirnoy-site/
├── CLAUDE.md
├── astro.config.ts · tailwind.config · tsconfig · package.json
├── public/            (favicon set, robots.txt, manifest, og-defaults)
├── scripts/           (asset pipeline: video/imagery generation, size reports)
├── src/
│   ├── styles/tokens.css        # color, type, space, grid, radius, shadow, z-index,
│   │                            #   motion duration + easing — single source
│   ├── content/                 # collections (§6) + zod schemas
│   ├── layouts/                 # BaseLayout (metadata, skip link), PageShell
│   ├── components/
│   │   ├── ui/                  # button, input, select, section-header, tabs,
│   │   │                        #   accordion, modal, breadcrumbs, stats,
│   │   │                        #   media-frame, project-card  (+ hover/focus/
│   │   │                        #   active/disabled/loading/empty states each)
│   │   ├── layout/              # header, mega-menu, mobile-nav, footer, transitions
│   │   ├── sections/            # composed page sections
│   │   └── motion/              # reveal, parallax, cinemagraph wrappers
│   ├── islands/                 # planner, estimator, assistant, booking (React+TS)
│   ├── lib/                     # estimator.ts, validators, motion presets, a11y utils
│   ├── pages/                   # sitemap §5
│   └── middleware/              # locale negotiation, admin RBAC guard
├── functions/api/                # Cloudflare Pages Functions (leads, estimate,
│                                #   assistant, booking, admin auth, rate limits)
└── tests/                       # Vitest: estimator, validators, route smoke
```

## 8. Motion & design language (carried from the demo)

Derived from 21ar/open-ui references — keep this derivation in v2 (full study in README.md):

- **Sage Space by Bandit®** — OpenUI ref `4880563207`: editorial rhythm — masked line-rise headlines, wordmark type-on with tracking-settle, serif/sans alternation, calm pacing.
- **Ample by Fiasco** — OpenUI ref `4865287028`: cinemagraph logic — every surface ~90% still with **one living element** (light drifting, scan sweeping), pausable and poster-backed.

**Purposeful-motion rule:** an animation must express a state change or spatial continuity. Ambient cinemagraph loops are the only "idle" motion allowed; they pause off-screen, ship a poster, and disable under `prefers-reduced-motion`.

**Art direction:** architectural, editorial, precise. Generous whitespace, strong type hierarchy, fine technical line work. No generic SaaS gradients, no card grids without editorial intent. Palette direction from the demo (ink / linen / clay / brass) to be re-derived as tokens in Phase 2 — with AA-verified pairs.

**Fonts (DECIDED scope):** Latin only for v2 — Fraunces (display) + Archivo (UI), self-hosted WOFF2 subsets. Bangla is out of scope for this phase; if it is added later, pair Noto Serif Bengali (display) + Noto Sans Bengali (UI) and test line-height ≥ 1.8 in /styleguide.

## 9. Phase plan & gates

| Phase | Scope | Gate |
| --- | --- | --- |
| **1 (this)** | Audit, architecture, sitemap, data model, folder structure, CLAUDE.md, assets/questions list | user approval of this document |
| **2** | Design system: tokens (color/type/space/grid/radius/shadow/z-index/duration/easing) + all components with full state matrix + `/styleguide` route | review |
| **3** | Site chrome: header (transparent→solid, mega menu), mobile nav (fullscreen, trapped, Escape/route-close), footer, layout primitives, page transitions, 404/error states, skip link, per-page metadata | review |
| **4** | Homepage, cinematic single story: hero → what Nirnoy does → building anatomy (scroll-driven structural layers) → featured projects → process → why trust us (verified-only) → planner teaser → consultation CTA. Headline + CTA render before any 3D/video; poster fallbacks everywhere. **Section plan shown before implementation.** | review |
| **5** | Internal pages by group (About · Services+detail · Projects+case study · Process · Insights · Careers · Contact · Legal) — same language, different storytelling; content from collections only. Stop after each group. | per-group review |
| **6** | Tools, one at a time: planner → estimator (admin-editable rates, "preliminary estimate" labelling, tests) → AI assistant (approved corpus, handoff, no safety verdicts) → consultation booking + lead dashboard → portal/commerce **proposal only** | per-feature review |

## 10. Missing assets (with target sizes)

| Asset | Spec / size | Status |
| --- | --- | --- |
| Logo: wordmark + monogram | SVG source (dark + light) | missing — current mark is a placeholder inline SVG |
| Favicon set + web manifest | 32/180/512 px PNG + ICO, maskable | missing (data-URI placeholder only) |
| OG / social cards | 1200×630 PNG ≤ 150 KB, default + per-template | missing |
| Hero architectural visual | 2560×1440 AVIF/WebP ≤ 300 KB + 1280×720 poster | missing (AI-generated demo video in use) |
| Project photography | 3:2 and 4:5 crops, 1600 px long edge, ≤ 180 KB each | missing (8 AI placeholders in use) |
| Case-study drawings | SVG/PDF plans + 2000 px exports | missing |
| Team portraits | 1:1, 800×800, ≤ 120 KB | missing |
| Rates data for estimator | per-building-type base rates, region multipliers | missing (admin-owned) |
| Legal copy (privacy/terms) | counsel-reviewed text | missing |
| Self-hosted fonts | WOFF2 subsets: Fraunces, Archivo (+ Noto Serif/Sans Bengali if Bangla) | missing (Google Fonts CDN in use) |
| Analytics | Cloudflare Web Analytics token | missing |
| Icon set | 24 px, 1.5 px stroke, consistent | missing (ad-hoc inline SVGs) |
| Real copy deck | all page content | missing — everything currently demo copy |

All media regeneration scripts live in `scripts/` — nothing is hand-tuned; every placeholder is reproducible and documented.

## 11. Open questions (resolved → remaining)

**Resolved (2026-12-31, user-approved):**
- ~~Positioning~~ → **integrated design–build** (§1)
- ~~Stack~~ → **Astro + React islands + Cloudflare (Pages Functions, D1, R2)** (§4)
- ~~Languages~~ → **English only** for v2 (§8)
- ~~Primary conversion goal~~ → **consultation request** (§1)

**Still open (non-blocking for Phase 2, blocking for later phases):**
1. **Location & target market:** Dhaka, Bangladesh confirmed? Target clients (developers / homeowners / corporates)? → currency, units, locale formats, estimator region multipliers.
2. **Services list** (needed before mega menu + service detail templates in Phase 3/5 — placeholder tabs are acceptable until then).
3. **Repo strategy:** evolve `nirnoy-site` on a `v2` branch (recommended) vs new repo.
4. **CMS:** git-based content collections (recommended) vs headless CMS — who edits content?
5. **Admin auth** for lead dashboard + rate editing: Cloudflare Access (recommended, zero custom auth) vs custom accounts?
6. **AI assistant:** which provider (server-side key only), what is the approved content corpus, and the human handoff channel (email / WhatsApp / form)?
7. **Currency & rate units** for the estimator (BDT per sqft by building type?).
8. **Brand assets:** do real logo files / brand guidelines exist, or do we design them in Phase 2?
9. **Commerce scope** for the portal phase (payment gateway preference — Stripe vs local rails) — proposal only, no build.

---

*Phase 1 ends here. Awaiting explicit approval of this document to begin Phase 2 (design system + /styleguide). No design system, no pages, no code until then.*

---

## 12. Phase 2 build log (2026-12-31, branch `v2`)

**Built:** Astro 5 + TS + Tailwind v4 scaffold at repo root; `src/styles/tokens.css` single-source tokens (color, typography, spacing, radius, shadow, z-index, motion duration/easing); BaseLayout (skip link, fonts, noindex support); components in `src/components/ui/`: Button, Input (+textarea/select), SectionHeader, ProjectCard, StatBlock, Tabs, Accordion, Modal, MediaFrame, Breadcrumbs — each with documented hover/focus/active/disabled/loading/empty states; `/styleguide` route (noindex) renders the full system with placeholder policy enforced.

**Verified:** `astro build` clean (2 pages); headless browser — zero console errors, no horizontal overflow at 1440px; tabs (roving tabindex, arrows), accordion (aria-expanded), modal (`<dialog>` opens, Escape closes) all pass interaction tests; vision QA top 9/10, components 8/10 (contrast notes fixed: ghost button, swatch notes, stat skeleton). Astro dynamic named slots were worked around via `Astro.slots.render()` precompute (Tabs, Accordion).

**Repo layout change:** v1 demo archived to `legacy-demo/` on `v2`; its media copied to `public/assets/`. `main` branch untouched — production deployment is the v1 root.

**Preview deployment:** separate Pages project `nirnoy-v2` (does NOT touch production project `nirnoy`). Production swap happens only at Phase 4 approval.

**Pending from review:** self-hosted WOFF2 (fonts via Google CDN this phase), real logo file, robots/sitemap (Phase 3 with per-page metadata).

---

## 13. Phase 2 QA pass (2026-12-31, branch `v2` — user-ordered hardening)

**Gates now green:** `npm run build` ✓ · `npm run check` (astro check / TS) 0 errors ✓ · `npm test` (Vitest) **25/25** ✓ — tests cover token integrity, ascending duration/z-index scales, valid easings, reduced-motion kill-switch, **computed WCAG AA contrast for every text token against ink-900** (all ≥ 4.5:1, brass-500 measures 6.2:1), placeholder policy on built HTML, no v1 invented content leaked, no secrets in dist, no external font requests.
Toolchain note: `package.json` pins `@astrojs/astro2tsx` to 0.1.4 (0.1.6's WASM/napi build fails under this sandbox's Node 24 — `convertToTsx is not a function`); revisit when upstream fixes. Astro templates must stay operator-free in attribute expressions (`??` in `set:html` crashed astro2tsx — precompute in frontmatter instead).

**Self-review findings fixed:**
- Fonts self-hosted: 5 latin-subset WOFF2 (Fraunces roman+italic var, Archivo var, IBM Plex Mono 400/500; 207 KB total) in `public/fonts/`, `src/styles/fonts.css` @font-face with swap; Google CDN links + preconnects removed → **zero third-party requests**.
- Touch comfort layer in tokens.css: coarse-pointer min 44×44px for .btn/.tabs__tab/.acc__btn/.modal__trigger/.modal__close/.pcard__go (verified via iPhone emulation: btn-sm 38→44, modal trigger 27→44).
- Safe-area insets respected via body env() padding.
- All loading shimmer/skeleton animations refactored from `background-position` to **transform-only** loops on oversized pseudo-elements (`--duration-loop-fast/-slow` tokens added; "one motion system" — no ad-hoc durations left in components).
- Tabs panels focusable (tabindex 0); accordion/tabs templates de-operatored; MediaFrame `src` optional for loading/empty states; placeholder StatBlocks no longer carry unverified values at all.

**Responsive matrix (styleguide, overflow + touch):** 360/390/768/1024/1440/1920 all **no horizontal scroll**; touch targets ≥44px on coarse pointer; mobile layout is deliberately re-flowed (spec table becomes 2-row cards <760px), not shrunken desktop.

**Perf (lab, headless Chromium, NO network/CPU throttling — optimistic absolutes, honest deltas):**
| metric (390px) | before (CDN fonts) | after (self-hosted) |
| --- | --- | --- |
| LCP | 220ms (H1) | **108ms** |
| FCP | 220ms | **108ms** |
| CLS | 0.0011 | **0.0000** |
| external requests | Google CSS + N font files | **0** |
| interaction latency (event timing probe, 12 clicks) | — | 16–24ms (INP target <200ms) |

**Could NOT measure here:** true INP on real mid-range Android (needs RUM/field data), throttled 4G LCP, safe-area rendering (no notch), battery/thermal behaviour, and real-user font-swap reflow. Field measurement is deferred to when real traffic exists (Cloudflare Web Analytics is a pending token, §10).

## 14. Locked specs for queued phases (user-provided)

**Phase 6 — tools (unchanged + emphasis):** planner → estimator (admin-editable rates, always "preliminary estimate", Vitest-pinned math) → AI assistant (approved corpus only, human handoff, never structural-safety/code-compliance verdicts) → consultation booking + lead dashboard → portal/commerce **proposal only**. All API keys server-side (Pages env vars); server-side input validation; per-IP rate limiting; spam protection (honeypot); RBAC; privacy notice at every capture point.

**Phase 4/5 — motion audit & refinement criteria (locked):** one shared motion system (durations/easings/reveal patterns from tokens.css — no ad-hoc values); SVG line-drawing for technical diagrams; 3D only where it explains something — **user-supplied optimized GLB/GLTF, lazy-loaded, compressed, paused off-screen, static poster fallback**; honour prefers-reduced-motion; no scroll hijacking; animate transform/opacity wherever possible.

**Responsive engineering bar (locked, every page):** test at 360/390/768/1024/1440/1920px; mobile layouts designed deliberately (not shrunken desktop); touch targets ≥44px; no horizontal scroll; safe areas respected; lighter 3D/motion on low-end devices with static fallback; mobile targets LCP < 2.5s, INP < 200ms, CLS < 0.1; image/font/bundle optimization with before-and-after reporting; state clearly what could not be measured.

### §13.1 Styleguide art-direction revision (user feedback)

User critique after first review: the page "still looked random AI-made". Diagnosis — the styleguide was a documentation *template* (swatch card grids, spec tables, uniform stacked sections): exactly the generic-SaaS patterns the brief bans. Rebuilt as an **architectural drawing sheet / editorial specimen book**: registration marks, drawing title block (project/sheet/scale/rev), oversized marginal section numbers with vertical mono labels, colour as a **material library** (ink strips, linen/clay/brass/sage families with measured-ratio annotations — names read as materials, not CSS), typography as **specimen plates** (baseline-grid display plate with cap/baseline dimension lines, editorial hierarchy demo with drop cap, three-font trio), spacing/radius/elevation as **dimensioned drawings**, z-index as an **SVG section-cut A–A**, easings as **plotted bezier figures with true control points**, grid as a live 12-col overlay with real sample placement, components on a **bench** with margin annotations documenting each state's purpose. Vision QA after redesign: 9/10 masthead, 7.5/7/8 sections; fixed title-block hairline discipline, annotation contrast (linen-300), drop cap on the lede. All gates re-run green: check 0 errors, tests 25/25, viewports 360–1920 no overflow.
