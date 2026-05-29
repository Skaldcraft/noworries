# Project Overview: NoWorries (noworries.gift)

**Date:** 2026-05-29  
**Mode:** Deep  
**Confidence:** High  

---

## 1. Executive Summary

NoWorries is a pre-publication bilingual (es/en) gift recommendation SPA targeting the Spanish market. Users filter gifts by recipient profile (24 profiles across 3 tiers) and budget range (4 ranges: under15 to 70-150). The app is backed by the Amazon Product Advertising API 5.0 for live pricing and availability but degrades gracefully to local fallback data. A PostgreSQL full-text search engine powers server-side search, suggestions, and analytics.

The project is functionally complete and well-architected but remains in **pre-publication state**: both the Amazon PA API and PostgreSQL are unconfigured in production, meaning the app runs entirely on mock/fallback data. The English site variant (`en.noworries.gift`) loads identical Spanish content for both locales, making it effectively non-functional. No automated tests exist.

**Top 3 issues:**
1. **Amazon PA API not configured in production** — all product data is mock/fallback; no live pricing, availability, or images from Amazon.
2. **PostgreSQL not configured in production** — full-text search, suggestions, search analytics, and insights endpoints all return 503.
3. **English locale is non-functional** — both `en` and `es` locale keys load the same `es-ES.json` translation; `en.noworries.gift` cannot serve English content.

---

## 2. Project Map

### Major Modules

| Module | Path | Responsibility |
|---|---|---|
| **React SPA** | `src/` | 12 pages, 17+ components, gift classification engine, PA API client, i18n, routing |
| **Express Server (Full)** | `server/static-server.js` | Static file serving, PostgreSQL search endpoints, sitemap generation, Amazon PA API proxy, SPA fallback, rate limiting, security headers |
| **Express Server (Proxy)** | `server/api-proxy.js` | Lightweight variant: static serving + sitemap + SPA fallback |
| **Express Server (Ping)** | `server/ping-only.js` | Minimal health-check endpoints only |
| **Amazon PA API** | `server/amazon-api.js` | AWS SigV4-signed proxy to Product Advertising API 5.0 |
| **PostgreSQL Migrations** | `migrations/` | 7 migration files: gifts table, keywords/synonyms, search indexes, functions, search logs |
| **Data Layer** | `src/data/` | Primary catalog (`gifts.json`), staging catalog (`secondary-gifts-es.json`), enrichment layer (`market-gifts.js`), themed products |
| **Tools** | `tools/` | 28 utility scripts: image compression, CSV loading, content management, gift sorting, DB testing |
| **Plugins** | `plugins/` | Custom Vite plugins: selection mode, visual editor, iframe route restoration |
| **Public Assets** | `public/` | `robots.txt`, `sitemap.xml`, `_redirects`, `.htaccess`, product images, theme assets |

### Architecture Shape

```
Browser → Vite Dev Server (dev) / Express Server (production)
           ├── Static SPA (React + Tailwind + Framer Motion)
           ├── /api/products → Amazon PA API proxy (SigV4)
           ├── /api/gifts/search → PostgreSQL FTS
           ├── /api/gifts/suggest → PostgreSQL synonym/query suggestions
           ├── /api/search/insights → Search analytics
           ├── /sitemap.xml → Dynamic sitemap
           └── SPA fallback (*) → index.html
```

### External Integrations

- **Amazon PA API 5.0** — Product lookup (pricing, availability, images) via AWS SigV4
- **PostgreSQL** — Full-text search, keyword/synonym matching, search logging
- **Cookiebot** — GDPR cookie consent management
- **Gainsight POC** — Local-only dev analytics tracker
- **Google Fonts** — Inter, Outfit, Playfair Display, Montserrat (non-render-blocking)

---

## 3. How the System Works

### Primary Workflow: Browsing Gifts

1. User lands on `HomePage.jsx` → `ProfilesSelector` shows 24 profiles grouped by tier (person/personality/occasion)
2. User selects profile + budget range → `FilterBar` updates URL params
3. `ResultsGrid` reads `gifts.json` via `getMarketGifts()` (enriched with classification, copy, affiliate URLs)
4. Each gift card requests live data from PA API via `fetchProductData()` → falls back to local data if API returns 503
5. Clicking a gift → `ProductDetailPage` with deep PA API enrichment

### Secondary Workflow: Search

1. User types query → `GET /api/gifts/search?q=...` → PostgreSQL with:
   - Synonym expansion (`searchSynonyms.js`)
   - Profile inference from query terms
   - Combined ts_rank (78%) + trigram similarity (17%) + profile boost (5%)
   - Deduplication by ASIN
2. Suggestions via `GET /api/gifts/suggest` → keyword + synonym + popular query matching

### Failure Paths

- **PA API credentials missing** → 503 response → frontend `makeFallback()` returns mock data with affiliate URLs
- **PostgreSQL unavailable** → `dbHealthy` flag → endpoints return 503 → frontend handles gracefully
- **Database pool idle error** → `dbHealthy = false` → auto-recovers after 5s timeout
- **Uncaught exceptions** → global handlers log + keep process alive (no PM2 on Hostinger)

---

## 4. Capability Matrix

| Capability | Status | Confidence | Key Dependencies | Notes |
|---|---|---|---|---|
| Gift browsing by profile + budget | Implemented | High | `gifts.json`, `profiles.js`, `market-gifts.js` | 24 profiles × 4 ranges, editorial slot system |
| Amazon PA API live data | Partial | High | `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY` | Not configured in production; runs in `MANUAL_PRODUCT_MODE` |
| PostgreSQL full-text search | Partial | High | PostgreSQL, 7 migration files | Not configured in production; returns 503 |
| Search suggestions | Partial | High | PostgreSQL + synonyms table | Same DB dependency |
| Search analytics / insights | Partial | High | `search_logs` table + `/api/search/insights` | Same DB dependency |
| Bilingual (es/en) | Missing | High | `i18n/es-ES.json` (only file) | Both locales load identical Spanish content |
| SEO / Open Graph | Implemented | High | `react-helmet`, per-page meta, LD+JSON | Strong: canonical, OG, schema.org, sitemap |
| Cookie consent (GDPR) | Implemented | High | Cookiebot | Configured with Cookiebot CMP |
| Image optimization | Implemented | High | `compress-images.mjs`, WebP with srcset | 320×320 and 480×480 variants, ~38% savings |
| Image caching / CDN | Missing | High | No CDN configured | Images served from same origin |
| Automated testing | Missing | High | No test framework or test files | Zero tests across entire project |
| CI/CD pipeline | Partial | High | GitHub, Hostinger hPanel | Manual deploy via git pull; no CI runner configured |
| Monitoring / alerting | Missing | High | None in production | No error tracking, uptime monitoring, or logging service |
| Rate limiting | Implemented | High | `express-rate-limit` | Per-endpoint: 900/60s for search, 300/60s for logs, PA API at 10/s |
| Security headers | Implemented | High | CSP, HSTS, X-Frame-Options, etc. | Comprehensive: CSP with Cookiebot/GA whitelist |
| AI Discoverability (AEO/GEO/E-E-A-T) | Partial | Medium | `robots.txt`, LD+JSON, react-helmet | robots.txt allows all bots. LD+JSON for WebSite + Organization. No explicit AI bot rules, no FAQ/HowTo schema, no author credentials. E-E-A-T: Ownership documented (Ángel González Palenzuela) but no author bios, credentials page, or external citations visible. |

---

## 5. Dependency and Operations Posture

### Build Pipeline
```
npm run lint       → ESLint (.jsx/.js only, relaxed config)
npm run prebuild   → compress-images.mjs (Sharp-based WebP generation)
npm run build      → Vite 7.3.1 with manual chunking (6 vendor chunks + data)
npm run postbuild  → postbuild-copy-static.mjs (mirrors public/ to dist/)
npm run start      → node server/static-server.js
```

**Build status:** Last build log shows only `building client environment for production...` with no completion — likely interrupted. Current `dist/` may be stale.

### Deployment Model
- Hostinger shared hosting (Node.js + nginx reverse proxy)
- No process manager (PM2/systemd) — crash = downtime until manual restart from hPanel
- Global `uncaughtException`/`unhandledRejection` handlers keep process alive as safety net
- Environment variables set via Hostinger hPanel (not `.env`)
- Manual rollout: git pull + npm ci + npm build + hPanel restart

### Observability
- No error tracking (Sentry, etc.)
- No structured logging
- No uptime monitoring
- Search logs stored in PostgreSQL (not accessible in current state)
- `telemetry.js` exists client-side but appears minimal

### Maintenance Signals
- **Stale files at repo root:** `DataMashup.zip`, `tmp_excel_analysis.zip`, `tmp_excel_extracted/`, `tmp_mashup_extracted/`, `regalos_sin_estres.html`, `item1_utf8.xml`, `analysis_results.txt` — likely leftover from data import/migration and should be cleaned
- **`.version` file:** Tracks version `26` but no automated versioning pipeline
- **`recovered_secondary.json`:** Referenced in README as backup, may be stale
- **`history.json`:** Change history file exists but not validated for completeness

---

## 6. Risk Register

| Severity | Finding | Operational Impact | Evidence | Confidence |
|---|---|---|---|---|
| **Critical** | Amazon PA API credentials not configured in production | All product pricing, availability, and images are mock/fallback; affiliate revenue impossible | `server/amazon-api.js:127` returns 503 when env vars missing; `AMAZON_ACCESS_KEY` and `AMAZON_SECRET_KEY` not in Hostinger docs as configured | High |
| **Critical** | PostgreSQL not configured in production | Full-text search, suggestions, search analytics, and insights all return 503 | `server/static-server.js:37-44` warns about missing DB env vars; `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` not configured | High |
| **High** | English locale (`en.noworries.gift`) non-functional | English subdomain serves Spanish content; international audience cannot use the site | `src/i18n/index.js` loads `es-ES.json` for both `en` and `es` locales; no `en-US.json` file exists | High |
| **High** | No automated tests | Regressions cannot be caught before deployment; no safety net for refactoring | No test framework in `package.json`, no test files anywhere in project | High |
| **High** | No production monitoring or error tracking | Failures invisible until user reports; no diagnostics data for incident response | No Sentry/Datadog/NewRelic dependency; no logging service configured | High |
| **Medium** | Build output log shows incomplete build | `dist/` may contain stale/partial build; production deploy may serve broken bundles | `build_output.log` only shows Vite starting — no completion or error lines | High |
| **Medium** | Stale data/import artifacts at repo root | Repository clutter; risk of accidentally deploying temp files | `DataMashup.zip`, `tmp_*`, `regalos_sin_estres.html`, `item1_utf8.xml` at root | High |
| **Medium** | No image CDN or caching layer | Product images served from app origin; no edge caching for global performance | All images served from same origin; no CDN config in `app-config.js` or deployment docs | High |
| **Medium** | Server uses insecure default DB credentials in fallback path | Local dev default `PGPASSWORD=postgres` could be accidentally deployed | `server/static-server.js:67` defaults to `postgres`; startup warning exists but does not prevent startup | High |
| **Medium** | No explicit AI bot crawlability in robots.txt | GPTBot, ClaudeBot, PerplexityBot allowed by default (`Allow: /`) but no explicit rules; risk of unknown AI crawler behavior | `public/robots.txt` has blanket `Allow: /` with no AI bot user-agent rules | High |
| **Low** | English locale host `en.noworries.gift` referenced in deployment docs as "future" | Partial deployment docs may cause premature exposure | `DEPLOYMENT.md:111` says "remains a future host and should not be exposed publicly" | High |
| **Low** | No FAQ/how-to structured data for AEO eligibility | Reduced chance of being featured in Google AI Overviews / answer surfaces | Only `WebSite` and `Organization` schema types present; no `FAQPage`, `HowTo`, `Speakable` schema | High |

---

## 7. Prioritized Recommendations

| Timeline | Recommendation | Expected Impact | Direction | Effort |
|---|---|---|---|---|
| **Quick win** | Remove stale temp files from repo root (`DataMashup.zip`, `tmp_*`, etc.) | Clean repo; reduce deploy risk | `git rm` or `.gitignore` cleanup | S |
| **Quick win** | Complete a production build and confirm `dist/` is healthy | Ensure deploy readiness | `npm run build` and verify output | S |
| **Quick win** | Add AI bot user-agent rules to `robots.txt` (GPTBot, ClaudeBot, PerplexityBot, etc.) | Clear AI discoverability posture; prevent accidental blocking | Explicit `Allow:` or `Disallow:` directives for known AI crawlers | S |
| **Quick win** | Add `FAQPage` or `HowTo` structured data to relevant pages | Improve AEO eligibility and snippet surfaces | Add LD+JSON block for profiles/content pages | S |
| **Near-term** | Configure Amazon PA API credentials in Hostinger hPanel | Enable live pricing, availability, and images; unlock affiliate revenue | Set env vars; verify 503 resolves to 200 with real PA API data | S |
| **Near-term** | Configure PostgreSQL in Hostinger and run all 7 migration files | Enable search, suggestions, analytics, and insights | Set DB env vars; run migration scripts; verify search endpoints | M |
| **Near-term** | Add automated test framework and smoke tests | Detect regressions; enable confident refactoring | Choose framework (Vitest recommended per Vite stack); write tests for core flows | M |
| **Near-term** | Add error monitoring (Sentry or equivalent) | Visible failure diagnostics; faster incident response | Add Sentry dependency; configure DSN; test error capture | S |
| **Near-term** | Clean up stale data files and commit cleanup | Maintainable repo; clear data lineage | Remove temp files; audit `recovered_secondary.json` and `history.json` | S |
| **Strategic** | Implement proper English locale with translations | Enable international audience; fulfill `en.noworries.gift` | Create `en-US.json`; translate UI strings; verify full flow | L |
| **Strategic** | Implement CI/CD pipeline (GitHub Actions) | Automated builds, linting, testing, and deployment | Set up GHA workflow for test → lint → build → deploy | M |
| **Strategic** | Add image CDN (Cloudinary, Cloudflare Images, or similar) | Improve image load times globally; reduce origin bandwidth | Choose provider; migrate image serving; verify performance | M |

---

## 8. Transition Readiness

### Reusable and Well-Documented
- Deployment guide (`DEPLOYMENT.md`) is thorough and actionable
- Configuration single-source-of-truth via `app-config.js`
- 3 server variants for different deployment needs (full/proxy/ping)
- Manual chunking strategy for optimized caching
- Complete PostgreSQL migration set (7 files)
- 28 well-organized utility scripts in `tools/`

### Gaps to Close Before Handoff
- Amazon PA API and PostgreSQL must be configured — core features are non-functional without them
- Production build must be verified end-to-end
- English locale is essentially placeholder content

### Minimum Next Steps for Receiving Builder
1. Set environment variables in Hostinger hPanel (DB + Amazon API)
2. Run database migrations against production PostgreSQL
3. Complete production build and deploy
4. Verify search endpoints, PA API proxy, and all routes respond correctly
5. Review and clean up stale repository artifacts

---

## 9. Assumptions and Unknowns

| Assumption | Impact if Wrong | Confidence |
|---|---|---|
| `dist/` content is stale (build log was truncated) | May deploy broken bundles; requires fresh build | Medium |
| `gifts.json` data quality is production-ready | Incorrect product data would ship to users | High (appears curated) |
| No secrets are committed in git history | Hardcoded keys would be exposed | Low (not verified — `.env` is in `.gitignore`) |
| Hostinger Node.js hosting supports the full Express server | May need to use `api-proxy.js` instead of `static-server.js` | Medium |
| The Gainsight POC script in `index.html` is local-only | Would fire in production if deployed with that code | High (gated by `localhost` check) |
| Build output directory `dist/` matches what is listed | Missing or extra files would affect deployment | Medium |

**What could not be assessed:**
- Actual PA API credentials existence or validity
- PostgreSQL database availability or schema state
- Hostinger hosting environment specifics (Node version, nginx config, resource limits)
- Content quality / completeness of `gifts.json` catalog
- Whether any secrets are hardcoded in committed files
- Actual production domain DNS configuration
- Search Console or analytics data (no access)
- SSL/TLS certificate status for domain variants
