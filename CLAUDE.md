# CLAUDE.md

Guía para Claude Code al trabajar en este repositorio.

## Overview

Portfolio personal de Douglas Hedman (Full-Stack Developer). **Node.js 26 + Next.js 16 (App Router + Turbopack) + React 19 + TypeScript 6 + Tailwind CSS 4 + next-intl 4 + Motion 14** (versiones exactas en `package.json`), deployado en Vercel (proyecto `douglas-hedman-portfolio`, push a `main` auto-deploya).

**Tipo B** (sitio público de contenido, §5 del `CLAUDE.md` global): sin cuentas ni formularios. Rama de deploy: `main`. Repo público `PickleRickHND/Personal-Portfolio`.

> El sitio estático anterior (HTML/CSS/JS puro) vive en `legacy/` solo como referencia histórica. NO se mantiene ni se edita.

## Comandos

```bash
npm run dev          # Dev server con Turbopack
npm run build        # Build de producción
npm run start        # Servir el build
npm run lint         # ESLint 9
npm run typecheck    # tsc --noEmit
npm run test:unit    # Vitest: datos, i18n y URLs del sitio (con coverage)
npm run test:e2e     # Playwright desktop/mobile + axe (levanta `next dev` en :4545)
npm run verify       # typecheck + lint + unit + build
npm audit --audit-level=moderate
```

Para reproducir el CI en local: `npm run build && CI=1 npm run test:e2e` (sirve el build con `next start` y corre el proyecto `mobile` en Chromium). `E2E_PORT` cambia el puerto si :4545 está ocupado.

Scripts auxiliares en `scripts/`: `visual-capture.mjs` y `mobile-capture.mjs` (capturas de pantalla para QA visual; output en `screenshots/`) y `project-capture.mjs` (imágenes de galería desde los sitios en producción, directo a `public/img/portfolio/`).

## Arquitectura

### Rutas (`src/app/`)

- `[locale]/page.tsx` — página principal (hero, featured work, stack, stats, contacto)
- `[locale]/work/[slug]/page.tsx` — case study por proyecto
- `[locale]/layout.tsx` + `template.tsx` — layout localizado y transiciones
- `robots.ts`, `sitemap.ts`, `manifest.ts` — metadata SEO generada

### i18n (next-intl)

- Locales: `en` (default) y `es`, con `localePrefix: "always"` — toda URL lleva `/en/...` o `/es/...`.
- Config en `src/i18n/`: `routing.ts` (locales), `navigation.ts` (helpers de Link/router), `request.ts` (carga de mensajes).
- `src/proxy.ts` aplica el routing de next-intl.
- Mensajes en `messages/en.json` y `messages/es.json` — **toda key nueva va en AMBOS archivos, sincronizados**.

### Datos del portfolio

- **Fuente única: `src/lib/portfolio-data.ts`** — tipos `Project`/`ProjectType`/`ProjectVisualMode`, los 7 proyectos (siac, delikatessen, prizio, petlab, folium, equine, arca) y los datos de contacto/social. Agregar un proyecto = agregar entrada aquí + sus keys i18n + imágenes en `public/`.
- MDX está configurado en `next.config.ts` (`@next/mdx` + remark-gfm) pero **sin uso actual**: no hay páginas `.mdx` en `src/` ni directorio `content/`; los case studies se renderizan desde `portfolio-data.ts` + mensajes i18n.

### Componentes (`src/components/`)

Un componente por archivo, **kebab-case** (`hero-title.tsx`, `gallery-carousel.tsx`, `locale-switcher.tsx`). Destacados: `browser-frame`/`phone-mockup` (frames de screenshots según `ProjectVisualMode`), `reveal` (animaciones Motion), `person-schema` (JSON-LD), `nav-items.ts` (datos de navegación).

### Estilos y assets

- Tailwind CSS 4 vía `@tailwindcss/postcss` (config CSS-first, sin tailwind.config).
- Tipografías definidas en `src/lib/fonts.ts`.
- Imágenes optimizadas por `next/image` (AVIF/WebP, tamaños definidos en `next.config.ts`).

### Seguridad

`next.config.ts` define security headers estrictos (CSP, HSTS, X-Frame-Options DENY, etc.) para TODAS las rutas. Si un cambio necesita un recurso externo nuevo (font, script, imagen remota), hay que ampliar la CSP ahí — si no, el recurso se bloquea en producción.

## Convenciones

- **Comentarios de código: español** (regla global; identificadores en inglés).
- Componentes/tipos en PascalCase, archivos en kebab-case, imports absolutos según `tsconfig.json`.
- Toda string visible pasa por next-intl (nada hardcodeado en JSX); keys en inglés (`hero.title`).
- Verificación mínima antes de dar por terminado un cambio: `npm run typecheck` + `npm run lint`; si el cambio es visual, confirmar render en browser. Antes de mergear a `main`, el CI en verde (ver abajo).

## Testing

- Vitest en `tests/unit/`: `portfolio-data.test.ts` (contratos de datos y traducciones) y `site.test.ts` (`getSiteUrl`/`isProductionDeploy`, que deciden canonical, sitemap y si un deploy se indexa). Coverage al 100% sobre `portfolio-data.ts` y `site.ts`.
- Playwright en `tests/e2e/`, proyectos `chromium` (Desktop Chrome) y `mobile` (iPhone 14):
  - `smoke.spec.ts`: landing EN/ES, experiencia, switch de idioma, case studies, enlaces a producción, SEO y headers.
  - `navigation.spec.ts`: redirección de `/` según `Accept-Language`, switch de idioma dentro de un case study, los 7 case studies en `/es`, anclas del nav y vuelta al índice.
  - `contact.spec.ts`: email, GitHub, LinkedIn y WhatsApp; los botones de CV sirven un PDF real por idioma.
  - `a11y.spec.ts`: axe (`@axe-core/playwright`, WCAG 2.2 A/AA) en `/en`, `/es`, `/en/work/siac` y `/es/work/prizio`, tras recorrer la página para que los `Reveal` terminen.
- En local, `mobile` corre en WebKit, que sube `http://localhost` a https por la CSP (`upgrade-insecure-requests`): no carga scripts ni fuentes y los clics no navegan. Por eso los tests de navegación por clic se saltan en WebKit; en CI `mobile` corre en Chromium y sí los ejecuta.
- Flujos críticos nuevos (navegación, switch de idioma, case studies) deben sumar specs E2E; una página o componente interactivo nuevo entra también en `a11y.spec.ts`.

## CI y gate de `main`

- `.github/workflows/ci.yml` corre en cada `pull_request` y en cada push a `main`, con Node según `.nvmrc`. Jobs (son los nombres exactos de los status checks):
  - `audit`: `npm audit --audit-level=moderate`.
  - `lint-typecheck-unit`: `npm ci`, lint, typecheck y `test:unit`.
  - `build-e2e`: `npm ci`, build y `test:e2e` contra el build (Chromium para ambos proyectos); si falla sube `test-results/` como artefacto.
- **Gate:** no se mergea a `main` sin el CI en verde: `gh pr checks <n> --watch` antes de `gh pr merge`. Con push directo a `main`, CI verde en la rama de origen antes y `gh run watch` del run que dispare después. Saltarlo solo con instrucción explícita del usuario (casos válidos en §5 del global).
- El repo es público, así que admite un ruleset en `main` que exija `audit`, `lint-typecheck-unit` y `build-e2e`. Si se renombra un job, actualizar el ruleset y `REQUIRED_CHECKS` en `dependabot-automerge.yml`.
- `.github/workflows/dependabot-automerge.yml` mergea los security updates patch/minor de Dependabot solo cuando esos tres checks terminaron en verde en el último commit del PR (se dispara con `workflow_run` del CI; el status de Vercel y el cron son respaldo).

## Deployment

Vercel con `framework: nextjs` (`vercel.json`). Push a `main` → build + deploy automático. Sin variables de entorno requeridas actualmente.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is maintained by hand: `agentRules: false` in `next.config.ts` stops `next dev` from writing it or creating `AGENTS.md`, so edit it here like the rest of this file.

<!-- END:nextjs-agent-rules -->
