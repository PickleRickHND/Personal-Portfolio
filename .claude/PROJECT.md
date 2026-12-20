# Portfolio — Douglas Hedman · Project Document

## Overview

Personal portfolio rebuilt from static HTML/CSS/JS to Next.js 16 based on the
Direction A — "Editorial Dark" design from the Claude Design handoff (Folio '26).

Deployed to Vercel as an App Router static site with runtime i18n.

## Stack

| Area | Tech | Version |
|------|------|---------|
| Runtime | Node.js / npm | 26.14 / 11.21 |
| Framework | Next.js (App Router, Turbopack) | 16.4.6 |
| UI | React | 19.3.1 |
| Language | TypeScript | 6.0.3 |
| Styling | Tailwind CSS (@theme CSS-first) | 4.3.5 |
| Animation | Motion | 14.14.0 |
| i18n | next-intl | 4.16.2 |
| Content | MDX (@next/mdx + remark-gfm) | 16.4.6 / 4.0.1 |
| Testing | Vitest / Playwright / axe-core | 5.1.2 / 1.65.1 / 4.14.1 |
| CI | GitHub Actions (`ci.yml`) | audit, lint-typecheck-unit, build-e2e |
| Deploy | Vercel | Production |

## Directory Map

```
src/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx          # html/body/fonts/NextIntlProvider
│   │   ├── page.tsx            # Landing page (hero/about/work/stack/contact)
│   │   └── work/[slug]/
│   │       └── page.tsx        # Case study template (7 projects)
│   ├── globals.css             # Tailwind 4 @theme tokens
│   ├── layout.tsx              # Root passthrough
│   ├── robots.ts               # /robots.txt
│   ├── sitemap.ts              # /sitemap.xml with hreflang
│   └── favicon.ico
├── components/
│   ├── nav.tsx                 # Sticky main nav (landing)
│   ├── project-nav.tsx         # Sticky nav on case studies
│   ├── footer.tsx
│   ├── container.tsx
│   ├── section-head.tsx
│   ├── stat.tsx                # Stat + StatGrid
│   ├── hero-title.tsx          # Motion word-rise
│   ├── featured.tsx            # Featured project block
│   ├── project-row.tsx         # Table row for non-featured projects
│   ├── phone-mockup.tsx        # Dual phone mockup (Prizio)
│   ├── browser-frame.tsx       # Browser frame w/ cross-fade
│   ├── locale-switcher.tsx     # EN/ES toggle
│   └── person-schema.tsx       # JSON-LD Person
├── lib/
│   ├── fonts.ts                # next/font/google DM Sans, DM Mono, Instrument Serif
│   └── portfolio-data.ts       # Typed portfolio + 7 projects
├── i18n/
│   ├── routing.ts              # next-intl routing (en/es, always prefix)
│   ├── navigation.ts           # Typed Link/useRouter
│   └── request.ts              # Server-side message loader
└── proxy.ts                    # Next.js 16 renamed middleware
messages/
├── en.json                     # English messages
└── es.json                     # Spanish messages
content/
└── projects/                   # (not created yet; reserved for MDX case bodies)
public/
├── img/                        # Portraits + portfolio screenshots
├── resume/                     # CV EN/ES
└── icons/                      # Favicon variants
tests/e2e/
├── smoke.spec.ts               # Playwright smoke suite
├── navigation.spec.ts          # Locale redirect/switch, ES case studies, nav anchors
├── contact.spec.ts             # Contact channels and resume PDFs
└── a11y.spec.ts                # axe WCAG 2.2 A/AA on landings and case studies
tests/unit/
├── portfolio-data.test.ts      # Data, assets, navigation and i18n contracts
└── site.test.ts                # Site URL and production-deploy detection
.github/workflows/
├── ci.yml                      # Gate de main: audit, lint, typecheck, unit, build, E2E
└── dependabot-automerge.yml    # Security updates patch/minor tras el CI en verde
legacy/                         # Pre-redesign HTML/CSS/JS (rollback safety)
```

## Completed

- [x] F1 — Bootstrap Next.js 16 (branch `redesign/next-migration`)
- [x] F2 — Design system (tokens + 10 reusable components)
- [x] F3 — Landing page with Nav + Hero + About + Work + Stack + Contact + Footer
- [x] F4 — 8 case study pages via dynamic `[slug]` route
- [x] F5 — next-intl EN/ES with synchronized keys in both locales
- [x] F6 — Motion hero rise, scroll reveals, browser cross-fade, dot pulse
- [x] F7 — Assets migrated to `/public` with `next/image` throughout
- [x] F8 — SEO: per-route metadata + sitemap + robots + hreflang + Person JSON-LD
- [x] F9 — Playwright desktop/mobile and Lighthouse desktop baseline
- [x] F10 — Production deployment on Vercel
- [x] F11 — Technology refresh, dependency audit, current E2E contracts and documentation sync
- [x] F12 — High-priority project facts, toolkit taxonomy, public links and bilingual CV sync
- [x] F13 — CV contact links, project chronology, English terminology and observability taxonomy
- [x] F14 — Private role-targeted CV variants for Full-Stack, QA Automation and Mobile (ES/EN)
- [x] F15 — Seven projects (Spotify removed), verifiable-only claims, Folium/El Arca galleries recaptured from production
- [x] F16 — CV sync (2026-12-04): SIAC and Delikatessen added, PrintShop 504 and Pharmacy removed, profile copy and toolkit updated (Codex, AWS, Docker, Terraform, Drizzle)
- [x] F17 — Experience & education section (Decorilla, Freelance, UNITEC, UJCV, Codecademy), project copy refreshed with the humanizer skill (no em dashes, Folium 47 articles/language, Prizio as a finished project) and tablet fix for the featured phone duo
- [x] F18 — CI en GitHub Actions (`audit`, `lint-typecheck-unit`, `build-e2e`) como gate de `main`, automerge de Dependabot esperando al CI, y pruebas tipo B: redirección y switch de idioma, contacto y CV, axe WCAG 2.2 A/AA y unit de `site.ts`

## Quality Gates

| Check | Status |
|-------|--------|
| `npm run build` | Clean, 24 static pages including sitemap, robots and manifest |
| `npm run typecheck` | No type errors |
| `npm run lint` | No errors or warnings |
| `npm run test:unit` | 13/13, 100% coverage on `portfolio-data.ts` and `site.ts` |
| `npm run test:e2e` | Local (dev, mobile en WebKit): 81 passed, 9 skips intencionales. CI (build, mobile en Chromium): 85 passed, 5 skips (sitemap: 16 URLs) |
| `npm audit --audit-level=moderate` | 0 known vulnerabilities |
| CI (`ci.yml`) | `audit`, `lint-typecheck-unit` y `build-e2e` en cada PR y push a `main` |
| Browser verification | EN/ES landing plus Equine and PetLab case studies clean; no error overlays, blank states or stale public claims |
| CV verification | 2 A4 pages per locale; email, portfolio, GitHub and LinkedIn links validated; 4 pages visually clean |
| CV generator | 387 tests pass with `LOG_FORMAT=human`; TypeScript clean; ESLint 0 errors |
| Private CV variants | 6 PDFs, 12 A4 pages visually verified; 4 links each; SIAC absent |

## Design Decisions

- **Tailwind 4 @theme tokens** — CSS-first config, no `tailwind.config.js`. Tokens
  map 1:1 to the `direction-a.jsx` palette (warm black `#0f0e0c`, bone `#f4efe4`,
  cream accent `#e8e1d0`). `bone-muted` and `bone-dim` were bumped to meet WCAG AA
  (4.5:1) over the ink background — design intent preserved, accessibility locked.
- **next-intl `localePrefix: "always"`** — English and Spanish use `/en/*` and
  `/es/*`. Each route generates its canonical + hreflang alternates.
- **Motion over AOS/Typed.js/Waypoints/PureCounter** — one animation library, all
  respecting `prefers-reduced-motion` through Motion's defaults.
- **7 case studies with typed i18n bodies** — instead of MDX files, each project's
  narrative lives in `messages/{locale}.json` under `projects.<id>.body[]` and
  friends. Keeps everything in one place and avoids MDX serialization wrinkles.
  MDX setup is still in place (`@next/mdx`, `remark-gfm`) if future case studies
  need richer layouts.
- **`/legacy` preserved** — old HTML/CSS/JS is still in the repo as a rollback
  escape hatch. Once the redesign is merged and settled, this folder can be
  deleted in a follow-up.
- **Next.js 16 `proxy.ts`** — the runtime renamed `middleware` → `proxy`. Our
  `src/proxy.ts` re-exports `createMiddleware(routing)` verbatim.
- **Node.js 26 LTS** — local development and package engines use the supported
  LTS line with npm 11; Node.js 20 is no longer part of the runtime contract.
- **TypeScript 6 and ESLint 9 compatibility window** — TypeScript 7 and ESLint
  10 remain deferred until the parsers and plugins bundled by Next.js declare
  support. The lockfile is otherwise current and audit-clean.
- **Development-only React eval** — the CSP includes `unsafe-eval` only in
  local development for React debugging. Production headers omit it.
- **CV technology names stay versionless** — the downloadable resume communicates
  durable capabilities instead of patch or major versions that age quickly. Exact
  versions remain documented in each project repository.
- **Two-line CV contact header** — personal contact details remain on the first line;
  portfolio, GitHub and LinkedIn use independent clickable links on the second line.
- **General public, variants private** — the portfolio exposes only the general ES/EN
  resumes. Full-Stack, QA Automation and Mobile variants are generated for direct job
  applications and stored outside the repository in the user's Downloads folder.
- **SIAC added (2026-12-04)** — the user asked to feature it after reactivating
  sistema-siac.com. Its internal screens are captured from the LOCAL environment
  (Supabase in Docker + demo seed), never from production; captions say "demo data".
- **Canonical domain (2026-12-04)** — `DEFAULT_URL` in `src/lib/site.ts` is
  `https://douglashedman.vercel.app`, the public URL linked from the CV. It used to be
  `douglashedman.com`, which is not registered, so canonical, hreflang, sitemap and robots
  pointed Google to a dead domain. Guarded by an E2E test.
- **Experience & education section (2026-12-04)** — ids live in `portfolio.experience` /
  `portfolio.education`; all copy in `messages.*.experience.items.<id>`. Rendered with
  `TimelineRow` between About and Work, and linked from the nav.
- **Phone duo at tablet widths** — between 768 and 1279 px the featured column is ~260 px,
  so `PhoneMockupDuo` uses compact 150 px phones; the wide desktop positions start at `xl`.
- **PrintShop 504 and Pharmacy removed (2026-12-04)** — by the user's choice, to match
  the CV. Their case studies, messages and images were deleted.
- **Spotify removed (2026-09-26)** — the weakest project of the set; its case study,
  messages and images were deleted. On 2026-12-09 its GitHub repo was deleted and the
  leftovers in `legacy/` (page, card, i18n keys, images) were removed too.
- **Verifiable claims only** — every number on the site must come from
  something checkable in the project repo (test counts, articles, services, languages).
  Business metrics without evidence (orders/month, inventory accuracy, uptime, staff,
  "first app in the country") were removed and are guarded by a unit test.
- **Gallery captures from production** — `scripts/project-capture.mjs` shoots desktop
  16:10 (1440×900) and mobile 9:19 (390×823 @2x) straight into `public/img/portfolio/`,
  pre-seeding a *declined* cookie consent (no banner, no analytics hits) and hiding
  floating widgets. `siac-app` logs in to SIAC's local dev server with a demo user
  (credentials only from env vars) and removes the Next.js dev indicator.

## Technical Notes

- The Hero word-rise uses pure CSS `@keyframes` on the `.inner` spans plus Motion
  `initial/animate` on subsequent reveals — the first paint is FCP-critical.
- `BrowserFrame` advances screenshots every 4.2 seconds and cross-fades them with
  Motion; the container itself enters via scroll reveal.
- `StatGrid` borders collapse correctly on mobile (single column, no right border).
- JSON-LD Person lives in the body so it ships with every prerendered page.
- Dependencias (2026-10-19): Vitest 5 y `@vitest/coverage-v8` 5 se actualizan juntos (por separado
  el install falla por peers) y Motion 14 solo quita APIs internas. Quedan diferidos TypeScript 7
  (`typescript-eslint` exige `typescript <6.1`, typescript-eslint#10940), ESLint 10 (los plugins de
  `eslint-config-next` solo declaran ESLint 9) y `@types/node` >= 27 (sigue el runtime Node 26);
  `.github/dependabot.yml` los ignora.

## How to Run

```bash
npm run dev           # local dev (Turbopack, port 3000)
npm run build         # production build
npm run start         # serve the prod build
npm run lint          # eslint
npm run typecheck     # tsc --noEmit
npm run test:unit     # data, asset, navigation and i18n contracts
npm run test:e2e      # e2e smoke (starts dev server on :4545)
npm run verify        # typecheck + lint + unit + build
```

## Backlog / Nice-to-have

- Wire work-filter pills (Mobile/Commerce/Internal Tools) to actual filtering
- Add MDX-rendered long-form case studies (stub directory already reserved)
- Consider OG image per route (og-image generation via `ImageResponse`)
- After rollout verified, delete `/legacy`

## External References

- Design handoff: `/Users/douglashedman/Downloads/Personal Portfolio-handoff.zip`
- Vercel project: `douglas-hedman-portfolio`
- Resume PDFs: `public/resume/Douglas_Hedman_CV_2026_{EN,ES}.pdf`
- Resume sources: `/Users/douglashedman/Development/claude-code-job-tailor/resume-data/tailor/general{,-es}/resume.yaml`
