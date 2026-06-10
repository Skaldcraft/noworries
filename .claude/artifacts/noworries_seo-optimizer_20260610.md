# SEO and Discoverability Optimizer — NoWorries

**Date:** 2026-06-10  
**Project:** noworries.gift  
**Mode:** Full (Audit + Improvement)  
**Gatekeeper Decision:** Proceed (assumed — handoff-ready)  
**Confidence:** High (direct source observation), Medium (inferred from gaps)

---

## 1. Executive Summary

**Project Type:** Public website (React SPA + static landing pages, Apache hosting)  
**Applicable Mode:** Full — Traditional SEO + AEO/GEO  
**Gatekeeper State:** Proceed (no condition-linked risk flags observed)

### AI Discoverability Maturity Snapshot

| Dimension | Maturity | Key Gaps |
|---|---|---|
| **Traditional SEO** | Medium | Sitemap partial, no AI bot rules, no hreflang |
| **AEO (Answer Engine Optimization)** | Medium | Speakable schema missing, FAQ schema limited to profile pages |
| **GEO (Generative Engine Optimization)** | Low-Medium | Strong editorial content but no AI citation signals (author markup, publish dates, Article schema) |
| **E-E-A-T** | Low-Medium | NAP present in legal pages, named author, privacy/cookie policies — but no author schema, no credentials markup, no external citation evidence |

### Top 3 Findings with Highest Impact

| # | Finding | Impact | Effort | Priority |
|---|---|---|---|---|
| 1 | **No AI bot crawlability rules in robots.txt** — GPTBot, ClaudeBot, PerplexityBot, and GoogleOther are unrestricted, missing proactive allowance. Without explicit allowance, some AI crawlers may deprioritize or skip the site entirely, blocking AEO/GEO eligibility. | 5 | S | **Now** |
| 2 | **Speakable schema absent across all content** — Google AI Overviews and other answer engines use Speakable markup to identify passages suitable for voice/audio answers. Absence means the site's richest editorial content (quotable sections, FAQ answers) is invisible to AI answer surfaces. | 4 | S | **Now** |
| 3 | **No hreflang or alternate link tags** — The project has `en.noworries.gift` configured with a Cloudflare Worker for language redirect, but no `hreflang` annotation exists on any page. This creates ambiguity for international search engines and may cause duplicate content flags across the ES/EN variants. | 4 | S | **Now** |

### Overall Discoverability Maturity: **Medium**

The project has a solid foundation — per-page canonicals, good title/meta tags, WebP images, structured data on key pages, and well-written editorial content. However, it is missing critical modern discoverability signals for AI surfaces and international targeting.

### Confidence Level

- **High:** Direct inspection of all source files, HTML output, sitemap, robots.txt, .htaccess, server config, and Cloudflare Worker.
- **Medium:** No live PageSpeed Insights or Search Console data accessible; no analytics data to validate metrics. Impact estimates are directional.

### What Was Not Assessed

- **Core Web Vitals live data** — no PageSpeed Insights or CrUX data available. Code-level performance audit (Skill 07) would be needed for root-cause diagnosis.
- **Backlink profile** — no external SEO tool access.
- **Search Console data** — not provided; impressions/clicks baselines are not established.
- **Analytics (GA4)** — Cookiebot consent is configured but no GA4 property was observed. AI referral tracking cannot be confirmed.
- **English subdomain (en.noworries.gift)** — no source files or live URL inspected; assumed non-functional or empty based on absence of locale files.

---

## 2. Baseline Signals and Evidence

### Data Sources Consulted

| Source | Accessed | Notes |
|---|---|---|
| Source code (full repository) | Yes | All JSX, server, config, and data files |
| `public/robots.txt` | Yes | 4 lines — permissive but no AI bot rules |
| `public/sitemap.xml` | Yes | 9 URLs only — static, outdated |
| Dynamic sitemap (server-generated) | Yes (code) | `getAllSeoPaths()` includes profiles + products; server exposes `/sitemap.xml` |
| `public/.htaccess` | Yes | Good cache headers, SPA fallback, RewriteBase |
| `index.html` | Yes | Base meta, WebSite + Organization schema, Cookiebot, preconnects |
| `cloudflare-worker/accept-language-redirect.js` | Yes | English lang redirect, no hreflang emitted |
| `src/i18n/locales/es-ES.json` | Yes | 57 keys — only Spanish locale exists |
| `src/lib/content-seo-briefs.js` | Yes | 3 editorial + 1 occasion brief with primary keywords |
| `src/lib/profiles.js` | Yes | 22 profiles with SEO titles + meta descriptions + FAQ data |
| Legal pages (AvisoLegal, Privacidad, Cookies) | Yes | NAP present (name, NIF, address, email, phone not listed) |

### Current Observable Signals

**Crawlability and Indexability:**
- `robots.txt`: `User-agent: * Allow: /` — permissive but no AI-specific rules
- `sitemap.xml`: Static file has 9 URLs only; server generates dynamic sitemap with complete URL set via `getAllSeoPaths()` but static fallback is stale
- Canonical URLs: Implemented per-page via react-helmet (correct)
- Meta robots: No `noindex` directives observed (good)
- `lang="es"` on `<html>` (correct)

**AI Bot Crawlability:**
- No GPTBot, ClaudeBot, PerplexityBot, GoogleOther, or CCBot rules anywhere
- No AI crawler blocking observed (good), but no explicit allowance either
- **Risk:** Some AI crawlers require explicit `Allow` to index content reliably

**Schema Markup Coverage:**
- Global: `WebSite` + `Organization` in `index.html`
- HomePage: `WebSite` + `Organization` (via Helmet, duplicates global)
- Profile pages: `CollectionPage` + `FAQPage` (excellent)
- Product pages: `Product` + `BreadcrumbList` (good, missing `AggregateRating`/`Offer`)
- Campaign pages: `SpecialAnnouncement` (via CampaignSchema component)
- Editorial pages: No schema (only basic meta — missing `Article`, `Speakable`, FAQ)
- Static eclipse page: No schema at all (organic HTML)

**Meta Quality:**
- Homepage title: "Ideas de Regalo Perfectas - Regalos Personalizados" — adequate but generic
- Profile titles: Well-written, keyword-rich Spanish (e.g., "Regalos para mamá — detalles con cariño que de verdad acierta")
- Product titles: `{product_name} | noworries.gift` — functional
- Editorial titles: Strong keyword alignment (e.g., "Regalos de despedida: ideas con significado para una nueva etapa")
- Meta descriptions: Good on profiles and editorial; homepage could be more specific

**E-E-A-T Indicators:**
- Named author: Ángel González Palenzuela in Aviso Legal
- NAP: Address, NIF, email present in legal pages
- Privacy policy + Cookie policy + Cookiebot consent: Present
- HTTPS: Enforced via HSTS headers in server
- No author schema markup anywhere
- No credentials, no institutional affiliation markup
- No external citations or backlink data available

### AI Overviews and AI Referral Tracking Status

- **AI Overview tracking:** Not confirmed. No GA4 property observed in source. No measurement setup for AI Overviews.
- **AI referral tracking:** Not configured. The project uses no analytics SDK (no gtag, no GA4 snippet observed). Cookiebot is present but analytics script is absent from `index.html`.
- **Gap:** Zero analytics measurement means AI discovery impact is invisible.

### Internal Discoverability Signals

- Taxonomy: 22 profiles with consistent IDs, display labels, emoji maps, and SEO metadata
- Cross-linking: `relatedProfilesMap` in profiles.js provides manual cross-profile links; editorial pages link to profiles and occasions
- Navigation: Header, footer, breadcrumbs on product pages, section-based content
- URL slugs: Descriptive, Spanish-readable (e.g., `/perfil/para-videojugadores`, `/editorial/regalos-despedida`)
- Content naming: Consistent file naming conventions

### Gaps in Baseline Data

| Gap | Impact on Confidence |
|---|---|
| No live PageSpeed Insights data | Performance signal assessment is code-review only |
| No Search Console access | Impression/click baselines cannot be established |
| No GA4 configuration visible | Traffic source tracking, AI referral measurement are unconfirmed |
| No English subdomain inspected | International SEO assessment is partial |
| No backlink tool access | Off-page authority analysis is impossible |

---

## 3. Domain-by-Domain Findings

### Domain 1 — Technical SEO

**SEO-001: AI bot rules absent from robots.txt**
- **Domain:** Technical SEO
- **Impact:** 5
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** `public/robots.txt` contains only `User-agent: * Allow: /` and sitemap reference. No GPTBot, ClaudeBot, PerplexityBot, GoogleOther, Applebot-Extended, or CCBot rules exist. The Cloudflare Worker `accept-language-redirect.js` explicitly skips `/robots.txt` from redirects — confirming the file is served but incomplete.
- **Recommendation:** Add AI crawler rules to `public/robots.txt`: allow all known AI bots (GPTBot, ClaudeBot, PerplexityBot, GoogleOther, Applebot-Extended, CCBot) with a crawl delay, and consider blocking less reputable crawlers. Add a reference to the dynamic sitemap. See specific content in Section 4.
- **Owner Profile:** DevOps / Platform Engineer
- **Acceptance Criterion:** `curl https://noworries.gift/robots.txt` shows rules for GPTBot, ClaudeBot, PerplexityBot, GoogleOther with `Allow: /` and `Crawl-Delay: 10`.

**SEO-002: Static sitemap.xml is incomplete**
- **Domain:** Technical SEO
- **Impact:** 4
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** `public/sitemap.xml` contains only 9 URLs (home, como-funciona, regalos-sin-estres, ocasion/nueva-etapa, mundial-futbol-2026, eclipse-agosto-2026, 3 legal pages). Missing: 22 profile pages, ~110 product pages, 3 editorial pages. The server exposes a dynamic sitemap at `/sitemap.xml` via `buildSitemapXml()` which uses `getAllSeoPaths()` and is comprehensive. But the static fallback is what search engines may find first.
- **Recommendation:** Either (a) redirect `/sitemap.xml` to the dynamic server-generated one, or (b) automate static sitemap generation at build time via a build script that runs `getAllSeoPaths()` and outputs the full set to `public/sitemap.xml`. Preferred: (a) as it stays current without rebuilds.
- **Owner Profile:** DevOps / Platform Engineer
- **Acceptance Criterion:** Google Search Console sitemap report shows 130+ URLs submitted, none excluded.

**SEO-003: No HTTPS redirect for www → non-www**
- **Domain:** Technical SEO
- **Impact:** 3
- **Effort:** S
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** The server's `static-server.js` includes `ES_HOST_REDIRECTS` for canonical host enforcement (line 54-56) but the Apache `.htaccess` does not include a www-to-naked redirect. The Cloudflare Worker handles routing but only for language, not for www canonicalization.
- **Recommendation:** Add a 301 redirect from `www.noworries.gift` to `noworries.gift` in either `.htaccess` or the Cloudflare Worker.
- **Owner Profile:** DevOps / Platform Engineer
- **Acceptance Criterion:** `curl -I https://www.noworries.gift` returns 301 to `https://noworries.gift`.

**SEO-004: Duplicate content risk — static eclipse page vs React route**
- **Domain:** Technical SEO
- **Impact:** 3
- **Effort:** S
- **Confidence:** High
- **Priority:** Next
- **Evidence:** The static page `public/eclipse-agosto-2026.html` serves at `/eclipse-agosto-2026` via `.htaccess` rewrite. The React app also has a route `/eclipse-agosto-2026` rendering `EclipseAgosto2026Page.jsx` (which returns an empty div). The static page has no canonical tag, and the React route is essentially empty. Both serve under the same URL path depending on deployment context.
- **Recommendation:** Add a `<link rel="canonical" href="https://noworries.gift/eclipse-agosto-2026">` to the static HTML page. Consider whether the React route should be removed or should redirect to the static page.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Static page includes canonical tag pointing to itself; React route either removed or noindexed.

**SEO-005: Missing `_headers` file for Cloudflare Pages deployment**
- **Domain:** Technical SEO
- **Impact:** 2
- **Effort:** S
- **Confidence:** Medium
- **Priority:** Later
- **Evidence:** No `public/_headers` file exists. If the project deploys to Cloudflare Pages (inferred from the Cloudflare Worker), the `_headers` file controls security and caching headers for the edge.
- **Recommendation:** Create `public/_headers` with security headers and CORS configuration matching the server's header setup. This ensures consistent headers regardless of deployment target.
- **Owner Profile:** DevOps / Platform Engineer
- **Acceptance Criterion:** `public/_headers` exists with CSP, HSTS, and caching headers.

### Domain 2 — AEO and GEO Readiness

**SEO-006: Speakable schema missing on editorial and FAQ content**
- **Domain:** AEO/GEO Readiness
- **Impact:** 4
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** The editorial briefs in `content-seo-briefs.js` contain `quotableSections` arrays with well-written, self-contained passages ideal for AI answer surfaces. The `profiles.js` has `profileFAQ` with question/answer pairs. Neither is marked up with Speakable schema. Speakable is Google's structured data for surfacing content in AI Overviews and Assistant voice responses.
- **Recommendation:** Add `Speakable` structured data to editorial pages (wrapping the `quotableSections` content) and to profile FAQ sections. Speakable `@type` can be `WebPage` with `cssSelector` pointing to the container elements. Test with Rich Results Test.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Editorial pages pass Google's Speakable rich result test with at least 3 speakable passages marked.

**SEO-007: Missing Article schema on editorial and guide pages**
- **Domain:** AEO/GEO Readiness
- **Impact:** 3
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** Editorial pages (`EditorialPage.jsx`) have rich textual content with headings, descriptions, and quotable sections but only output basic meta tags in Helmet. No `Article` schema with `author`, `datePublished`, `dateModified`, `headline`, `publisher`. This significantly reduces their eligibility for Google's AI Overviews and News surfaces.
- **Recommendation:** Add `Article` schema (or `NewsArticle` if time-sensitive) to editorial pages. Include `author.name` (Ángel González Palenzuela), `datePublished`, `dateModified`, `publisher` (Organization), `headline`, `image`, `description`.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Each editorial page outputs valid Article schema in its `<head>`, verified by Google Rich Results Test.

**SEO-008: FAQ schema limited to profile pages only**
- **Domain:** AEO/GEO Readiness
- **Impact:** 3
- **Effort:** S
- **Confidence:** High
- **Priority:** Next
- **Evidence:** FAQ schema is only emitted on `ProfilePage.jsx` (via `profileFaqSchema`). Editorial pages (`EditorialPage.jsx`) import `profileFAQ` but do not emit FAQ schema even when `faqItems.length > 0`. The NuevaEtapaPage and PromotionPage have FAQ-capable profiles but no schema.
- **Recommendation:** Add FAQ schema emission to `EditorialPage.jsx` when `faqItems.length > 0`. Consider adding FAQ schema to the NuevaEtapaPage for its embedded Q&A.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Editorial and occasion pages with FAQ content pass Google's FAQ rich result test.

**SEO-009: Quotable editorial content is strong but untagged for AI citation**
- **Domain:** AEO/GEO Readiness
- **Impact:** 3
- **Effort:** M
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** `content-seo-briefs.js` has thoughtfully written `answerFirstIntro` and `quotableSections` that are ideal for LLM citation — concise, factual, quotable. However, there is no way for an AI citation tool to distinguish these passages from generic content. No `data-nosnippet="off"`, no `cite`-ready anchors, no explicit attribution blocks.
- **Recommendation:** Wrap quotable sections in identifiable containers (e.g., `data-citable="true"` or semantic `<blockquote>` with `cite` attribute). Ensure each quotable section has a unique anchor ID so AI tools can link directly to it. Add `itemprop="citation"` microdata where appropriate.
- **Owner Profile:** Content / Frontend Engineer
- **Acceptance Criterion:** Each editorial page has 3+ citable passages with anchor IDs and semantic markup.

**SEO-010: Zero Article publish dates or author markup**
- **Domain:** AEO/GEO Readiness (E-E-A-T)
- **Impact:** 3
- **Effort:** S
- **Confidence:** High
- **Priority:** Next
- **Evidence:** No page in the project emits `datePublished`, `dateModified`, or author information in structured data or visible meta. The legal page has the author's name in plain text but no schema wrapper. LLMs and AI search engines weight recency and authorship heavily in citation decisions.
- **Recommendation:** Add `datePublished` and `dateModified` to editorial pages (can be hardcoded in the brief or sourced from git history). Add `author` Person schema with `name` and `url`. Add `publisher` Organization schema with `name` and `logo`.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Editorial pages show `datePublished` in Article schema and visible "Publicado" date in UI.

### Domain 3 — Content SEO

**SEO-011: Homepage title lacks immediacy and keyword specificity**
- **Domain:** Content SEO
- **Impact:** 3
- **Effort:** S
- **Confidence:** Medium
- **Priority:** Now
- **Evidence:** Current homepage title: "Ideas de Regalo Perfectas - Regalos Personalizados" (from `es-ES.json`). The `index.html` fallback is "Regalos Perfectos para Todos". Neither includes "ahorra tiempo", "sin estrés", "fácil", or other high-intent modifiers that users searching for gift help are looking for. Primary keywords like "regalos por presupuesto", "regalos por perfil" are absent.
- **Recommendation:** Change homepage title to something like: "Regalos para todos sin estresarte | Filtra por perfil y presupuesto" — combines the core value proposition with high-volume keywords. Update `es-ES.json` `seo.home_title`.
- **Owner Profile:** Product Owner / Content
- **Acceptance Criterion:** Homepage title includes primary keyword "regalos por perfil" or "regalos sin estrés" and is under 60 characters.

**SEO-012: No last-updated dates on any content**
- **Domain:** Content SEO (Freshness)
- **Impact:** 2
- **Effort:** S
- **Confidence:** High
- **Priority:** Later
- **Evidence:** No page displays a "last updated" date. For a gift recommendation site with seasonal relevance (eclipse, mundial, campaigns), freshness signals matter for both users and search engines.
- **Recommendation:** Add a `lastModified` or `dateModified` meta tag and visible "Actualizado" label on editorial pages, profile pages, and campaign pages. Use the git commit date or a manual date field in the content data.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Editorial and campaign pages show "Actualizado: [date]" in the page header.

**SEO-013: Editorial pages have meta keywords but not meta robots follow/index**
- **Domain:** Content SEO
- **Impact:** 1
- **Effort:** S
- **Confidence:** High
- **Priority:** Later
- **Evidence:** Editorial pages have good keywords via `content-seo-briefs.js` but no explicit `meta name="robots" content="index, follow"` tag. While default behavior is index/follow, explicit tags prevent accidental misconfiguration.
- **Recommendation:** Add `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large"/>` to all indexable pages.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** All public pages emit a meta robots tag.

### Domain 4 — Performance and UX Signals

**SEO-014: Core Web Vitals baseline not established**
- **Domain:** Performance and UX
- **Impact:** 3
- **Effort:** S (measurement setup) / M (if remediation needed)
- **Confidence:** Medium
- **Priority:** Next
- **Evidence:** No live PageSpeed Insights data accessible. Code review shows: WebP images with 320px variants, lazy loading on below-fold images, font loading with `media="print" onload` pattern, caching headers in `.htaccess`, compression (Brotli + DEFLATE), critical CSS inlined. These are good practices but without live measurement, LCP/INP/CLS status is unknown. The server sets security headers correctly.
- **Recommendation:** Run PageSpeed Insights monthly, set a CrUX dashboard. If Skill 07 has not been run, note that code-level performance optimization is unassessed. Key concerns to verify: LCP (hero image on homepage and product pages), CLS (font swap, layout shifts with dynamic content), INP (client-side search, filter interactions).
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** PageSpeed Insights score ≥ 90 on mobile for homepage, profile page, and product page.

### Domain 5 — Authority and Off-Page Signals

**SEO-015: Author schema and credentials markup absent**
- **Domain:** Authority / E-E-A-T
- **Impact:** 3
- **Effort:** S
- **Confidence:** High
- **Priority:** Next
- **Evidence:** The Aviso Legal page contains: "Denominación social: Ángel González Palenzuela", NIF/CIF, email, address. This is strong E-E-A-T raw material but none of it is exposed as structured data. No `Person` or `Author` schema exists anywhere in the project. No credentials, no organizational affiliation.
- **Recommendation:** Add `Person` schema for the author with `name`, `email`, `address`, `identifier` (NIF), `affiliation` (Organization). Add `author` reference from Article schema on editorial pages. If the author has relevant credentials (e.g., in consumer reviews, product selection methodology), add `hasCredential`.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** HomePage and editorial pages emit Person schema with author details.

**SEO-016: No Google Business Profile or external citation signals**
- **Domain:** Authority / Off-Page
- **Impact:** 2
- **Effort:** M
- **Confidence:** Low
- **Priority:** Later
- **Evidence:** Not observed in source or accessible online data. An Amazon affiliate site for gift recommendations would benefit from a Google Business Profile (even if service-area-only) for local trust signals, and from citations in gift-guide roundups or lifestyle publications.
- **Recommendation:** Create a Google Business Profile for the brand (if appropriate). Seek citations in Spanish lifestyle blogs and gift-guide content. Target "regalos para" keyword roundups.
- **Owner Profile:** Product Owner / Content
- **Acceptance Criterion:** Google Business Profile verified; 3+ external citations from Spanish-language domains.

### Domain 6 — Local and International SEO

**SEO-017: hreflang tags completely absent**
- **Domain:** International SEO
- **Impact:** 4
- **Effort:** S
- **Confidence:** High
- **Priority:** Now
- **Evidence:** `app-config.js` defines `SITE_VARIANTS` with `es` (noworries.gift) and `en` (en.noworries.gift) variants. The Cloudflare Worker redirects English users to `en.noworries.gift`. However, no page emits hreflang link tags. This means Google cannot confirm the relationship between the ES and EN variants, risking duplicate content treatment or wrong-language indexing.
- **Recommendation:** Add hreflang tags to every page: `<link rel="alternate" href="https://noworries.gift{path}" hreflang="es" />` and `<link rel="alternate" href="https://en.noworries.gift{path}" hreflang="en" />`. Add `hreflang="x-default"` pointing to the ES site as default. This can be done via react-helmet or server-side injection.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Every page has two hreflang link tags (es + en) and one x-default tag, verified by crawling.

**SEO-018: English subdomain has no content**
- **Domain:** International SEO
- **Impact:** 3
- **Effort:** L
- **Confidence:** Medium
- **Priority:** Later
- **Evidence:** `src/i18n/locales/es-ES.json` is the only locale file. No English translations exist. The Cloudflare Worker redirects English-speaking users to `en.noworries.gift`, but that subdomain likely has no content or a different deployment. This creates a poor user experience and signals incompleteness to search engines.
- **Recommendation:** Either (a) populate the English subdomain with translated content, or (b) remove the Cloudflare Worker redirect and consolidate on Spanish-only for now. If (b), ensure the alternate domains in `app-config.js` are removed or commented out to avoid confusion.
- **Owner Profile:** Product Owner
- **Acceptance Criterion:** Either English subdomain serves localized content OR the language redirect is removed.

### Domain 7 — Internal Discoverability

**SEO-019: No internal search analytics to validate content findability**
- **Domain:** Internal Discoverability
- **Impact:** 2
- **Effort:** M
- **Confidence:** Medium
- **Priority:** Later
- **Evidence:** The project has client-side search (fuse.js) and server-side search (PAAPI), but no analytics on what users search for, what they click, or what returns no results. Internal search patterns could inform content gaps for new profiles or products.
- **Recommendation:** Add anonymous search query logging (opt-in via Cookiebot consent) to identify search trends and zero-result queries. Use this data to prioritize new profiles or editorial content.
- **Owner Profile:** Backend Engineer
- **Acceptance Criterion:** Search queries are logged (anonymized) and reportable; zero-result queries are flagged.

**SEO-020: No breadcrumb navigation on editorial or occasion pages**
- **Domain:** Internal Discoverability
- **Impact:** 2
- **Effort:** S
- **Confidence:** High
- **Priority:** Next
- **Evidence:** Breadcrumb schema exists only on Product Detail pages. Editorial pages and occasion pages lack breadcrumb navigation, making it harder for users and crawlers to understand site hierarchy.
- **Recommendation:** Add BreadcrumbList schema and visible breadcrumb UI to editorial pages (e.g., Inicio > Editorial > Regalos de despedida) and occasion pages.
- **Owner Profile:** Frontend Engineer
- **Acceptance Criterion:** Editorial and occasion pages show breadcrumb navigation and emit BreadcrumbList schema.

---

## 4. Prioritized Recommendations

| ID | Title | Domain | Priority | Impact | Effort | Owner Profile | Confidence |
|---|---|---|---|---|---|---|---|
| **SEO-001** | Add AI bot rules to robots.txt | Technical SEO | **Now** | 5 | S | DevOps / Platform Engineer | High |
| **SEO-006** | Add Speakable schema to editorial + FAQ content | AEO/GEO | **Now** | 4 | S | Frontend Engineer | High |
| **SEO-017** | Add hreflang tags for ES/EN variants | International SEO | **Now** | 4 | S | Frontend Engineer | High |
| **SEO-002** | Fix static sitemap to include all dynamic paths | Technical SEO | **Now** | 4 | S | DevOps / Platform Engineer | High |
| **SEO-011** | Improve homepage title for keyword specificity | Content SEO | **Now** | 3 | S | Product Owner / Content | Medium |
| **SEO-007** | Add Article schema to editorial pages | AEO/GEO | **Now** | 3 | S | Frontend Engineer | High |
| **SEO-003** | Add www → non-www 301 redirect | Technical SEO | **Next** | 3 | S | DevOps / Platform Engineer | Medium |
| **SEO-004** | Fix duplicate content risk on eclipse page | Technical SEO | **Next** | 3 | S | Frontend Engineer | High |
| **SEO-008** | Extend FAQ schema to editorial and occasion pages | AEO/GEO | **Next** | 3 | S | Frontend Engineer | High |
| **SEO-009** | Tag quotable sections for AI citation | AEO/GEO | **Next** | 3 | M | Content / Frontend Engineer | Medium |
| **SEO-010** | Add datePublished and author markup | AEO/GEO | **Next** | 3 | S | Frontend Engineer | High |
| **SEO-014** | Establish Core Web Vitals baseline | Performance | **Next** | 3 | S | Frontend Engineer | Medium |
| **SEO-015** | Add Person/Author schema | Authority | **Next** | 3 | S | Frontend Engineer | High |
| **SEO-020** | Add breadcrumbs to editorial/occasion pages | Internal Disc. | **Next** | 2 | S | Frontend Engineer | High |
| **SEO-005** | Add `_headers` file for Cloudflare Pages | Technical SEO | **Later** | 2 | S | DevOps / Platform Engineer | Medium |
| **SEO-012** | Add last-updated dates to content | Content SEO | **Later** | 2 | S | Frontend Engineer | High |
| **SEO-013** | Add explicit meta robots tags | Content SEO | **Later** | 1 | S | Frontend Engineer | High |
| **SEO-016** | Create external citations / GBP | Authority | **Later** | 2 | M | Product Owner / Content | Low |
| **SEO-018** | Resolve English subdomain content or remove redirect | International SEO | **Later** | 3 | L | Product Owner | Medium |
| **SEO-019** | Add internal search analytics | Internal Disc. | **Later** | 2 | M | Backend Engineer | Medium |

### Full Finding Detail for All Now Recommendations

**SEO-001: robots.txt with AI bot rules**

Current `public/robots.txt`:
```
User-agent: *
Allow: /

Sitemap: https://noworries.gift/sitemap.xml
```

Recommended replacement:
```
User-agent: *
Allow: /
Crawl-Delay: 10

# Allow AI crawlers for AEO/GEO eligibility
User-agent: GPTBot
Allow: /
Crawl-Delay: 10

User-agent: ClaudeBot
Allow: /
Crawl-Delay: 10

User-agent: PerplexityBot
Allow: /
Crawl-Delay: 10

User-agent: GoogleOther
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: CCBot
Allow: /
Crawl-Delay: 10

# Block known data scrapers with no SEO value
User-agent: Bytespider
Disallow: /

Sitemap: https://noworries.gift/sitemap.xml
```

**SEO-006: Speakable schema on editorial pages**

Add to `EditorialPage.jsx` Helmet when `seoBrief?.quotableSections?.length > 0`:
```json
{
  "@context": "https://schema.org",
  "@type": "WebPage",
  "name": "Regalos de despedida",
  "speakable": {
    "@type": "SpeakableSpecification",
    "cssSelector": [".speakable-summary", ".speakable-section"]
  },
  "url": "https://noworries.gift/editorial/regalos-despedida"
}
```

Also add to profile FAQ pages, wrapping the FAQ section with Speakable.

**SEO-017: hreflang tags**

Add to `index.html` base and per-page via react-helmet:
```html
<link rel="alternate" href="https://noworries.gift/" hreflang="es" />
<link rel="alternate" href="https://en.noworries.gift/" hreflang="en" />
<link rel="alternate" href="https://noworries.gift/" hreflang="x-default" />
```

This should be done dynamically in the App's Helmet wrapper so every page gets the corresponding path.

**SEO-002: Dynamic sitemap as canonical**

In `server/static-server.js`:
- The dynamic sitemap handler at line 255-258 already builds the full URL set. Ensure this is the primary sitemap.
- In `public/.htaccess`, add a rewrite: `RewriteRule ^sitemap\.xml$ /sitemap.xml [L]` (the server handles it).
- If deploying via static hosting (no server), add a build step that generates the complete sitemap to `public/sitemap.xml` by running `getAllSeoPaths()`.

**SEO-011: Improved homepage title**

Change `es-ES.json`:
```json
"seo": {
  "home_title": "Regalos por perfil y presupuesto | Encuentra el regalo perfecto sin estrés",
  "home_description": "Selección curada de regalos para cada persona y ocasión. Filtra por perfil, presupuesto y encuentra el regalo ideal en segundos. Ideas originales para acertar siempre."
}
```

**SEO-007: Article schema on editorial pages**

Add to `EditorialPage.jsx` Helmet:
```javascript
const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: meta.title,
  description: meta.seoDescription,
  author: {
    '@type': 'Person',
    name: 'Ángel González Palenzuela',
    url: 'https://noworries.gift',
  },
  publisher: {
    '@type': 'Organization',
    name: 'NoWorries',
    url: 'https://noworries.gift',
  },
  datePublished: '2026-06-10',
  dateModified: '2026-06-10',
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': canonicalUrl,
  },
};
```

---

## 5. 30-60-90 Day Execution Plan

### Days 1–30 (Now): Technical Foundations + AI Access

| ID | Action | Owner | Expected Signal |
|---|---|---|---|
| SEO-001 | Deploy updated robots.txt with AI bot rules | DevOps / Platform Engineer | AI crawlers appear in server logs |
| SEO-017 | Add hreflang tags to all pages | Frontend Engineer | Google Search Console shows correct language targeting |
| SEO-006 | Implement Speakable schema on editorial + FAQ pages | Frontend Engineer | Rich Results Test shows speakable passages |
| SEO-002 | Fix sitemap to include all dynamic paths | DevOps / Platform Engineer | GSC shows 130+ submitted URLs |
| SEO-011 | Update homepage title + meta description | Product Owner / Content | Improved CTR observed in GSC (if available) |
| SEO-007 | Add Article schema to editorial pages | Frontend Engineer | Rich Results Test shows Article |

**Target by Day 30:** Indexability and AI citation eligibility confirmed. Robots.txt enables AI bot access. Hreflang resolves international ambiguity.

### Days 31–60 (Next): Content Structure + AEO/GEO + Authority

| ID | Action | Owner | Expected Signal |
|---|---|---|---|
| SEO-008 | Extend FAQ schema to editorial + occasion pages | Frontend Engineer | Editorial pages pass FAQ rich result test |
| SEO-009 | Tag quotable sections with citable anchors | Content / Frontend Engineer | Direct citations possible from AI tools |
| SEO-010 | Add datePublished + author markup | Frontend Engineer | Article schema includes all required fields |
| SEO-014 | Run PageSpeed Insights, establish CWV baseline | Frontend Engineer | Baseline scores recorded; any failures identified |
| SEO-015 | Add Person schema for author | Frontend Engineer | Author details visible in structured data test |
| SEO-020 | Add breadcrumbs to editorial/occasion pages | Frontend Engineer | Users can navigate hierarchy; breadcrumb schema passes |
| SEO-003 | Add www → non-www redirect | DevOps / Platform Engineer | curl test shows 301 |

**Target by Day 60:** Coverage gaps addressed, AI Overview eligibility testable, E-E-A-T signals measurable.

### Days 61–90 (Later): Authority + Measurement + Expansion

| ID | Action | Owner | Expected Signal |
|---|---|---|---|
| SEO-016 | Create Google Business Profile + seek citations | Product Owner / Content | 3+ external citations |
| SEO-018 | Resolve English subdomain (content or remove redirect) | Product Owner | Consistent international strategy |
| SEO-012 | Add last-updated dates to content | Frontend Engineer | Freshness signal visible in SERP |
| SEO-005 | Add `_headers` for Cloudflare Pages | DevOps / Platform Engineer | Consistent edge headers |
| SEO-013 | Add explicit meta robots tags | Frontend Engineer | robots tag present on all pages |
| SEO-019 | Add anonymous search query logging | Backend Engineer | Zero-result queries identifiable |
| SEO-004 | Fix duplicate content on eclipse static page | Frontend Engineer | Canonical tag present on static page |

**Target by Day 90:** Measurable discoverability gains across traditional and AI search surfaces. Analytics setup feeding data into decision-making.

---

## 6. Internal Discoverability Package

### Taxonomy Tags

| Content Type | Recommended Tags/Categories |
|---|---|
| Profile pages | `perfil`, `{profileId}`, `regalos-para-{audience}`, `presupuesto-{rango}` |
| Product pages | `producto`, `{gift_type}`, `{use_context}`, `{price_range}` |
| Editorial pages | `editorial`, `guia`, `{topic}` (e.g., `despedida`, `gaming`, `trabajo`) |
| Occasion pages | `ocasion`, `{occasion_slug}` (e.g., `nueva-etapa`) |
| Campaign/event pages | `evento`, `{year}`, `{event_name}` |

### Suggested Keywords and Questions (Spanish)

These should appear in titles, H1s, headers, and body content:

1. **"regalos para [perfil] originales"** — e.g., "regalos para mamá originales que no sean flores"
2. **"ideas de regalo por presupuesto"** — navigational intent for budget-based filtering
3. **"qué regalar a [persona] que tiene de todo"** — high-intent long-tail
4. **"regalos sin estrés para [ocasión]"** — aligns with brand name and value prop
5. **"regalos para [ocasión] que no sean típicos"** — comparison/commercial intent
6. **"mejores regalos para [perfil] 2026"** — year-qualified commercial intent
7. **"regalos de [precio] para [perfil]"** — price + profile combination queries
8. **"cómo acertar con un regalo para [persona]"** — informational / how-to
9. **"dónde comprar regalos originales online"** — transactional with affiliate opportunity
10. **"ideas para regalar sin ocasión especial"** — the "just because" intent

### Cross-Reference Map

| Content Item | Links To | Linked From |
|---|---|---|
| Profile pages (22x) | Related profiles, product pages, editorial pages for same audience | HomePage filter, related profiles on other profiles |
| Product pages (~110) | Parent profile, related profiles | Profile page primary picks, search results |
| Editorial: regalos-despedida | Profile: nueva_etapa, Editorial: regalos-nuevo-trabajo, Occasion: nueva-etapa | HomePage GuidesSection, footer |
| Editorial: regalos-nuevo-trabajo | Profile: nueva_etapa, Editorial: regalos-despedida, Occasion: nueva-etapa | Editorial: regalos-despedida, GuidesSection |
| Editorial: regalos-para-gamers | Profile: para_videojugadores, Profile: gente_tecnologica, Profile: adolescentes | HomePage GuidesSection |
| Occasion: nueva-etapa | Editorial: regalos-despedida, Editorial: regalos-nuevo-trabajo, Profile: nueva_etapa | HomePage nav, footer |
| Static: eclipse-agosto-2026 | HomePage, Mundial page | Eclipse landing campaign, .htaccess |
| Static: mundial-futbol-2026 | HomePage, Eclipse page | HomePage GuidesSection |

### Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Page slugs | kebab-case, Spanish | `/perfil/para-videojugadores`, `/editorial/regalos-despedida` |
| File names (components) | PascalCase | `ProductDetailPage.jsx`, `ThemedPageTemplate.jsx` |
| File names (data) | kebab-case | `gifts.json`, `banner-schedule.js`, `style-guide.json` |
| Image files | kebab-case, product name | `gafas-eclipse-0.webp`, `auriculares-soundcore.webp` |
| Image sizes | {name}-{width}.webp | `gafas-eclipse-0-320.webp` |
| Profile IDs | snake_case | `para_videojugadores`, `nueva_etapa`, `vidaconsciente` |
| Product IDs | prefix + number | `gift-001`, `gift-042` |
| Schema `@id` values | absolute URLs | `https://noworries.gift/producto/B0ABCDEFGH#product` |

### Stale or Orphaned Content

| Item | Issue | Recommendation |
|---|---|---|
| `public/sitemap.xml` | Static, outdated (9 URLs only) | Replace with auto-generated or redirect to server endpoint |
| `EclipseAgosto2026Page.jsx` | Returns empty div; static HTML does the real work | Remove React route or make it redirect; add canonical to static page |
| `public/eclipse-agosto-2026.html` | No canonical tag, no schema, no meta description beyond `<title>` | Add canonical, schema, and meta tags |
| English locale (`en-US`) | Referenced in config but no translation files exist | Either create content or clean up configuration |
| `content-seo-briefs.js` editorial briefs | Only 3 editorial + 1 occasion brief exist | Gaps: technology, sports, pets, self-care — high-opportunity verticals |

---

## 7. Measurement Framework

| KPI | Baseline | Target | Measurement Method | Cadence | Limitation |
|---|---|---|---|---|---|
| Organic search impressions | Not established | +20% quarter-over-quarter | Google Search Console | Monthly | AI Overviews may not appear in GSC |
| Organic clicks | Not established | +15% quarter-over-quarter | Google Search Console | Monthly | Same AI visibility gap |
| AI referral traffic | Not tracked (no GA4) | Establish baseline | GA4 referral report (after GA4 setup) | Monthly | Requires GA4 instrumentation; AI sources may appear as direct |
| Indexed URLs in GSC | Unknown | 130+ (all SEO paths) | Google Search Console | Monthly | Requires Search Console access |
| Structured data coverage | ~4 types (WebSite, Organization, Product, CollectionPage) | 8 types (+ Speakable, Article, FAQ-Page, Person, BreadcrumbList) | Rich Results Test / Schema validator | Per deployment | Manual per-page testing |
| Core Web Vitals (LCP, INP, CLS) | Not measured | Pass Google thresholds | PageSpeed Insights / CrUX | Monthly | Code-level causes unassessed if Skill 07 not run |
| E-E-A-T signals present | NAP in legal pages, Cookiebot consent | Author schema, Article schema, credentials, citations | Manual audit checklist | Quarterly | Impossible to fully assess without external tools |
| AI bot crawl frequency | Unknown | Visible in server logs | Server log analysis | Monthly | Requires log access |
| Sitemap completeness | 9 static URLs | 130+ dynamic URLs | Manual sitemap inspection | Per build | — |
| Internal search zero-result rate | Unknown | <5% of searches | Custom query logging | Monthly | Requires backend implementation |

### Metrics Requiring Instrumentation

- **GA4 property setup:** Requires adding Google Analytics 4 to `index.html` (with Cookiebot consent integration)
- **AI referral tracking:** Requires GA4 integration and monitoring of `source / medium` for ChatGPT, Perplexity, Claude, Bing Copilot
- **Search Console verification:** Requires DNS or HTML file verification in Google Search Console
- **Server log analysis:** Requires access to Apache or Node.js access logs

---

## 8. Risks, Constraints, and Assumptions

### Risks

- **AI search algorithm volatility:** AEO/GEO eligibility criteria are not publicly documented. All Speakable, Article, and FAQ schema recommendations are best-practice-based, not guaranteed to surface in AI Overviews.
- **Search Console AI Overview measurement gap:** Google does not consistently report AI Overview impressions/clicks in standard GSC reports. The impact of AEO/GEO improvements may be invisible in standard dashboards.
- **English subdomain uncertainty:** If `en.noworries.gift` is active but empty, adding hreflang tags may expose low-quality or missing content to Google. **Verify before deploying hreflang.**
- **Cookiebot + analytics:** The project has Cookiebot configured but no analytics SDK. Adding GA4 may require Cookiebot consent category updates.

### Constraints

- **No live performance measurement tooling:** Core Web Vitals assessment is code-review-only. Impact estimates for performance findings are directional.
- **No access to Search Console or GA4:** All baseline metrics labeled "Not established." Impact estimates are directional.
- **Static hosting mode:** If deployed purely via static hosting (Apache, no Node.js server), the dynamic sitemap endpoint is unavailable. In that case, a build-time sitemap generator script is required.

### Assumptions

- **Gatekeeper decision is Proceed:** No Gatekeeper artifact was provided. Proceed is assumed based on prior workflow artifacts indicating handoff readiness.
- **English subdomain exists but is not populated:** Based on absence of English locale files and the active Cloudflare Worker redirect.
- **No analytics is intentional:** The project may be early-stage. Cookiebot is configured but no GA4 property was observed. This is treated as a measurement gap, not a defect.
- **No malicious AI crawler blocking is needed:** The recommendation focuses on *allowing* reputable AI bots. Blocking lists are intentionally minimal (Bytespider only as an example).
