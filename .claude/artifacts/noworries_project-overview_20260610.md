# Project Overview — NoWorries

**Date:** 2026-06-10  
**Mode:** Deep  
**Builder:** AI Assistant  
**Confidence:** High (direct observation of source), Medium (inferred from architectural patterns)

---

## 1. Executive Summary

**NoWorries** (`noworries.gift`) is a Spanish-language gift recommendation platform that curates Amazon products into personalized gift suggestions organized by recipient profile (cook, traveler, mom, etc.) and price range. It uses Amazon affiliate links (`tag=skaldcraft-21`) to generate commission on sales.

**Current maturity:** The project is functional and deployed. Core features (profile-based filtering, homepage dedup, banner campaigns, Amazon affiliate linking, static landing pages) are implemented. The product catalog contains ~110 gifts across 20+ profiles.

**Top 3 issues:**

1. **No test infrastructure** — Zero automated tests across the full stack (React components, data pipeline, server API). Every change risks regressions that must be caught manually.
2. **Duplicate dedup logic** — `profiles.js` and `ResultsGrid.jsx` both implement profile+price range dedup independently, using different strategies. This caused homepage display bugs (newest gifts not appearing) that were only recently fixed.
3. **No formal CI/CD pipeline** — No GitHub Actions or automated quality gates. Build, lint, and deploy are manual processes. No type checking (pure JS, no TypeScript).

---

## 2. Project Map

```
src/                          # Application source
├── components/               # UI components (GiftCard, ResultsGrid, Header, Footer, etc.)
├── data/                     # Product catalog (gifts.json, secondary-gifts-es.json, banner-schedule.js)
├── hooks/                    # React hooks (useGifts, useGiftFilters, use-toast)
├── i18n/                     # Internationalization (Spanish locale)
├── lib/                      # Business logic (profiles.js, giftCopy.js, giftClassification.js)
├── pages/                    # Route pages (HomePage, ProfilePage, EclipseAgosto2026Page, etc.)
├── utils/                    # Utilities (getImageUrl.js)
├── App.jsx                   # Router configuration
├── main.jsx                  # Entry point
├── config.js                 # Amazon PAAPI config per market
├── critical.css              # Critical CSS inlined at build time

server/                       # Production Express server
├── static-server.js          # Static file serving
├── api-proxy.js              # API proxy (Amazon PAAPI)
├── amazon-api.js             # Amazon API integration
├── ping-only.js              # Health check

tools/                        # Build & data management scripts (28 files)
├── compress-images.mjs       # Image compression (run prebuild)
├── postbuild-copy-static.mjs # Copies .htaccess + static pages to dist/
├── rewrite-gifts-copy.js     # Gift copy rewriting
├── promote-secondary-gifts.js # Promotes gifts from secondary to primary
├── ... (24 more)

plugins/                      # Vite dev plugins
├── visual-editor/            # Inline editing UI
├── selection-mode/           # Selection mode
├── vite-plugin-iframe-route-restoration.js

public/                       # Static assets
├── images/                   # Product images (24 WebP files)
├── .htaccess                 # Apache rewrite rules
├── eclipse-agosto-2026.html  # Static landing page (eclipse event)

cloudflare-worker/            # Cloudflare Worker (language redirect)
wrangler.jsonc                # CF Workers config
```

---

## 3. How the System Works

### Primary Flow: Gift Discovery

1. User lands on homepage → `HomePage.jsx` renders
2. `useGifts()` hook loads `gifts.json` via dynamic import in `market-gifts.js`
3. Each gift is enriched: `enrichGiftCopy()` (auto-generates justification/why_it_works if missing) + `enrichGiftClassification()` (computes gift_type, profile, risk_level, etc.)
4. `getSortedUniqueGifts()` deduplicates: by ASIN first, then by profile+price range (keeps highest index = newest addition)
5. `ResultsGrid.jsx` applies user filters (budget, profile, tier) and — for landing view — re-deduplicates by profile+price range (now fixed to keep newest)
6. Amazon product data is fetched on-demand via PAAPI (`lib/paapi.js`) for product details (price, rating, availability)
7. User clicks "Ver en Amazon" → navigates to `amazon.es/dp/{ASIN}/?tag=skaldcraft-21` (affiliate link)

### Secondary Flow: Static Landing Pages

- `/eclipse-agosto-2026` serves a standalone HTML page via `.htaccess` rewrite (production) or Vite plugin (dev)
- Static pages bypass the React SPA entirely

### Campaing Banners

- `banner-schedule.js` defines date-based campaigns (Fin de curso, Navidad, etc.)
- `filterGiftsForBanner()` in `banner-filter.js` selects gifts matching campaign filters
- System supports profile relaxation and price expansion to ensure minimum results

### Data Pipeline

- Primary catalog: `src/data/gifts.json` (~110 gifts, manually curated)
- Secondary catalog: `src/data/secondary-gifts-es.json` (warehouse for unpromoted gifts)
- `manage.js promote/demote` moves gifts between primary and secondary
- Build scripts (`compress-images.mjs`, `postbuild-copy-static.mjs`) run on each build

---

## 4. Capability Matrix

| Capability | Status | Confidence | Key Dependencies | Notes |
|---|---|---|---|---|
| Gift catalog management | Implemented | High | gifts.json, manage.js | Manual JSON editing. No UI for catalog management. |
| Profile-based filtering | Implemented | High | profiles.js, ResultsGrid.jsx | 20+ profiles defined. Dedup was recently fixed. |
| Price range filtering | Implemented | High | ResultsGrid.jsx | 4 ranges: under15, 15-35, 35-70, 70-150 |
| Amazon affiliate linking | Implemented | High | market-gifts.js, config.js | tag=skaldcraft-21 for ES marketplace |
| Campaing banners | Implemented | High | banner-schedule.js, banner-filter.js | Date-based auto-rotating campaigns |
| Search (client-side) | Implemented | Medium | ResultsGrid.jsx (fuse.js) | Tier A (strict AND) + Tier B (broad) |
| Search (server-side) | Implemented | Medium | server/api-proxy.js, lib/paapi.js | For Amazon PAAPI results |
| Product images | Implemented | High | compress-images.mjs | Auto-convert to WebP on build |
| Static landing pages | Implemented | High | .htaccess, Vite plugin, postbuild | eclipse-agosto-2026 |
| Internationalization | Partial | Medium | i18next, es-ES.json | Only Spanish implemented. English config exists but no translations. |
| AI Discoverability (AEO/GEO/E-E-A-T) | Partial | Low | content-seo-briefs.js, seo-routes.js | SEO routes defined. No structured data for AI crawlers beyond basic schema. No robots.txt configuration for AI bots. |
| Code Quality and Performance | Partial | Medium | Build config, compress-images.mjs | Asset compression exists. No code splitting audit, no dead code analysis, no bundle size monitoring. |
| Testing | Missing | High | — | Zero test files. No test framework. |
| TypeScript | Not used | High | — | Pure JS/JSX. |
| CI/CD pipeline | Missing | High | — | No automated pipelines. Manual build + deploy. |
| Database integration | Partial | Medium | pg, migrations/ | PostgreSQL integration exists but usage scope unclear. |

---

## 5. Dependency and Operations Posture

### Build Pipeline
- `npm run build` runs: compress-images → Vite build → copy static files
- No linting or type checking in build pipeline
- No bundle analysis or size budgets

### Deployment Model
- Cloudflare Worker for language redirect (`noworries-lang-redirect`)
- Static files hosted on Apache (`.htaccess` rules for SPA fallback + static pages)
- Production server: Express.js (`server/static-server.js`) as alternative deployment
- No Docker containerization

### Dependencies
- **Frontend:** React 18, Vite 7, Tailwind CSS 3, Radix UI, Framer Motion, i18next, react-router-dom 7
- **Backend:** Express 4, compression, cors, express-rate-limit
- **Data:** PostgreSQL (pg), Amazon PAAPI
- **AI:** Google Generative AI (Gemini)
- **Dev:** ESLint 8 (flat config), sharp (image processing)

### Observability
- No monitoring, logging framework, or error tracking (e.g., Sentry)
- No uptime monitoring beyond the ping-only endpoint
- No performance metrics collection

### Maintenance Signals
- 31 production dependencies, 16 dev dependencies
- `package-lock.json` present (deterministic installs)
- `.nvmrc` specifies Node version
- No license, no description, no author in package.json
- No stale dependency analysis available

---

## 6. Risk Register

| Severity | Finding | Operational Impact | Evidence | Confidence |
|---|---|---|---|---|
| **High** | No automated tests | Every change risks regressions. Manual testing only. Currently no safety net. | No test files, no test framework, no test scripts in package.json | High |
| **High** | No CI/CD pipeline | No quality gates. Builds, linting, and deploys are manual. Human error risk. | No .github/workflows/, no automated build scripts | High |
| **High** | Duplicate dedup logic existed between profiles.js and ResultsGrid.jsx | Caused homepage to show stale products instead of newest ones. Recently fixed but pattern could recur. | Fixed in session 2026-06-10; code history shows two independent implementations | High |
| **Medium** | No TypeScript | Runtime type errors possible. IDE support limited. Refactoring risk elevated. | Zero .ts/.tsx files; @types/* installed but unused | High |
| **Medium** | No bundle size monitoring | Asset bloat can grow unnoticed. images/ directory at 24 files but no size budget. | No bundle analysis tools, no size budgets in config | Medium |
| **Medium** | Manual catalog management | gifts.json edited directly. No validation on add. Risk of malformed entries. | No schema validation, no catalog management UI | High |
| **Medium** | No error tracking/monitoring | Production errors are invisible. No alerting. | No Sentry, DataDog, or similar integration | High |
| **Medium** | Limited AI Discoverability | No robots.txt for AI bots, no structured data for AEO/GEO beyond basic Organization schema. | Only basic schema.org in Helmet; no AI bot rules | Medium |
| **Low** | No license file | Legal ambiguity for reuse or contribution. | package.json lacks license field | High |
| **Low** | No package description or author | Project metadata incomplete. | package.json: no description, no author, no repository | High |

---

## 7. Prioritized Recommendations

| Timeline | Recommendation | Expected Impact | Direction | Effort |
|---|---|---|---|---|
| **Quick win** | Add robots.txt with AI bot rules | Improves AI Discoverability; controls crawler budget | Add `public/robots.txt` with rules for GPTBot, ClaudeBot, PerplexityBot | S |
| **Quick win** | Add npm test script + basic smoke test | Foundation for test infrastructure | Install Vitest, add `src/main.test.jsx` that renders App | S |
| **Quick win** | Add package.json metadata (license, description, author) | Legal clarity, project professionalism | Edit package.json | S |
| **Near-term** | Remove duplicate dedup — unify in profiles.js only | Eliminates risk of future divergence between ResultsGrid and profiles.js | Refactor ResultsGrid to consume `getSortedUniqueGifts` result for landing view, remove inline dedup | M |
| **Near-term** | Add bundle visualization + size budget | Prevents asset bloat; surfaces optimization opportunities | Add `vite-plugin-visualizer`, set size budgets in vite.config.js | M |
| **Near-term** | Add GitHub Actions CI (lint + build + test gate) | Automated quality assurance; catches errors before deploy | Create `.github/workflows/ci.yml` with lint, build, test steps | M |
| **Near-term** | Implement structured data for AI engines | Improves AEO/GEO readiness; increases discoverability via AI search | Add FAQ schema, Product schema, BreadcrumbList schema | M |
| **Strategic** | Migrate to TypeScript | Eliminates entire class of runtime errors; improves DX and refactoring safety | Incremental migration: add tsconfig, rename files, fix types | XL |
| **Strategic** | Add error monitoring (Sentry) | Visibility into production errors; faster incident response | Install @sentry/react, configure DSN, test capture | S |

---

## 8. Transition Readiness

### Well-Documented Components
- Data enrichment pipeline (`market-gifts.js`, `giftCopy.js`, `giftClassification.js`) is cleanly separated
- Profile system (`profiles.js`) has clear ID-to-profile mapping and display labels
- Banner campaign system flexible and well-structured
- Build scripts organized under `tools/`

### Gaps to Close Before Handoff
- No test suite to validate a receiving builder's changes
- No CI/CD to catch integration errors
- Catalog management is purely manual (gifts.json editing)
- No deployment runbook beyond `DEPLOYMENT.md`

### Minimum Next Steps for Receiving Builder
1. Add test infrastructure (Vitest + first smoke test)
2. Set up CI (GitHub Actions with lint + build)
3. Run the project locally (`npm run dev`) via the Vite dev server
4. Familiarize with the gift data model in `src/data/gifts.json`

---

## 9. Assumptions and Unknowns

- **PostgreSQL usage:** The `pg` dependency and `migrations/` directory suggest database integration, but the extent is unclear from source inspection. The PAAPI proxy may use it for caching.
- **Astrea/handoff files:** Several `noworries_*.md` files exist in root (security-review, action-planner, etc.) suggesting prior workflow runs — these are previous artifacts, not current state.
- **Content strategy:** The `content-seo-briefs.js` file suggests structured SEO content, but the relationship to the gift catalog is not fully mapped.
- **Revenue model:** Affiliate commissions are assumed based on the tag configuration. No revenue tracking or analytics was observed.
- **Multi-market support:** US market exists in config (`tag=noworriesgift-20`, `www.amazon.com`) but no English locale translations found beyond config.
- **Build output:** `dist/` contains the production build; `_headers` and `.htaccess` are copied there automatically.
