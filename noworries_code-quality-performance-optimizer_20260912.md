# Code Quality and Performance Optimizer — NoWorries

**Artifact:** `noworries_code-quality-performance-optimizer_20260912.md`
**Date:** 2026-09-12
**Mode:** Comprehensive
**Source Contract:** `07_code-quality-performance-optimizer.md` (Sections 1–9)
**Scope Constraints:** Amazon PA API **omitido (deferrado)**. SEO **omitido (deferrado)** — señales técnicas (imagen, caching) retenidas solo como perf técnico.
**Inputs:** `package.json`, `vite.config.js`, `src/**` 68 files, `dist/` 1945 módulos, `public/.htaccess`, `server/`, `tools/`, `migrations/`, overview 20260912.

---

## 1. Quality and Performance Assessment Summary

**Scope evaluado:** Comprehensive — 6 dominios. Dominio 1-5 aplicable (build Vite), dominio 6 parcial (pipeline `gifts.json` + `images`).

**Top 3 findings más impactantes:**
- **QP-040: `.env.example` Drift — DB y Sentry ausentes** — Onboarding no puede configurar `PG*/SENTRY_DSN` sin leer código.
- **QP-010: `react-helmet` 6.1 deprecado bloquea React 19** — `UNSAFE_componentWillMount`, sin soporte 19, migra a `react-helmet-async`.
- **QP-043: Solo 1 test trivial, sin coverage/CI gate** — `vitest 4.1` + `jsdom` + `testing-library` instalados pero solo `src/main.test.jsx` trivial; sin gate, regresiones invisibles.

**Postura global:** Higiene limpia con hotspots aislados. Build **sano** (Vite 7.3 1945 módulos, assets hasheados, 6 `manualChunks` + `data-gifts`, `dist` gitignored, `RewriteBase /` y `profiles.js with {type:json}` fix verificado). Runtime correcto pero no perfilado. Deuda principal es mantenibilidad: drift env, sin CI/coverage, version drift `lucide`/`express`/`tailwind`, artefactos stale en raíz. Sin Critical abierto (build no roto).

**Confianza:** Medium-High (High en deps/build/config, Medium en runtime sin profiler).

**No evaluado:** Amazon, SEO scoring, Core Web Vitals field, `dist/stats.html` treemap no parseado, coverage report no corrido.

---

## 2. Quality and Performance Inventory

| ID | Title | Domain | Severity | Confidence | Component | Status |
|---|---|---|---|---|---|---|
| **QP-010** | `react-helmet` 6.1 deprecated | 2 Dep Weight | **High** | High | `package.json:43` | Confirmed |
| **QP-040** | `.env.example` drift | 5 Config | **High** | High | `.env.example:1-10` | Confirmed |
| **QP-043** | Single trivial test, no coverage | 5 Config /3 Pipeline | **High** | High | `src/main.test.jsx` solo | Confirmed |
| **QP-023** | No CI/CD manual | 3 Build | **High** | High | sin `.github/workflows`, `build_output.log` truncado | Confirmed |
| QP-001 | Stale root artifacts | 1 Dead Code | Medium | High | `DataMashup.zip`, `tmp_*`, `item1_utf8.xml`, `NoWorries-clean/` | Confirmed |
| QP-002 | Legacy JPG junto a WebP | 1 Unused /3 Asset | Medium | High | `public/images/*jpg` vs `*.webp` 406 files | Confirmed |
| QP-026 | `vendor-react` 197KB + `data-gifts` 298KB payload dominante | 3 Build | Medium | Medium | `dist/assets/vendor-react` 197k, `data-gifts` 297k | Confirmed |
| QP-030 | Font/consent/tracker 4 preconnect + blocking fallbacks | 4 Runtime | Medium | Medium | `index.html:8-35` | Confirmed |
| QP-031 | `ResultsGrid` token expansion por render sin cap | 4 Runtime | Medium | Medium | `src/components/ResultsGrid.jsx:54-243` | Suspected |
| QP-042 | Sentry instalado no probado configurado | 5 Config | Medium | Medium | `telemetry.js:13-30`, `server:38-44` | Confirmed |
| QP-045 | Dual deploy Hostinger vs Cloudflare Worker | 5 Config | Medium | High | `server/static-server.js` vs `wrangler.jsonc` | Confirmed |
| QP-050 | Secondary gifts staging overlap risk | 6 Content | Medium | Medium | `secondary-gifts-es.json` 11k vs `gifts.json` 362k | Suspected |
| QP-052 | 3 rewriters copy/style duplicados | 6 Content /1 Redundant | Medium | Medium | `tools/rewrite-*`, `validate-*`, `description-style-config.mjs` 21k | Confirmed |
| QP-014 | `@babel/*` external debt | 2 Weight /3 Pipeline | Medium | High | `vite.config.js:59` external | Confirmed |
| QP-041 | Alias divergence Vite vs jsconfig vs ESLint | 5 Config | Medium | High | `vite 53-55`, `jsconfig 3`, `eslint 17` | Confirmed |
| QP-011 | `lucide-react` 0.469 stale | 2 Weight | Medium | High | `package.json:39` | Confirmed |
| QP-013 | `tailwindcss` 3.4 vs 4.x | 2 Weight | Medium | High | `package.json:71` | Confirmed |
| QP-012 | `express` 4.21 vs 5.x | 2 Weight | Medium | High | `package.json:36` | Confirmed |
| QP-020 | `build_output.log` truncado | 3 Build | Medium | High | `build_output.log` 120B | Confirmed |
| QP-051 | `-320.webp` sin discipline `srcset` | 3 Asset /4 Runtime | Medium | Medium | `compress-images.mjs:48-55`, `GiftCard.jsx:10-15` | Suspected |
| QP-032 | `HomePage` fetch sin ErrorBoundary | 4 Runtime | Medium | Medium | `HomePage.jsx:14`, `App.jsx:24-38` Suspense | Suspected |
| QP-003 | Orphan scaffolding `_swap_bubble.py`, `check_*` | 1 Dead Code | Low | High | `_swap_bubble.py` 687, `check_images.js` 2117 | Confirmed |
| QP-005 | `console.*` scatter (cacheDebug etc.) | 3 Artifact /4 Runtime | Low | High | `src/lib/cacheDebug.js:60,79`, `telemetry.js:54` | Confirmed |
| QP-044 | ESLint ignores `vite.config.js` | 5 Config | Low | High | `eslint.config.mjs:8` | Confirmed |
| QP-053 | `regalos_sin_estres.html` copy drift risk | 6 Content /3 Pipeline | Low | High | `tools/postbuild-copy-static.mjs:9-18` | Confirmed |
| QP-015 | `eslint-plugin-import` alias dupe | 5 Config | Low | Medium | `eslint.config.mjs:19-21` | Confirmed |
| QP-060 | FIXED — `profiles.js {type:json}` + `RewriteBase /` | — | — | High | `src/lib/profiles.js:35`, `public/.htaccess:7` | **Resolved** |

### Detalle — High

**QP-010: `react-helmet` 6.1 Deprecated**
- **Domain:** 2 Dependency Weight — Bloated
- **Severity:** High
- **Confidence:** High
- **Component:** `package.json:43` `react-helmet@6.1.0`, `src/App.jsx:3`, 10+ páginas con Helmet
- **Status:** Confirmed
- **Evidence:** `react@18.3.1` pinned porque `react-helmet` no soporta 19 (`UNSAFE_componentWillMount`), `npm outdated` muestra `react 19.3` disponible, reemplazo `react-helmet-async@2`.
- **Impact:** Bloquea React 19 (concurrent, 10-15% perf listas); deuda migración; riesgo head duplication al subir `react-router` 7.18.
- **Remediation:** `npm uninstall react-helmet && npm install react-helmet-async@^2.0.5`; envolver `App.jsx:22` `<Router>` en `<HelmetProvider>`; codemod imports; `vite build` + smoke 3 rutas.
- **Acceptance:** `npm ls react-helmet` 0; snapshots `<head>` idénticos en 3 rutas; build ok
- **Effort:** M
- **Rollback:** `git revert` + reinstall 6.1.0

**QP-040: `.env.example` Drift**
- **Domain:** 5 Configuration — Waste
- **Severity:** High
- **Confidence:** High
- **Component:** `.env.example:1-10` vs `server:18-42` PG* y SENTRY, `telemetry.js:17` VITE_SENTRY_DSN
- **Status:** Confirmed
- **Evidence:** Solo `AMAZON_*`+`PORT` comentado; faltan `PGHOST/PGDATABASE/PGUSER/PGPASSWORD/PGPORT/SENTRY_DSN/VITE_SENTRY_DSN`; server warn pero no fail; client lazy import solo si DSN seteado.
- **Impact:** Onboarding +30-60min; 503 search silencioso sin PG; Sentry dormante sin DSN.
- **Remediation:** Listar todas vars con placeholders + comentarios (Server/DB/Observability/Deploy); `PORT=3000`, `PGHOST=` etc.; sync con `app-config.js`; añadir `tools/env-check.mjs` grep parity.
- **Acceptance:** `grep process.env` keys todas en `.env.example`; `cp .env.example .env && npm run dev` sin warning cuando rellenas
- **Effort:** S
- **Rollback:** Restaurar `.env.example` previo

**QP-043: Single Trivial Test**
- **Domain:** 5 Config /3 Build — Waste/Artifact
- **Severity:** High
- **Confidence:** High
- **Component:** `src/main.test.jsx` solo 1 test; `vite.config.js:31-34` test jsdom; `package.json:19-20` vitest
- **Status:** Confirmed
- **Evidence:** `vitest`+`jsdom`+`testing-library` instalados pero solo smoke trivial; sin `coverage` thresholds ni workflow CI.
- **Impact:** Regresiones en search/filter no guardadas; upgrade React 19 sin red.
- **Remediation:** Añadir `coverage: {provider:'v8', thresholds:{lines:40}}` warn; 8 tests: `profiles`, `searchSynonyms`, `getImageUrl`, `ResultsGrid` dedupe, `HomePage` 429; script `test:coverage`; wire CI.
- **Acceptance:** `vitest --coverage` ≥40% líneas; CI corre `vitest run`; `src/lib/__tests__/profiles.test.js` pass
- **Effort:** L
- **Rollback:** Quitar `coverage` block

**QP-023: No CI/CD**
- **Domain:** 3 Build — Artifact/Waste
- **Severity:** High
- **Confidence:** High
- **Component:** sin `.github/workflows`, `build_output.log` 120B truncado, `package.json:14-15` pre/postbuild
- **Status:** Confirmed
- **Evidence:** No workflow GHA; build verificado manual 2026-09-12 (447 files 1945 módulos) sin log retenido; `dist` gitignored correcto pero no reproducido en push.
- **Impact:** Build breaks no detectados pre-merge; drift Hostinger vs Cloudflare.
- **Remediation:** `.github/workflows/ci.yml` `node20` → `npm ci` → `lint` → `vitest run` → `vite build` → upload `dist/`+`stats.html`; `build_output.log` full capture; branch protection `ci`.
- **Acceptance:** Push a `main` dispara workflow; log 34 assets hasheados; artifact `dist/` descargable; `build_output.log` >5KB
- **Effort:** M
- **Rollback:** Borrar workflow

---

## 3. Dependency Weight Report

| Dependency | Role | In Prod Build | Est. Weight gz | Issue | Recommendation | Breaking? |
|---|---|---|---|---|---|---|
| `react@18.3.1` `react-dom@18.3.1` | UI | Yes vendor-react 197k (~62k gz) | ~62k gz | Pinned 18 bloquea 19 | Keep 18 hasta QP-010; luego 19 | Yes |
| `react-router-dom@7.17.0` | Routing | Yes vendor-react | ~12k gz | 7.18.3 disponible | Patch 7.18.3 | No |
| `react-helmet@6.1.0` | Head | Yes index 32k | ~2.8k gz | **Deprecated** | Replace `react-helmet-async@2.0.5` | No |
| `i18next@25` `react-i18next@16` | i18n | Yes vendor-i18n 49k (~14k gz) | ~14k gz | Monolingual hoy | Keep | No |
| `lucide-react@0.469.0` | Icons | Yes vendor-icons 3.5k (~2k gz) | ~2k gz | **Stale** 1.45 disponible | Upgrade `^1.45.0` | No |
| `@radix-ui/*` 8 | UI | Yes vendor-radix 23k (~7k gz) | ~7k gz | — | Keep | No |
| `clsx` `cva` `tailwind-merge` `animate` | Style | Yes | ~3k gz + CSS | — | Keep | No |
| `express@4.21.2` | Server | No (server) | N/A | Behind 5.2.1 | Upgrade 5.x en PR server | Yes |
| `compression@1.8.1` `express-rate-limit@8` `pg@8.20` | Server | No | N/A | — | Patch minors | No |
| `vite@7.3.1` `@vitejs/plugin-react@5.2` | Build | No | — | 8.3 disponible | Patch 7.3.6; 8.x defer | Minor/Major |
| `tailwindcss@3.4.17` | Build | No | — | Major 4.3 disponible | Defer sprint dedicado | Yes |
| `vitest@4.1.8` `jsdom` `@testing-library` | Test | No | — | Solo 1 test | Keep + coverage | No |
| `sharp@0.34.5` `terser` `visualizer` `eslint@8` | Dev | No | — | — | Keep devDeps | No |
| `@babel/*` 7.26 | Dev | External via vite.config:59 | 0k client | Debt | Keep external o remover | No |
| `@sentry/*@8.55.2` | Observability | Lazy client (si DSN) | ~0k sin DSN / ~28k con | Heavy pero lazy-gated | Keep lazy | No |

Sin duplicados (single `lucide`, no `date-fns`/`axios`). `eslint@8` latest 10.

---

## 4. Build and Asset Audit

**Minification/tree-shaking:** Enabled (esbuild + terser). `dist/assets/*.js` minified single-line; `lucide` tree-shaken a 3.5k; `data-gifts` aislado 297k para cache. `QP-014` `@babel/*` external evita 120k client — correcto.

**Code splitting/lazy:** `App.jsx:7-19` 13 rutas `lazy` + `Suspense`; `vite.config:61-74` `manualChunks` correcto. Hashed 34 assets; `QP-026` `vendor-react` 197k + `data-gifts` 298k dominan; `data-gifts` carga eager incluso en `/aviso-legal` — considerar `import()` dinámico en `useGifts`; `vendor-motion` rama muerta (no `framer-motion` dep) remover.

**Images:** `public/images` 406 files `*.webp` + `*-320.webp` 520px/1280 via `sharp`; sample `abanico-original-320.webp` 14k vs 38k (62% thumb). `QP-002` `*.jpg` retenido (ej `abridor-botellas.jpg` 27k) no referenciado (`grep \.jpg` 0) pero despliega. `QP-051` no `srcset` consistente en cards.

**Fonts:** Google Fonts `media=print onload` non-blocking + `preconnect` correcto; `.htaccess:20-30` `immutable` 1yr assets, 30d images, CDN `s-maxage 604800`.

**Caching:** Content-hash + immutable 1yr verificado. `dist/index.html` `s-maxage 604800 max-age 0` revalida por request (SPA fallback correcto).

**Artifacts en git:** `dist/` correctamente gitignored; `stats.html` solo en `dist`; `QP-001` `NoWorries-clean/` 11.6MB + zips tracked deberían ignorarse.

**Debug:** `dist/assets` sin `console.log`; source logs gateados `if(DEV)` excepto `HomePage.jsx:357` warn 429 (mover a `telemetry.warn`).

---

## 5. Runtime Performance Patterns

*Inspección estática — Medium confidence; confirmar con profiler antes de priorizar.*

**QP-030 Render-blocking mix (Medium):** `index.html:8-35` 4 preconnect + 2 dns-prefetch + fonts `media=print` ok + `tracker.js` localhost-gated + `Cookiebot uc.js` idle. +80-150ms contención 3G; `data-blockingmode='auto'` puede diferir parsing. Confirm con Lighthouse.

**QP-031 Token expansion per-render (Medium, profiling recommended):** `ResultsGrid.jsx:54-243` `tokenMatchesEntry`/`getTokenForms` dentro de filter/sort; `expandQueryTokens` `Set` por gift (~300 gifts × 3 tokens ×4 syn = ~3600 checks). No debounce visible. Mitigado por `MemoGiftCard` pero search memo no. Confirm con React Profiler <50ms p95 mobile; sino `useDeferredValue` + Worker/server search.

**QP-032 Eager fetch sin ErrorBoundary (Medium):** `HomePage.jsx:14` `fetchProductsBatch` sin `AbortController`; `App.jsx:24-38` `Suspense` sin `ErrorBoundary` → blank en chunk fail. Envolver en `Sentry ErrorBoundary` + retry.

**QP-051 Imagen sizes sin `<img width/height>` (Medium):** `GiftCard.jsx` cap CSS `max-height:160px` pero sin `width/height` attrs; CLS riesgo al flip `imageLoaded`.

Sin leaks `useEffect`; `ScrollToTop` ligero; sin thrashing.

---

## 6. Suggested Prioritization for Action Planner Import

| Priority | Finding IDs | Objective | Effort | Acceptance | Regression Risk |
|---|---|---|---|---|---|
| **Now (Critical)** | *None open* — `QP-060` Resolved | — | — | Build 1945 mód; `dist` hasheado | — |
| **Next (High)** | **QP-040**+**QP-042** | Doc env/observability | S | `.env.example` lista PG*/SENTRY; grep parity 100% | Low |
| **Next (High)** | **QP-010** | Replace `react-helmet` | M | `react-helmet` absent; `HelmetProvider` ok; 3-route head diff 0 | Medium |
| **Next (High)** | **QP-023** | CI/CD pipeline | M | `ci.yml` lint/test/build; `build_output.log` >5KB artifact | Low |
| **Next (High)** | **QP-043** | Bootstrap coverage | L | `vitest --coverage` ≥40% | Low warn-only |
| **Later (Medium)** | QP-014+QP-041+QP-015+QP-044 | Unify alias/lint | S | Vite/jsconfig/eslint `@` agree; `vite.config.js` linted | Low |
| **Later (Medium)** | QP-001 | Purge stale artifacts | S | zips/tmp/xml/NoWorries-clean removed; `.gitignore` adds | Low |
| **Later (Medium)** | QP-002+QP-051 | Image hygiene + responsive | M | No `*.jpg` deploy; `srcset` 320w/520w; CLS <0.05 | Low |
| **Later (Medium)** | QP-026 | Lazy `data-gifts` + prune `vendor-motion` | M | data-gifts dinámico solo catalog routes | Medium |
| **Later (Medium)** | QP-011+QP-012+QP-013 | Patch version drift | M | `lucide@1.45`, `express@5` o minors, `tailwind 4` defer | Medium |
| **Later (Medium)** | QP-030+QP-031+QP-032 | Runtime polish | M | GainSight dev-only; `useDeferredValue`; ErrorBoundary Profiler <50ms | Medium |
| **Later (Medium)** | QP-050+QP-052+QP-053 | Content pipeline | M | Single copy pipeline; secondary promotion doc | Low |
| **Later (Low)** | QP-003+QP-005+QP-020 | Scaffolding/log hygiene | S | Orphan moved; `telemetry.warn`; log full | Low |

---

## 7. Gatekeeper Input: Gate G7 Evidence

| Finding ID | Title | Remediation Status | Rationale |
|---|---|---|---|
| *No Critical open* | — | — | Build verificado 2026-09-12: 1945 mód, `dist` 447 files, 34 hashed, `postbuild` ok. Payload `vendor-react` 197k+`data-gifts` 298k dentro norma SPA con split. |
| **QP-060** | `profiles.js` alias + `RewriteBase /` | **Resolved** | `src/lib/profiles.js:35` relative `with {type:json}` y `public/.htaccess:7` `RewriteBase /` verificados. |
| QP-014 alias divergence | Vite `@` divergence | **Accepted** — Not Critical | Build ok; Medium debt QP-041 sched Later sin hold G7. |

**Verdict Gate G7: PASS** — No Open Critical. High QP-010/023/040/043 tracked como Next sin fallar G7. Si Gate requiere zero-High documentar aceptación.

---

## 8. Action Planner Input: Quality and Performance Actions

**Action QP-010 — Migrate `react-helmet` → `react-helmet-async`**
- Priority: Next (High) — Effort M — Owner Frontend Engineer — Acceptance: `react-helmet` absent; `HelmetProvider` wraps Router; 3-route head snapshots idénticos — Dep none

**Action QP-040 — Fix `.env.example` Drift**
- Priority: Next (High) — Effort S — Owner Platform+Frontend — Acceptance: lista todas keys `server:18-42` + `telemetry.js:17`; `tools/env-check.mjs` parity — Dep QP-023 CI

**Action QP-023 — Establish CI/CD**
- Priority: Next (High) — Effort M — Owner DevOps — Acceptance: `ci.yml` `lint/test/build` + artifact — Dep bloquea QP-043

**Action QP-043 — Bootstrap Coverage**
- Priority: Next (High) — Effort L — Owner Frontend+QA — Acceptance: `test.coverage` 40% warn; 8 tests — Dep QP-023

---

## 9. Assumptions and Unknowns

**No evaluado:** Amazon, bundle treemap `stats.html` no parseado, Core Web Vitals field, coverage baseline no corrido, propósito `NoWorries-clean/`.

**Low-confidence requiriendo tool:**
- QP-031 token cost — Profiler ResultsGrid; si p95 >100ms Moto G4 promover a High via Worker.
- QP-030 preconnect — Lighthouse network; si LCP >2.5s reducir a 2 origins.
- QP-026 vendor-react 197k — `stats.html` Coverage; si unused >40% en `/aviso-legal` priorizar lazy data-gifts.
- QP-051 srcset — grep srcset 0 + screenshot; si 320w nunca servido promover a Next.
- QP-050 secondary overlap — `tools/list-secondary-staging.mjs`; si overlap >15% de-dupe.

**Follow-up:** `dist/stats.html` + Lighthouse mobile, `vitest --coverage`, `npx knip`, `node tools/env-check.mjs`, `compress-images --report`.

