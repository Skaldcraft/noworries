# Code Quality & Performance Assessment — NoWorries

**Date:** 2026-06-10
**Mode:** Comprehensive
**Project:** NoWorries (noworries.gift)
**Builder:** AI Assistant

---

## 1. Quality and Performance Assessment Summary

### Scope Evaluated
- **Domains analyzed:** 1–5 (Domain 6 — Content/Documentation — partially applicable; noted in findings)
- **Artifacts inspected:** All 38 JS/JSX source files, 12 lib modules, 3 hooks, 2 CSS files, 28 tool scripts, 4 config files, build output (365 files / 10.7 MB), 327 image assets, 2 Vite plugins, package.json, eslint.config.mjs, tailwind.config.js
- **Mode:** Comprehensive — full analysis across all applicable domains

### Top 3 Most Impactful Findings

| ID | Description |
|---|---|
| **QP-001** | Production debug panel and console.log leakage — `cacheDebug.js` logs verbosely in production; debug stats always initialized |
| **QP-002** | `framer-motion` (111 KB vendor chunk) used on a single marketing page with trivial animations — heavy payload for minimal effect |
| **QP-003** | 28 tool scripts and 6 unused plugin files committed to source — development artifacts inflate repo and create maintenance drag |

### Overall Posture
The project has a healthy architecture with good code-splitting and asset-compression foundations, but carries significant development artifact weight, debug-oriented code in production paths, and several heavy dependencies used for narrow purposes. Build pipeline is functional but lacks size governance and automated quality gates. The codebase is mid-maturity: core logic is well-structured, but cleanup and hardening steps have been deferred.

### Confidence Level
**Medium-High** — Direct file inspection provided strong evidence for most findings. Runtime performance patterns are derived from static code inspection (Medium confidence by default). Bundle impact estimates are based on observed build output sizes.

### What Was Not Assessed
- Runtime profiling data was not available (findings based on static inspection carry Medium confidence)
- PostgreSQL integration scope could not be fully determined from source alone
- No load testing or Core Web Vitals field data was available (these are covered by Skill 06)
- The `no-mas-estres.mp4` video (2.4 MB) could not be verified as actively linked from the live site

---

## 2. Quality and Performance Inventory

| ID | Title | Domain | Severity | Confidence | Component | Status |
|---|---|---|---|---|---|---|
| QP-001 | Production debug panel and console.log leakage | 3 — Build Output | High | High | `src/lib/cacheDebug.js`, `src/pages/HomePage.jsx` | Confirmed |
| QP-002 | framer-motion (111 KB) used on single marketing page | 2 — Dependency Weight | High | High | `framer-motion` package | Confirmed |
| QP-003 | 28 tool scripts + 6 unused Vite plugins as development artifacts | 1 — Dead Code | Medium | High | `tools/`, `plugins/` | Confirmed |
| QP-004 | EclipseAgosto2026Page.jsx renders empty placeholder | 1 — Dead Code | Medium | High | `src/pages/EclipseAgosto2026Page.jsx` | Confirmed |
| QP-005 | `cacheDebug.js` console.log/error in production | 3 — Build Output | Medium | High | `src/lib/cacheDebug.js` | Confirmed |
| QP-006 | Empty `src/api/` and `src/locales/` directories committed to repo | 1 — Dead Code | Low | High | `src/api/`, `src/locales/` | Confirmed |
| QP-007 | `history.json` is empty array stub | 1 — Dead Code | Low | High | `src/data/history.json` | Confirmed |
| QP-008 | `public/mundial-futbol-2026/` empty directory committed | 1 — Dead Code | Low | High | `public/mundial-futbol-2026/` | Confirmed |
| QP-009 | `MANUAL_PRODUCT_MODE: true` hardcoded — all API calls return mock data | 5 — Configuration | High | High | `src/config.js:15` | Confirmed |
| QP-010 | Unused Vite dev plugins (visual-editor, selection-mode) not referenced in config | 1 — Dead Code | Medium | High | `plugins/` | Confirmed |
| QP-011 | 2.4 MB MP4 video in public/images/ without lazy loading or CDN | 3 — Build Output | Medium | Medium | `public/images/no-mas-estres.mp4` | Confirmed |
| QP-012 | `FilterBar.jsx` is fully superseded by ProfilesSelector but still present | 1 — Dead Code | Low | High | `src/components/FilterBar.jsx` | Confirmed |
| QP-013 | Tailwind content paths reference non-existent directories | 5 — Configuration | Low | High | `tailwind.config.js:5-8` | Confirmed |
| QP-014 | `pg` (PostgreSQL) in production dependencies — usage scope unclear | 2 — Dependency Weight | Medium | Medium | `pg` package | Suspected |
| QP-015 | `dotenv` in production dependencies (should be dev) | 2 — Dependency Weight | Low | High | `dotenv` package | Confirmed |
| QP-016 | `node-fetch` in production — Node 18+ includes native fetch | 2 — Dependency Weight | Low | High | `node-fetch` package | Confirmed |
| QP-017 | `@types/*` packages installed with zero TypeScript usage | 2 — Dependency Weight | Low | High | `@types/node`, `@types/react`, `@types/react-dom` | Confirmed |
| QP-018 | No source map configuration for production builds | 3 — Build Output | Medium | Medium | `vite.config.js` | Assumed |
| QP-019 | No bundle size budgets or visualizer tooling | 3 — Build Output | Medium | Medium | `vite.config.js` | Confirmed |
| QP-020 | Duplicate CSS definitions between critical.css and index.css | 1 — Dead Code | Medium | High | `src/critical.css`, `src/index.css` | Confirmed |
| QP-021 | No lazy loading for images beyond first 4 (GiftCard) | 4 — Runtime | Medium | Medium | `src/components/GiftCard.jsx` | Confirmed |
| QP-022 | `telemetry.js` wraps console but TODO stubs for Sentry never implemented | 1 — Dead Code | Low | High | `src/lib/telemetry.js` | Confirmed |
| QP-023 | Debounced client search POST to `/api/search/log` on every query | 4 — Runtime | Medium | High | `src/components/ResultsGrid.jsx:91-108` | Confirmed |
| QP-024 | JPG originals kept after WebP conversion (duplicate storage) | 3 — Build Output | Low | High | `public/images/*.jpg` (18+ files) | Confirmed |
| QP-025 | `data-gifts` chunk (190 KB) includes full catalog — cache-busts on any gift addition | 3 — Build Output | Low | Medium | `vite.config.js` chunk config | Assumed |

### Full Finding Detail (Critical and High)

---

**QP-001: Production debug panel and console.log leakage**
- **Domain:** 3 — Build Output
- **Type:** Build Artifact / Runtime Inefficiency
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `src/lib/cacheDebug.js`, `src/pages/HomePage.jsx:166-785`
- **Status:** Confirmed
- **Evidence:** `cacheDebug.js:30,60,80,86,91` contains unconditional `console.log`, `console.error`, `console.warn` calls. `HomePage.jsx:166` initializes `debugStats` state object with 8 fields on every render. Lines 712–785 render a full debug panel (PAAPI stats, cache contents, retry buttons) gated only by `IS_DEV` — but the state initialization and side-effect hooks are unconditional.
- **Impact:** Console noise in production; debug data structures allocated on every HomePage render; ~250 lines of debug UI code in the main page component even when hidden.
- **Remediation:** Remove or tree-shake `cacheDebug.js` from production bundles. Wrap debug state initialization in `if (import.meta.env.DEV)`. Extract debug panel to a lazy-loaded component or remove entirely.
- **Acceptance Criterion:** No `console.log`/`console.error` from cacheDebug appears in production console. No debug state is allocated in production builds.
- **Effort:** S
- **Rollback Note:** Revert the tree-shaking or conditional import change if debug access is needed in production for troubleshooting.

---

**QP-002: framer-motion (111 KB) used on single marketing page**
- **Domain:** 2 — Dependency Weight
- **Type:** Bloated Dependency
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `framer-motion` (111 KB in vendor-motion chunk), `src/pages/PromotionPage.jsx`
- **Status:** Confirmed
- **Evidence:** Vendor-motion chunk is 111,505 bytes in build output. `PromotionPage.jsx` is the only page importing `framer-motion` (line 2: `import { motion, useReducedMotion } from 'framer-motion'`). The animations used are simple opacity/translate fades and background-position cycling — achievable with CSS transitions or a micro animation library.
- **Impact:** Every user downloads 111 KB for fade-in animations on a single landing page, regardless of whether they visit that page.
- **Remediation:** Replace framer-motion animations on PromotionPage with CSS transitions or `@keyframes` animations. Remove framer-motion dependency entirely. Alternatively, lazy-load PromotionPage's animation code.
- **Acceptance Criterion:** PromotionPage animations work identically without framer-motion. vendor-motion chunk disappears from build output.
- **Effort:** M
- **Rollback Note:** Re-add framer-motion to package.json and restore imports if CSS-only animations are insufficient.

---

**QP-009: MANUAL_PRODUCT_MODE: true hardcoded — all API calls return mock data**
- **Domain:** 5 — Configuration
- **Type:** Configuration Waste
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `src/config.js:15`
- **Status:** Confirmed
- **Evidence:** Line 15: `const manualProductMode = true;` is hardcoded, not driven by environment variable or build flag. `AMAZON_CONFIG.MANUAL_PRODUCT_MODE` is checked throughout `paapi.js`, `HomePage.jsx`, and `ResultsGrid.jsx` to short-circuit real API calls and return mock data with `isMock: true`.
- **Impact:** All PAAPI product data fetches return mock data in every environment (dev and production). Users never see live Amazon pricing, ratings, or availability. The entire real API integration is dead code behind this flag.
- **Remediation:** Drive `MANUAL_PRODUCT_MODE` from `import.meta.env.VITE_MANUAL_PRODUCT_MODE` (Vite env variable) with a production default of `false`. Verify real PAAPI proxy is functional and data flows correctly.
- **Acceptance Criterion:** Setting `VITE_MANUAL_PRODUCT_MODE=false` enables real product data fetching. Mock data only appears when explicitly enabled.
- **Effort:** S
- **Rollback Note:** Restore `const manualProductMode = true` if real API integration is not yet ready.

---

### Medium and Low Findings (Summary)

**QP-003:** 28 tool scripts and 6 unused plugin files in `tools/` and `plugins/` directories inflate repository size and create maintenance overhead. Many tools are one-off migration or audit scripts that no longer serve a function. **Remediation:** Audit `tools/`, archive obsolete scripts, remove unused plugins.

**QP-004:** `src/pages/EclipseAgosto2026Page.jsx` renders `<div className="min-h-[40vh]" />` only. The actual `/eclipse-agosto-2026` page is served statically via `public/eclipse-agosto-2026.html`. The React route is dead code. **Remediation:** Remove the lazy import from `App.jsx` and the component file.

**QP-005:** `cacheDebug.js` contains unconditional production `console.log/error/warn` calls in `getCacheContents()`, `clearCache()`, `getCacheSize()`, `recordCacheHit()`, `recordCacheMiss()` — logging PAAPI cache debug info to production console. **Remediation:** Gate all console calls behind `import.meta.env.DEV` or remove the module from production bundle.

**QP-006:** `src/api/` and `src/locales/` are empty directories committed to git. **Remediation:** Remove empty directories.

**QP-007:** `src/data/history.json` contains `[]` — appears to be an unused stub. **Remediation:** Remove or implement the planned feature.

**QP-008:** `public/mundial-futbol-2026/` is an empty directory. **Remediation:** Remove.

**QP-010:** `plugins/visual-editor/` and `plugins/selection-mode/` contain 6 files but are not referenced in `vite.config.js` or any other config. **Remediation:** Wire them into Vite config or remove.

**QP-011:** `public/images/no-mas-estres.mp4` is 2.4 MB. Referenced in `PromotionPage.jsx:197-201` as `<video>` with `preload="metadata"`. Not served via CDN or compressed. **Remediation:** Compress video, serve via CDN, add poster image optimization, consider lazy loading the video element.

**QP-012:** `src/components/FilterBar.jsx` (294 lines) is not imported by any production route. `ProfilesSelector.jsx` in `HomePage.jsx` fully replaces its functionality. **Remediation:** Remove the file.

**QP-013:** Tailwind content config includes `'./pages/**/*.{js,jsx}'`, `'./components/**/*.{js,jsx}'`, `'./app/**/*.{js,jsx}'` — these directories don't exist at the project root. Only `'./src/**/*.{js,jsx}'` is needed. **Remediation:** Clean up content paths.

**QP-014:** `pg` (PostgreSQL client) in production dependencies. The `migrations/` directory exists but scope of database usage is unclear from source inspection. **Remediation:** Confirm database usage. If unused or only used in server scripts, move to devDependencies.

**QP-015:** `dotenv` is a production dependency but is a dev-time tool. **Remediation:** Move to devDependencies.

**QP-016:** `node-fetch` is a production dependency. Node.js 18+ includes global `fetch`. The project uses `"type": "module"` and targets modern Node. **Remediation:** Replace with native fetch, remove dependency.

**QP-017:** `@types/node`, `@types/react`, `@types/react-dom` are installed in devDependencies but the project has zero TypeScript files (`.ts`/`.tsx`). **Remediation:** Remove unused type packages.

**QP-018:** `vite.config.js` does not explicitly configure `build.sourcemap`. Vite defaults to `false` for production builds, but this should be explicit to prevent accidental source map exposure. **Remediation:** Add `build: { sourcemap: false }` explicitly.

**QP-019:** No bundle visualization (`vite-plugin-visualizer`) or size budgets configured. There is no mechanism to detect bundle size regressions. **Remediation:** Add bundle visualizer in dev, set size budget warnings in CI.

**QP-020:** `critical.css` (631 lines) duplicates ~90% of the CSS rules also present in `index.css` (1099 lines). The critical CSS is inlined at build time but the duplication is a maintenance burden. **Remediation:** Generate critical CSS automatically with a tool like `critters` rather than maintaining a manual duplicate.

**QP-021:** `GiftCard.jsx:100` sets `loading={eager ? 'eager' : 'lazy'}` — only first 4 cards load eagerly. This is reasonable but no IntersectionObserver-based lazy loading beyond that. Consider for further optimization.

**QP-022:** `telemetry.js` has `// TODO: Integrate with Sentry or custom logging API` and `// TODO: Send to analytics` comments. The module wraps `console.log` in production checks but sends data nowhere. **Remediation:** Either implement actual telemetry or remove the module.

**QP-023:** `ResultsGrid.jsx:91-108` sends a POST to `/api/search/log` on every client-side search with a 1.5s debounce. This is a fire-and-forget fetch to a server endpoint for search analytics. If the server doesn't implement this endpoint, these are wasted requests. **Remediation:** Verify the endpoint exists. Gate behind a feature flag if not ready.

**QP-024:** 18+ JPG files remain in `public/images/` alongside their WebP equivalents (e.g., `almohada-viaje.jpg` + `almohada-viaje.webp`). These are not referenced from code if the pipeline auto-converts. **Remediation:** Remove originals after confirming WebP conversion is stable.

**QP-025:** The `data-gifts` chunk (190 KB) changes whenever `gifts.json` is edited, busting the browser cache even when app code hasn't changed. This is by design in the chunk config but worth noting for catalog update frequency.

---

## 3. Dependency Weight Report

| Dependency | Role | Included in Prod Build | Est. Weight | Issue | Recommendation | Breaking Change? |
|---|---|---|---|---|---|---|
| framer-motion | Animation library | Yes | 111 KB (vendor-motion) | Heavy for limited use | Replace with CSS animations | No |
| pg | PostgreSQL client | Yes | ~200 KB | Unclear usage scope | Move to devDeps or confirm usage | No |
| dotenv | Env variable loader | Yes | ~10 KB | Dev-only tool | Move to devDependencies | No |
| node-fetch | HTTP client | Yes | ~30 KB | Native fetch available in Node 18+ | Replace with native fetch | No |
| @types/node | TypeScript types | No (devDep) | — | No TypeScript in project | Remove unused packages | No |
| @types/react | TypeScript types | No (devDep) | — | No TypeScript in project | Remove unused packages | No |
| @types/react-dom | TypeScript types | No (devDep) | — | No TypeScript in project | Remove unused packages | No |
| terser | JS minifier | No (devDep) | — | Not explicitly configured in vite.config | Verify Vite uses it for build | No |
| fuse.js | Fuzzy search | Yes | ~15 KB | Client-side search fallback | Acceptable — has real use | No |
| lucide-react | Icons | Yes | 3.5 KB (vendor-icons) | Well tree-shaken | No action needed | — |
| @radix-ui/* | UI primitives | Yes | 24 KB (vendor-radix) | Used by toast components | No action needed | — |
| i18next + react-i18next | Internationalization | Yes | 49 KB (vendor-i18n) | Only Spanish locale implemented | Acceptable — foundation for multi-lang | — |

**Note:** Package manifests were accessible. Bundle weights are from production build output.

---

## 4. Build and Asset Audit

### Minification and Tree-Shaking
- **Minification:** Vite uses terser for production builds. The `terser` devDependency is present. However, `vite.config.js` does not explicitly set `build.minify` — it defaults to `'esbuild'` in Vite 7, not terser. Verify which minifier is actually active.
- **Tree-shaking:** Rollup handles tree-shaking via static ESM imports. The manual chunk config aids splitting but does not affect tree-shaking.

### Code Splitting and Lazy Loading
- **Good:** All page components are lazy-loaded via `React.lazy()` in `App.jsx`.
- **Good:** Manual chunk separation for vendor libs (framer-motion, Radix, i18n, React, icons, gift data).
- **Opportunity:** `PromotionPage.jsx` imports `framer-motion` eagerly (top-level import in a lazy-loaded page) — the 111 KB motion chunk loads with the page but could be further deferred.
- **Opportunity:** `style-guide.json` (17 KB chunk) is imported by multiple components — confirm it's tree-shaken effectively.

### Asset Optimization
- **Images:** Good WebP conversion pipeline (`compress-images.mjs`). 320px variants generated for most images. JPG originals remain (18+ files).
- **Fonts:** Not subsetted. Web fonts loaded via CSS `@font-face` or Google Fonts — need to verify `font-display` strategy.
- **SVGs:** No SVG optimization pipeline observed. `AmazonMarkIcon.jsx` is an inline SVG component (good), but other SVGs not audited.
- **Video:** `no-mas-estres.mp4` (2.4 MB) in `public/images/` — not compressed, not CDN-served.

### Caching and Cache-Busting
- **Good:** Content-hashed filenames in build output (`name-hash.js` format) enable long-term caching.
- **Good:** Manual chunk separation means catalog updates only bust `data-gifts` chunk, not app code.
- **Missing:** No explicit `Cache-Control` headers configured for static assets in the server or `.htaccess`.

### Artifacts in Source Control
- `dist/` is correctly gitignored.
- `public/images/*.jpg` originals should be removed.
- `tools/` and `plugins/` development artifacts are committed.

### Debug Output and Development Flags
- `cacheDebug.js` logs unconditionally in production.
- `HomePage.jsx` debug panel is conditionally rendered but state is unconditionally allocated.
- `MANUAL_PRODUCT_MODE: true` in `config.js` disables all real API usage.

---

## 5. Runtime Performance Patterns

### High Confidence Findings (from direct code inspection)

1. **Scroll position persistence uses synchronous sessionStorage reads** (`HomePage.jsx:72-75`). The `beforeunload` handler writes scroll position synchronously. Acceptable pattern but worth noting for mobile performance.

2. **Debounced search logging** (`ResultsGrid.jsx:91-108, 228-236`). A POST to `/api/search/log` fires 1.5 seconds after the user stops typing, for every search query. If the server endpoint doesn't exist, these are wasted requests that also add latency on slow networks.

3. **Gift enrichment pipeline runs on every import** (`market-gifts.js:9`). `enrichGiftClassification(enrichGiftCopy(...))` processes all ~110 gifts sequentially. Each gift runs regex-based classification, copy generation, and scoring functions. On a fast dev machine this is negligible, but on low-end mobile devices this could contribute to initial load CPU time.

### Medium Confidence Findings (require profiling confirmation)

4. **Layout thrashing risk in profile sorting** (`profiles.js:507-531`). `getSelectionScore()` accesses `gift.derived` properties and filters `selected` arrays inside a sort comparator — multiple DOM-like operations on data structures. No actual DOM access, so low thrashing risk.

5. **Unbounded cache growth in sessionStorage** (`paapi.js:16`). PAAPI cache entries expire after 24 hours but accumulated sessionStorage could reach the ~5-10 MB browser limit on devices browsing many product pages. Currently low risk given ~110 products.

---

## 6. Suggested Prioritization for Action Planner Import

| Priority | Finding ID(s) | Objective | Effort | Acceptance Criterion | Regression Risk |
|---|---|---|---|---|---|
| Now (High) | QP-009 | Enable real PAAPI product data by driving MANUAL_PRODUCT_MODE from env var | S | Real product data flows when env var is set to false | Low — mock data fallback preserved in dev |
| Now (High) | QP-001 | Remove production debug logging and debug state allocation | S | No console.log from cacheDebug in production; no debug state in prod bundle | Low |
| Next (High) | QP-002 | Replace framer-motion with CSS animations on PromotionPage | M | PromotionPage animations work identically; vendor-motion chunk removed | Low |
| Next (High) | QP-005 | Gate cacheDebug console calls behind DEV flag or tree-shake | S | No cacheDebug console output in production | Low |
| Next (High) | QP-020 | Deduplicate critical.css and index.css | M | critical.css only contains above-fold styles, no duplicate rules with index.css | Low |
| Later (Medium) | QP-003, QP-004, QP-006, QP-007, QP-008, QP-010, QP-012 | Remove dead code: unused tools, empty directories, stub files, unused components | M | 15+ files removed; build unaffected; no regressions in routes | Low |
| Later (Medium) | QP-011 | Optimize video delivery for no-mas-estres.mp4 | S | Video compressed; served via CDN or with proper preload attributes | Low |
| Later (Medium/Low) | QP-013, QP-014, QP-015, QP-016, QP-017, QP-018, QP-019, QP-022, QP-024 | Configuration cleanup: Tailwind paths, dependency audit, sourcemap config, bundle monitoring | M | Tailwind content paths cleaned; unused deps removed; sourcemap config explicit | Low |

---

## 7. Gatekeeper Input: Gate G7 Evidence

| Finding | Severity | Remediation Status |
|---|---|---|
| QP-009 — MANUAL_PRODUCT_MODE hardcoded to true | High | **Open** — requires env-var-driven config change |
| QP-001 — Production debug panel and console.log leakage | High | **Open** — requires tree-shaking path for cacheDebug |

**Gate G7 Verdict: Conditional** — Two High findings are Open with documented acceptance in Now actions.

**To close QP-009:** Drive `manualProductMode` from `import.meta.env.VITE_MANUAL_PRODUCT_MODE` in `src/config.js`. Default to `true` for backward compatibility, switch to `false` when real API is ready.

**To close QP-001:** Either (a) conditionally import `cacheDebug.js` only in dev builds, or (b) wrap all console calls in `import.meta.env.DEV` guards. Remove debug state from production bundle using conditional initialization.

---

## 8. Action Planner Input: Quality and Performance Actions

| Title | Priority | Effort | Owner Profile | Acceptance Criterion | Dependencies |
|---|---|---|---|---|---|
| Drive MANUAL_PRODUCT_MODE from environment variable | Now | S | Full-stack developer | Setting VITE_MANUAL_PRODUCT_MODE=false enables real PAAPI data | None |
| Remove production console.log leakage from cacheDebug | Now | S | Full-stack developer | No cacheDebug console output in production | None |
| Replace framer-motion with CSS animations on PromotionPage | Next | M | Frontend developer | PromotionPage animations work without framer-motion; vendor-motion chunk removed | None |
| Gate cacheDebug console calls behind DEV flag | Next | S | Full-stack developer | No cacheDebug console output in production | None |
| Deduplicate critical.css and index.css | Next | M | Frontend developer | critical.css contains only above-fold styles; no rule duplication | Requires understanding of current inline-CSS build step |
| Remove dead code: stale tools, empty dirs, stub files, orphaned components | Later | M | Full-stack developer | 15+ files removed; no route or build regressions | None |
| Optimize video delivery (no-mas-estres.mp4) | Later | S | Frontend developer | Video compressed and served efficiently | None |
| Clean up configuration: Tailwind paths, unused deps, sourcemap config | Later | M | Full-stack developer | Tailwind content paths correct; unused deps removed; sourcemap config explicit | None |

---

## 9. Assumptions and Unknowns

### What Could Not Be Assessed
- **Live bundle transfer sizes:** Build output was measured from disk. Actual network transfer sizes with gzip/Brotli compression at the server/CDN level could not be verified.
- **Runtime profiling data:** No Chrome DevTools performance traces, Lighthouse reports, or Core Web Vitals field data were available. All runtime findings carry Medium confidence.
- **Server-side code quality:** `server/` directory was inspected but no runtime profiling or dependency analysis was performed for the Node.js server.
- **Database integration:** The `pg` dependency's actual usage scope could not be verified from frontend source alone. Server-side usage may justify the dependency.

### Low-Confidence Findings Requiring Tool-Assisted Confirmation
- **QP-018 (sourcemap config):** Vite defaults to `sourcemap: false` in production builds, but this was not explicitly verified through a production build flag check.
- **QP-021 (image lazy loading):** Confirmed as Medium because the current eager-for-first-4 approach is reasonable. A full IntersectionObserver implementation would be a nice-to-have, not a must-fix.
- **QP-025 (data-gifts chunk caching):** Catalog update frequency is unknown. If gifts.json changes weekly, the chunk caching strategy is optimal. If it changes daily, the chunk size impact is worth addressing.

### Recommended Follow-Up Activities
1. **Bundle analysis:** Run `vite-plugin-visualizer` to get a definitive breakdown of bundle composition and identify unexpected inclusions.
2. **Code coverage audit:** Run a code coverage tool (e.g., `c8` or `nyc` with Vitest) to identify exact lines of dead code once testing infrastructure is in place.
3. **Production build verification:** Do a production build and verify that:
   - No `console.log` statements survive in minified output
   - Source maps are not generated
   - Bundle sizes are consistent with expectations
4. **Lighthouse CI run:** Integrate Lighthouse CI to track performance metrics and catch regressions.
5. **Confirm PAAPI endpoint:** Verify that the `/api/products` proxy endpoint exists and functions correctly before disabling `MANUAL_PRODUCT_MODE`.
