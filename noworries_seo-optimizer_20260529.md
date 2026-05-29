# Post-Delivery SEO & Discoverability Optimizer: NoWorries

**Mode:** Full  
**Date:** 2026-05-29  
**Source:** Handoff Package v1.0 (`noworries_handoff-package_v1.0_20260529.md`)  
**Upstream AEO/GEO findings:** Project Overview Capability Matrix (AI Discoverability: Partial), Risk Register PO-006 (Low), Action Planner ACT-006R  
**Gatekeeper decision:** Conditional — recommendations flagged where dependent on unresolved mandatory conditions.

---

## 1. SEO and Discoverability Executive Summary

**Project type:** Public website (gift recommendation SPA) — Full mode applicable.  
**Applicable domain languages:** Spanish (es) primary; English (en) future.

**AEO/GEO maturity snapshot:** DRAFT. The project has strong SEO fundamentals but minimal AI discoverability readiness. Schema.org markup covers only `WebSite` and `Organization` types — no `FAQPage`, `HowTo`, `Article`, `Speakable`, or `Person` schemas. Robots.txt allows all crawlers (including known AI bots) but with no explicit directives — good for access, but not optimized for AI citation surface relevance. E-E-A-T signals are limited to the legal page owner disclosure; no author bios, credentials page, or expert citations exist.

**Top 3 findings with highest expected impact:**
1. **Missing structured data for answer surfaces** — Adding FAQPage and HowTo schema to profile pages would directly enable Google AI Overview eligibility for gift recommendation queries.
2. **No explicit AI bot crawlability policy** — While all bots are currently allowed, having explicit rules for GPTBot, ClaudeBot, PerplexityBot signals readiness and prevents accidental blocking during future config changes.
3. **E-E-A-T signals underdeveloped** — Named owner (Ángel González Palenzuela) with NIF and address exists only on Aviso Legal page. No author pages, credentials, or external citation references — critical for competitive gift recommendation queries.

**Overall discoverability maturity snapshot:** FOUNDATIONAL. Technical SEO is solid (canonical URLs, sitemap, meta tags, performance optimizations). AI discoverability and authority signals need significant development.

**Confidence level:** High (source code fully accessible; live site behavior assumed consistent).

**What was not assessed:** Google Search Console data (no access), GA4 analytics, actual ranking positions, competitor SEO analysis, backlink profile.

---

## 2. Baseline Signals and Evidence

### Data Sources Consulted
- Live site source code (HTML, JSX, server code)
- Source configuration (`app-config.js`, `vite.config.js`, `public/robots.txt`)
- Page-level SEO setup (`src/lib/seo-routes.js`, per-page meta via `react-helmet`)
- Content structure (`src/i18n/locales/es-ES.json`, profile labels, meta descriptions)
- Schema.org LD+JSON in `index.html`

### Current Observable Signals

| Signal | Status | Detail |
|---|---|---|
| Indexability | ✅ Good | `Allow: *` in robots.txt, sitemap.xml served at `GET /sitemap.xml` |
| AI bot crawlability | ⚠️ Partial | Allowed by default (`Allow: *`), but no explicit GPTBot/ClaudeBot/PerplexityBot rules (see ACT-006R) |
| Sitemap | ✅ Good | Dynamic sitemap from `seo-routes.js` covering all static paths + profile + product pages |
| Canonical URLs | ✅ Good | Per-page via react-helmet and root LD+JSON |
| Open Graph | ✅ Good | `og:type`, `og:site_name`, `og:title`, `og:description`, `og:url`, `og:locale` in base template + per-page overrides |
| Twitter Cards | ✅ Basic | `summary` card type with title + description |
| Schema.org markup | ⚠️ Partial | Only `WebSite` and `Organization` types. Missing: `FAQPage`, `HowTo`, `Article`, `BreadcrumbList`, `Person`, `Speakable` |
| Meta descriptions | ✅ Good | Per-profile meta descriptions in `profiles.js:94-160+` — descriptive, keyword-rich, under 160 chars |
| Header structure | ⚠️ Partial | Pages use header tags but no systematic H1/H2 audit performed |
| Content freshness | ❌ Not verifiable | No last-updated dates on content pages |
| HTTPS enforcement | ✅ Good | 301 redirect from HTTP → HTTPS, HSTS `max-age=31536000; includeSubDomains` |

### AI Overviews and AI Referral Tracking

| Signal | Status |
|---|---|
| AI Overview impression tracking | ❌ Not tracked — GSC does not consistently surface AI Overview data |
| AI referral traffic (ChatGPT, Perplexity) | ❌ Not tracked — no AI source detection in analytics setup |
| AI citation surface readiness | ⚠️ Partial — content is open-access, no paywalls, but lacks structured data for AI extraction |

### Internal Discoverability Signals

| Signal | Status |
|---|---|
| Taxonomy consistency | ✅ Good — 24 profiles with clear display order, tier grouping, and emoji labels |
| Cross-linking | ⚠️ Partial — profiles link to gift cards; no cross-profile content linking |
| Search index coverage | ❌ Not verifiable — PostgreSQL search not live in current state |
| Content naming conventions | ✅ Good — URL slugs consistent, descriptive, Spanish-appropriate |

---

## 3. Domain-by-Domain Findings

### Domain 1 — Technical SEO

**Status:** Foundational. Core infrastructure present but gaps in AI-specific handling.

**Findings (priority order):**

**SEO-001: Missing explicit AI bot crawlability rules (Now)**
- **Domain:** Technical SEO
- **Impact:** 4
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** `public/robots.txt` only has `User-agent: * Allow: /`. No directives for GPTBot, ClaudeBot, PerplexityBot, GoogleOther, or other known AI crawlers.
- **Recommendation:** Add explicit `User-agent` directives for known AI crawlers. Recommend `Allow: /` for all (do not block). This is already planned as ACT-006R in the execution plan.
- **Owner Profile:** Documentation Lead
- **Acceptance Criterion:** robots.txt contains `User-agent: GPTBot`, `ClaudeBot`, `PerplexityBot`, `GoogleOther` — all with `Allow: /`.

**SEO-002: Limited structured data for answer surfaces (Now)**
- **Domain:** Technical SEO
- **Impact:** 5
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** Only `WebSite` and `Organization` schema types present. No `FAQPage`, `HowTo`, `BreadcrumbList`, `Article`, `Speakable`, or `Person` types. This limits eligibility for Google AI Overviews and other AI answer surfaces.
- **Recommendation:** Add `FAQPage` schema to profile pages (each FAQ maps to a profile's `profileSEOTitles` and `profileMetaDescriptions`). Add `BreadcrumbList` to all pages. Add `HowTo` schema to the `/como-funciona` page. This is partially covered by ACT-006R.
- **Owner Profile:** Documentation Lead
- **Acceptance Criterion:** At least 3 pages have new schema types (FAQPage, BreadcrumbList) that validate on Schema.org Rich Results Test.

**SEO-003: No structured data for gifting-specific surfaces (Next)**
- **Domain:** Technical SEO
- **Impact:** 3
- **Effort:** M
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** Google supports specialized structured data for product recommendations and reviews. Current schema markup is generic.
- **Recommendation:** Explore `Product` schema for individual gifts (with price, availability, aggregate rating). Consider `Recommendation` or `Review` snippets if editorial reviews exist.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Product pages include `Product` structured data with name, price, and availability.

### Domain 2 — AEO and GEO Readiness

**Status:** Minimal. Content is written for human readers but not optimized for AI answer extraction.

**SEO-004: Content not structured for direct answer extraction (Next)**
- **Domain:** AEO/GEO Readiness
- **Impact:** 4
- **Effort:** M
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** Profile pages contain descriptive content (`profileMetaDescriptions`) but no question-answer pairs, definitional passages, or concise answer blocks that AI engines can extract.
- **Recommendation:** Add a structured "Preguntas frecuentes" (FAQ) section to each profile page. Each FAQ entry should be a concise (<50 word) answer to a common gift-finding question. Use `FAQPage` schema markup.
- **Owner Profile:** Documentation Lead / Frontend Engineer
- **Acceptance Criterion:** 5+ profile pages have FAQ sections with FAQPage schema that validator accepts.

**SEO-005: No speakable content for AI voice surfaces (Later)**
- **Domain:** AEO/GEO Readiness
- **Impact:** 2
- **Effort:** S
- **Confidence:** Medium
- **Priority:** Later
- **Evidence:** No `Speakable` schema annotations on any page. This schema helps Google Assistant and other voice AI identify content to read aloud.
- **Recommendation:** Add `Speakable` structured data to key content pages (home, profile pages) identifying 2-3 key passages per page.
- **Owner Profile:** Documentation Lead
- **Acceptance Criterion:** Homepage and 3 profile pages have Speakable schema validated.

**SEO-006: AI citation surface — factual density and citability (Next)**
- **Domain:** AEO/GEO Readiness
- **Impact:** 3
- **Effort:** M
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** Gift descriptions include justification text (`why_it_works`) but no source citations, statistics, or third-party references that LLMs can cite as authority.
- **Recommendation:** Add cite-worthy data points to editorial content: e.g., "según estudios, el 78% de las personas prefieren regalos experienciales" (with real source). For the Mundial 2026 and Eclipse 2026 pages, include factual claims with references.
- **Owner Profile:** Documentation Lead
- **Acceptance Criterion:** 3+ pages contain factual claims with external source references.

### Domain 3 — Content SEO

**Status:** Good foundation. Profile-specific meta titles and descriptions are well-crafted.

**SEO-007: No last-updated dates on content pages (Now)**
- **Domain:** Content SEO
- **Impact:** 3
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** `index.html` and page components do not include `lastModified` or `datePublished` meta tags. Content freshness is a ranking signal for both traditional and AI search.
- **Recommendation:** Add `datePublished` and `dateModified` metadata to content pages (editorial, legal, how-it-works). For gift catalog, add a global "Última actualización: [date]" in the footer.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Homepage and editorial pages include `<meta name="dateModified" content="YYYY-MM-DD">`.

**SEO-008: Header hierarchy not systematically audited (Next)**
- **Domain:** Content SEO
- **Impact:** 2
- **Effort:** S
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** Pages use React component structure with `<h1>`, `<h2>`, `<h3>` tags, but header hierarchy has not been systematically audited for all 12 pages.
- **Recommendation:** Audit all 12 pages for correct H1-H6 hierarchy. Ensure one H1 per page, logical nesting, and keyword-rich headers that match natural language queries.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** All pages have one H1, H2s for main sections, and no skipped header levels.

### Domain 4 — Performance and User Experience

**Status:** Good. Recent commits (bd945e7, e2003c1) addressed multiple PageSpeed issues.

**SEO-009: Core Web Vitals baseline not established (Now)**
- **Domain:** Performance
- **Impact:** 4
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** Multiple performance fixes applied (width/height attributes, srcset, preconnect, non-render-blocking fonts, Brotli compression). However, no PageSpeed Insights or CrUX data has been collected to confirm passing Core Web Vitals thresholds.
- **Recommendation:** Run PageSpeed Insights against `https://noworries.gift` after deployment. Document LCP, INP, CLS scores. Re-run after any major changes.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** PageSpeed Insights score ≥ 90 for mobile and desktop on homepage and one profile page.

**SEO-010: No lazy loading below the fold (Next)**
- **Domain:** Performance
- **Impact:** 2
- **Effort:** S
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** Gift cards use images with srcset, but no systematic `loading="lazy"` implementation for below-the-fold images.
- **Recommendation:** Add `loading="lazy"` to all gift card images after the first visible row (~6 images). Verify no CLS impact.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Gift cards below the fold use native lazy loading.

### Domain 5 — Authority and Off-Page Signals (E-E-A-T)

**Status:** Weak. Legal disclosure exists but no systematic authority building.

**SEO-011: No author bios or expertise credentials (Next)**
- **Domain:** Authority / E-E-A-T
- **Impact:** 4
- **Effort:** M
- **Confidence:** High
- **Priority:** Next
- **Evidence:** Aviso Legal page names Ángel González Palenzuela as owner with NIF and address. No author bio page, no credentials/qualifications page, no "sobre nosotros" page. Gift recommendations have no named curator.
- **Recommendation:** Create an author/bio page for the gift selector/curator explaining their expertise in gift curation. Add `Person` schema with `knowsAbout` (gift recommendations, consumer products). Add bylines or "Recomendado por" tags on gift cards.
- **Owner Profile:** Documentation Lead
- **Acceptance Criterion:** Bio page exists with Person schema; 50%+ of gift cards show curator attribution.

**SEO-012: No external citations or backlink strategy documented (Later)**
- **Domain:** Authority / E-E-A-T
- **Impact:** 3
- **Effort:** L
- **Confidence:** Medium
- **Priority:** Later
- **Evidence:** No backlink profile data, no digital PR strategy, no external citation references in content.
- **Recommendation:** Develop a digital PR/outreach plan. Target: Spanish-language lifestyle/gift blogs, parenting forums, technology sites. Create linkable assets (gift guides by budget, infographics).
- **Owner Profile:** Product Owner
- **Acceptance Criterion:** 5+ external backlinks from relevant Spanish-language domains acquired.

### Domain 7 — Internal Discoverability

**SEO-013: Internal search returns 503 in current state (Now)**
- **Domain:** Internal Discoverability
- **Impact:** 4
- **Effort:** M
- **Confidence:** High
- **Priority:** Now
- **Evidence:** PostgreSQL not configured — `GET /api/gifts/search` and `/api/gifts/suggest` both return 503. ACT-002R addresses this.
- **Recommendation:** Complete ACT-002R (configure PostgreSQL) as prerequisite. Then validate internal search coverage.
- **Owner Profile:** DevOps / Platform Engineer
- **Acceptance Criterion:** Internal search returns results for common queries.

**SEO-014: No cross-linking between related profiles (Next)**
- **Domain:** Internal Discoverability
- **Impact:** 2
- **Effort:** S
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** Profile pages are siloed. A user viewing "regalos para deportistas" has no suggestion to also view "regalos para vidaconsciente" (potentially overlapping interests).
- **Recommendation:** Add "También te puede interesar" section linking to 2-3 related profiles based on profile tier/similarity. This improves internal navigation and distributes link equity.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Each profile page displays 2-3 cross-linked related profiles.

---

## 4. Prioritized Recommendations

| ID | Title | Domain | Priority | Impact | Effort | Owner Profile | Confidence |
|---|---|---|---|---|---|---|---|
| SEO-001 | AI bot crawlability rules | Technical SEO | Now | 4 | S | Documentation Lead | High |
| SEO-002 | Structured data for answer surfaces | Technical SEO | Now | 5 | S | Documentation Lead | High |
| SEO-007 | Last-updated dates on content pages | Content SEO | Now | 3 | S | Frontend Engineer | High |
| SEO-009 | Core Web Vitals baseline | Performance | Now | 4 | S | Frontend Engineer | High |
| SEO-013 | Internal search live | Internal Discoverability | Now | 4 | M | DevOps / Platform Engineer | High |
| SEO-003 | Product recommendation schema | Technical SEO | Next | 3 | M | Frontend Engineer | Medium |
| SEO-004 | FAQ-style content for AEO | AEO/GEO | Next | 4 | M | Documentation Lead | Medium |
| SEO-006 | AI citability / factual density | AEO/GEO | Next | 3 | M | Documentation Lead | Medium |
| SEO-008 | Header hierarchy audit | Content SEO | Next | 2 | S | Frontend Engineer | Medium |
| SEO-010 | Lazy loading images | Performance | Next | 2 | S | Frontend Engineer | Medium |
| SEO-011 | Author bio + Person schema | E-E-A-T | Next | 4 | M | Documentation Lead | High |
| SEO-014 | Cross-linking profiles | Internal Discoverability | Next | 2 | S | Frontend Engineer | Medium |
| SEO-005 | Speakable schema | AEO/GEO | Later | 2 | S | Documentation Lead | Medium |
| SEO-012 | Backlink strategy | Authority | Later | 3 | L | Product Owner | Medium |

---

## 5. 30-60-90 Day Execution Plan

### Days 1–30 (Now): Technical Foundations

| Finding | Actions | Owner | Success Signal |
|---|---|---|---|
| SEO-001 | Add AI bot rules to robots.txt | Documentation Lead | robots.txt has explicit AI crawler directives |
| SEO-002 | Add FAQPage + BreadcrumbList schema to 3+ pages | Documentation Lead | Valid schema on Rich Results Test |
| SEO-007 | Add dateModified meta to all content pages | Frontend Engineer | `<meta name="dateModified">` on all pages |
| SEO-009 | Run PageSpeed Insights; document baseline scores | Frontend Engineer | LCP < 2.5s, INP < 200ms, CLS < 0.1 |
| SEO-013 | Complete ACT-002R (PostgreSQL configuration) | DevOps / Platform Engineer | Internal search returns results |

**Target:** Indexability and AI citation eligibility confirmed. Core Web Vitals passing.

### Days 31–60 (Next): Content and Authority

| Finding | Actions | Owner | Success Signal |
|---|---|---|---|
| SEO-004 | Add FAQ sections to 5+ profile pages | Documentation Lead | FAQPage schema validates on 5+ pages |
| SEO-011 | Create author bio page with Person schema | Documentation Lead | Bio page live; Person schema validates |
| SEO-003 | Add Product schema to gift detail pages | Frontend Engineer | Product schema validates on Rich Results Test |
| SEO-008 | Audit and fix header hierarchy across all pages | Frontend Engineer | All pages have correct H1-H6 hierarchy |
| SEO-014 | Add related-profile cross-linking | Frontend Engineer | Profile pages show 2-3 related links |

**Target:** Coverage gaps addressed. AEO/GEO eligibility improved. E-E-A-T basics established.

### Days 61–90 (Later): Strategic

| Finding | Actions | Owner | Success Signal |
|---|---|---|---|
| SEO-005 | Add Speakable schema to key pages | Documentation Lead | Speakable schema validates |
| SEO-006 | Add cite-worthy data points to editorial content | Documentation Lead | 3+ pages with cited statistics |
| SEO-012 | Begin digital PR/outreach for backlinks | Product Owner | 1-2 external mentions |
| SEO-010 | Add lazy loading to below-fold images | Frontend Engineer | Lighthouse image optimization passes |

**Target:** Measurable discoverability gains across both traditional and AI search surfaces.

---

## 6. Internal Discoverability Package

### Taxonomy Tags (Recommended)
| Content Type | Tags |
|---|---|
| Profile pages | Profile slug (e.g., `deportistas`), tier (`person`, `personality`, `occasion`), budget range |
| Editorial pages | `editorial`, seasonal tag (e.g., `mundial-2026`, `eclipse-2026`), related profiles |
| Legal pages | `legal`, `privacidad`, `cookies` |

### Suggested Keywords and Questions
Natural language question forms that should appear in titles, headers, and search index:

1. "¿Qué regalar a [perfil] por [presupuesto]?" (Homepage + profile pages)
2. "Regalos originales para [perfil] que no sean típicos" (Profile pages)
3. "Regalo para [perfil] por menos de [presupuesto]" (Budget-filtered views)
4. "¿Dónde comprar regalos para [perfil] online?" (Profile pages)
5. "Ideas de regalos para [ocasión]" (Themed/editorial pages)
6. "El mejor regalo para [perfil] según [presupuesto]" (Profile pages)
7. "Regalos para [perfil] que realmente usan" (Profile pages)

### Cross-Reference Map
| Page | Link To |
|---|---|
| `/perfil/deportistas` | `/perfil/vidaconsciente`, `/perfil/viajeros` |
| `/perfil/para-videojugadores` | `/perfil/gente-tecnologica`, `/perfil/creativos` |
| `/perfil/mama` | `/perfil/papa`, `/perfil/vidaconsciente` |
| `/mundial-futbol-2026` | `/perfil/para-videojugadores`, `/perfil/deportistas` |
| `/como-funciona` | `/perfil/amigo-invisible`, `/regalos-sin-estres` |
| `/ocasion/nueva-etapa` | `/perfil/nuevo-hogar`, `/perfil/sin-ocasion-especial` |

### Naming Conventions
- **URL slugs:** Spanish kebab-case (`/perfil/para-videojugadores`, `/regalos-sin-estres`)
- **Image filenames:** `{asin}-{width}w.webp` (already implemented)
- **Profile IDs:** `for-{audience}` internal, mapped to Spanish slugs via `getProfileSlug()`
- **Content files:** `{theme}-{year}.js` for seasonal content

---

## 7. Measurement Framework

| KPI | Baseline | Target | Measurement Method | Cadence | Limitation |
|---|---|---|---|---|---|
| Organic search impressions | Not established | +20% month over month | Google Search Console | Monthly | AI Overviews may not appear in GSC |
| Organic clicks | Not established | +15% month over month | Google Search Console | Monthly | |
| AI referral traffic | Not tracked | Trackable via GA4 referrals | GA4 referral sources | Monthly | Requires AI source tracking setup |
| Core Web Vitals (LCP) | Not established | < 2.5s | PageSpeed Insights / CrUX | Monthly | |
| Core Web Vitals (INP) | Not established | < 200ms | PageSpeed Insights / CrUX | Monthly | |
| Core Web Vitals (CLS) | Not established | < 0.1 | PageSpeed Insights / CrUX | Monthly | |
| Structured data coverage | 2 types (WebSite, Organization) | 5+ types (add FAQ, Breadcrumb, Person, Product) | Rich Results Test / Schema validator | Per deployment | |
| Indexed pages | Not established | All sitemap URLs indexed | GSC Index Coverage report | Weekly | |
| E-E-A-T signals present | 1 (legal disclosure) | 3+ (bio page, credentials, citations) | Manual audit checklist | Quarterly | |
| Internal search results | 503 (not configured) | >0 results for common queries | Functional test | After ACT-002R | |

**Flagged instrumentation gaps:**
- AI referral source tracking needs configuration in GA4
- Search Console not verified for noworries.gift
- CrUX data requires Chrome user traffic (not available pre-launch)

---

## 8. Risks, Constraints, and Assumptions

### Condition-Linked Risk Flags
- **SEO-013** (internal search) depends on ACT-002R (PostgreSQL). If ACT-002R is blocked, internal discoverability remains broken.
- **SEO-001** and **SEO-002** are partially covered by ACT-006R — verify implementation matches these recommendations.

### External Factors
- AI search algorithm volatility: AEO/GEO eligibility criteria are not publicly documented and change without notice.
- Google AI Overviews traffic is not consistently surfaced in Search Console — true impact may be invisible.
- Competitor gift recommendation sites may adopt AEO/GEO strategies faster.

### Assumptions
- Spanish market SEO competition is moderate for gift recommendation queries.
- `noworries.gift` domain has no existing penalties or manual actions (not verifiable without Search Console).
- Brotli compression (.htaccess rule) is compatible with Hostinger's nginx configuration.

### Constraints
- No budget for paid SEO tools or backlink acquisition assumed.
- English locale discoverability deferred until translations are complete (ACT-007).
- All recommendations are scoped to private readiness actions until Conditional conditions are met.
