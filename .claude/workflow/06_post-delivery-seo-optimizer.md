---
title: Post-Delivery SEO Optimizer
slug: post-delivery-seo-optimizer
summary: Execute SEO, AEO, GEO, and E-E-A-T improvements for delivered projects with public-facing content, web properties, or developer-facing documentation. Produces prioritized recommendations, a measurement framework aligned to modern analytics, and a 30-60-90 day execution plan. Applies to all project types — not only websites.
applyTo:
  - '**/*'
---

# Skill: Post-Delivery SEO Optimizer

## Purpose

Deliver implementation-depth discoverability improvements after a project has been reviewed, packaged, and handed off. By this stage, AEO/GEO and E-E-A-T gaps have already been identified in the Project Overview (Skill 01) and planned in the Action Planner (Skill 02). This skill does not rediscover those gaps — it executes against them with specificity, and extends the analysis into traditional SEO, content structure, performance signals, and measurement.

This skill serves three complementary goals:

1. **Traditional SEO:** Visibility in keyword-driven search results.
2. **AEO/GEO:** Visibility in AI-powered answer surfaces (Google AI Overviews, Bing Copilot, Perplexity, ChatGPT, Claude, etc.) and citation by generative engines.
3. **Internal Discoverability:** Findability within knowledge bases, documentation systems, or internal tooling.

Every project with public-facing content, web properties, or developer-facing documentation has at least the first two needs. All projects have the third.

---

## Dependencies

- **Required input:** Handoff Package artifact.
- **Upstream signals:** AEO/GEO and E-E-A-T findings from the Project Overview Capability Matrix and Risk Register (carried through the Action Planner and Handoff Package). If absent, note the gap and proceed with discovery mode for those domains.
- **Trigger condition:** Gatekeeper decision must be Proceed or Conditional. Do not produce publication-oriented recommendations for a Hold decision.
- **Feeds into:** The receiving team's execution plan. Recommendations slot into the Now/Next/Later roadmap already established by the Action Planner.

---

## Trigger Behavior by Decision State

| Gatekeeper Decision | Skill Behavior |
|---|---|
| **Proceed** | Full recommendation package. All domains analyzed. Publication actions permitted. |
| **Conditional** | Full package with condition-linked risk flags on any recommendation that depends on an unresolved mandatory condition. |
| **Hold** | Do not invoke this skill. If invoked in error, emit: `SEO_OPTIMIZER_BLOCKED: Gatekeeper decision is Hold. Discoverability recommendations should not be produced until readiness is confirmed.` |

---

## Project Type Detection

| Project Type | Primary Mode | Secondary Mode |
|---|---|---|
| Public website, web app, or SaaS product | Traditional SEO + AEO/GEO | Internal Discoverability (if documentation exists) |
| Documentation site, knowledge base, or wiki | AEO/GEO + Internal Discoverability | Traditional SEO |
| Developer-facing API or open-source project | AEO/GEO + Internal Discoverability | Traditional SEO (docs surface) |
| Internal tool, private API, or confidential project | Internal Discoverability only | External SEO and AEO/GEO not applicable — state explicitly |
| Mixed (public-facing with internal docs) | All modes, full analysis | |

---

## Operating Modes

| Mode | When to Use |
|---|---|
| **Full** | Web-facing project with indexable content. All domains analyzed. |
| **Internal Only** | No public web presence. Internal discoverability only. |
| **Audit** | Existing SEO/AEO work is present. Focus on gap analysis and improvement over current baseline. |

---

## Analysis Domains

### Domain 1 — Technical SEO (External only)

- Crawlability and indexability: robots.txt, meta robots, noindex directives.
- **AI bot crawlability:** robots.txt rules for GPTBot, ClaudeBot, PerplexityBot, GoogleOther, and other AI crawlers. Blocking these agents suppresses AEO/GEO eligibility. Flag explicit blocks and missing allowances.
- Canonical tags and duplicate content management.
- Sitemap presence, structure, and submission status.
- Redirect chains and broken links.
- Structured data and schema markup coverage — evaluated both for traditional search snippet eligibility and AI surface eligibility (FAQ, HowTo, Article, Person, Organization, BreadcrumbList, Speakable).
- HTTPS enforcement and certificate validity.

### Domain 2 — AEO and GEO Readiness (External)

This domain is new and required for all public-facing projects.

- **Answer Engine Optimization (AEO):** Is content structured to be surfaced as a direct answer? Evaluate: question-and-answer formatting, concise definitional passages, featured snippet eligibility, FAQ schema, speakable schema, and header structure that maps to natural language queries.
- **Generative Engine Optimization (GEO):** Is content structured to be cited by LLMs? Evaluate: factual density, source citability (named authors, publication dates, institutional affiliation), quotable passages, unique data or research, and clear attribution signals.
- **E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness):** Assess all four dimensions:
  - *Experience:* First-hand evidence — case studies, original research, product usage examples.
  - *Expertise:* Author credentials, topical depth, accurate technical content.
  - *Authoritativeness:* External citations, backlinks from authoritative sources, mentions in trusted publications.
  - *Trustworthiness:* Privacy policy, clear ownership, accurate contact information, consistent NAP (name, address, phone), HTTPS, editorial standards.
- **Zero-click and AI Overview readiness:** Does the content still serve the user when no click occurs? Evaluate whether key answers are self-contained in the page without requiring navigation.
- **AI citation surface readiness:** Is the content findable and usable by tools like Perplexity, ChatGPT browsing, Bing Copilot, and Google AI Overviews? Evaluate: open access (no hard paywalls on key content), structured metadata, clear topical signals, and absence of content that would cause AI tools to deprioritize the source.

### Domain 3 — Content SEO (External and Internal)

- Intent mapping: does content match the search intent of the target audience, including conversational and question-based queries?
- Topical coverage and authority: are core topics covered comprehensively, or are there significant gaps that competitors or AI sources fill instead?
- Information architecture: is content organized to support both human navigation and machine parsing?
- Title and meta description quality: descriptive, unique, within character limits, and written for both click-through and AI snippet extraction.
- Header structure: logical hierarchy, keyword and question presence without stuffing.
- Content freshness: last-updated dates, stale content inventory, decay signals.

### Domain 4 — Performance and User Experience Signals (External)

This domain covers performance as a search ranking and user experience signal — not as a code or asset remediation audit. Code-level performance findings (asset pipeline, build output, render-blocking resources, image format optimization, caching strategy) are owned by Skill 07. Do not duplicate those findings here. If Skill 07 was not run, note the gap and flag that code-level causes of any performance signal failures are unassessed.

- Core Web Vitals scores as reported by PageSpeed Insights or CrUX: Largest Contentful Paint (LCP), Interaction to Next Paint (INP — replaces FID), Cumulative Layout Shift (CLS). Assess against current Google thresholds and flag any that fail.
- Mobile-first readiness as a ranking factor: viewport configuration, tap target sizing, text legibility at mobile viewport.
- Accessibility factors with direct SEO and AEO relevance: alt text coverage, descriptive link labels, language attributes, logical heading structure.
- Server response time (TTFB) as a signal — flag if above threshold, but do not diagnose infrastructure causes here (that is DevOps / Platform scope).

### Domain 5 — Authority and Off-Page Signals (External)

- **E-E-A-T authority signals** (primary): named authorship with credentials, institutional affiliation, external citations from authoritative domains, mentions in AI training-eligible sources (Wikipedia, academic publications, major press).
- Backlink profile readiness: is the project positioned to earn or attract links from relevant, authoritative sources?
- Brand consistency: name, URL, and description consistent across key surfaces (Google Business Profile, social profiles, Wikidata, schema markup).
- Digital PR and citation opportunities relevant to the project's domain, including AI-indexed publications.

### Domain 6 — Local and International SEO (External, if applicable)

- Locale targeting: hreflang configuration, language tags.
- Regional content alignment.
- Local business signals: NAP consistency across Google Business Profile, schema, and site content.

### Domain 7 — Internal Discoverability (All projects)

- Metadata taxonomy: tags, categories, and labels — consistent and meaningful?
- Keyword and search indexing: are documents discoverable via internal search?
- Cross-linking: are related content pieces linked to each other?
- Navigation and structure: key content reachable within 2–3 clicks or queries?
- Content naming conventions: file names, page slugs, and section headers — descriptive and consistent?
- Stale or orphaned content: pages with no inbound links, no recent updates, or outdated metadata.

---

## Scoring and Prioritization

Score each finding on two dimensions:

**Impact** (1–5):
- 5: Blocks indexing, prevents AI citation eligibility, or affects all content.
- 3: Meaningful gap affecting a subset of content or users.
- 1: Optimization with marginal expected gain.

**Effort** (S / M / L / XL — same calibration as all other workflow skills).

**Priority Lane:**
- **Now:** High impact (4–5), S or M effort. Resolve before or immediately after launch.
- **Next:** High-to-medium impact (3–4), M or L effort. First 60 days.
- **Later:** Lower urgency or XL effort. 60–90 day roadmap.

Confidence required for every recommendation: High (directly evidenced), Medium (inferred), Low (assumed or extrapolated).

---

## Workflow

### Step 1 — Intake

- Read the Handoff Package artifact.
- Retrieve AEO/GEO and E-E-A-T findings from upstream (Project Overview Capability Matrix, Action Planner backlog). If present, do not rediscover — extend.
- Determine project type and applicable mode.
- Confirm the Gatekeeper decision permits execution.
- List accessible assets: live URL, source files, sitemaps, analytics access, Search Console access, CMS access.
- Note what is not accessible and the confidence impact.

### Step 2 — Baseline Assessment

- Identify existing SEO, AEO/GEO, and E-E-A-T signals in project artifacts.
- Note available baseline data: GA4 reports, Search Console data, crawl reports, AI referral traffic data.
- **GA4 note:** GA4 replaced Universal Analytics. Session-based metrics differ from UA. If the project migrated from UA, note any baseline continuity gaps.
- **Search Console note:** Google AI Overviews do not consistently pass impressions or clicks through Search Console. AI-driven discovery may be invisible in standard GSC reports. Flag this limitation when establishing baselines.
- **AI referral traffic:** Traffic from ChatGPT, Perplexity, and similar AI tools appears as direct or referral traffic depending on configuration. Establish whether AI referral sources are being tracked; if not, flag as a measurement gap.
- Do not fabricate metrics. If no baseline data exists, state that all impact estimates are directional only.

### Step 3 — Domain Analysis

For each applicable domain, produce findings using this format:

**SEO-XXX: [Short Title]**
- **Domain:** (from the seven domains)
- **Impact:** 1–5
- **Effort:** S / M / L / XL
- **Confidence:** High / Med / Low
- **Priority:** Now / Next / Later
- **Evidence:** (what was observed and where)
- **Recommendation:** (specific, actionable steps)
- **Owner Profile:** (from standard profiles)
- **Acceptance Criterion:** (measurable condition confirming the fix)

### Step 4 — Internal Discoverability Package

For all projects regardless of type, produce Domain 7 findings and the Internal Discoverability Package (Output Section 6).

### Step 5 — Measurement Framework

Define how progress will be measured. Account for the limitations noted in Step 2 (Search Console AI Overview gaps, GA4 migration baseline gaps, AI referral tracking). Recommend only metrics trackable with the project's current tooling.

---

## Output Contract

Return results in this exact section order.

---

### 1. SEO and Discoverability Executive Summary

- Project type and applicable mode.
- Gatekeeper decision state and any condition-linked risk flags.
- AEO/GEO and E-E-A-T maturity snapshot (carried from upstream findings, extended here).
- Top 3 findings with highest expected impact.
- Overall discoverability maturity snapshot.
- Confidence level for the assessment.
- What was not assessed and why.

---

### 2. Baseline Signals and Evidence

- Data sources consulted (live URL, source files, analytics, Search Console, crawl reports).
- Current observable signals: indexability, AI bot crawlability, sitemap, schema coverage, meta quality, E-E-A-T indicators.
- AI Overviews and AI referral tracking status: are these being measured? If not, flag as a gap.
- Internal discoverability signals: taxonomy consistency, cross-linking, search index coverage.
- Gaps in baseline data and confidence impact.

---

### 3. Domain-by-Domain Findings

For each domain analyzed:
- Domain name and applicability note (if not applicable, state why).
- Findings in priority order (Now first, then Next, then Later).
- Each finding using the finding format from Step 3.

---

### 4. Prioritized Recommendations

| ID | Title | Domain | Priority | Impact | Effort | Owner Profile | Confidence |
|---|---|---|---|---|---|---|---|
| SEO-001 | | | Now/Next/Later | 1–5 | S/M/L/XL | | High/Med/Low |

Full finding detail for every Now recommendation. Summary entries for Next and Later.

---

### 5. 30-60-90 Day Execution Plan

**Days 1–30 (Now):**
Technical foundations, AI bot access, schema markup, E-E-A-T quick wins. Target: indexability and AI citation eligibility confirmed.

**Days 31–60 (Next):**
Content structure, AEO/GEO formatting, authority signals, performance improvements. Target: coverage gaps addressed and AI Overview eligibility tested.

**Days 61–90 (Later):**
Authority building, international/local signals, measurement refinement, strategic content expansion. Target: measurable discoverability gains across both traditional and AI search surfaces.

For each phase: list finding IDs, owner profiles, and expected signals indicating progress.

---

### 6. Internal Discoverability Package

Applicable to all projects:

- **Taxonomy Tags:** Recommended tags or categories for primary content items.
- **Suggested Keywords and Questions:** 5–10 terms or phrases — including natural language question forms — that should appear in titles, headers, and search index entries.
- **Cross-Reference Map:** Key content items and which other items they should link to or be linked from.
- **Naming Conventions:** Recommended patterns for file names, page slugs, and section headers.
- **Stale or Orphaned Content:** Items with no inbound links, outdated metadata, or low search index weight.

If no content artifacts were accessible, state this and provide template recommendations based on the project type.

---

### 7. Measurement Framework

| KPI | Baseline | Target | Measurement Method | Cadence | Limitation |
|---|---|---|---|---|---|
| Organic search impressions | (GSC or "not established") | | Google Search Console | Monthly | AI Overviews may not appear in GSC |
| Organic clicks | | | Google Search Console | Monthly | |
| AI referral traffic | (GA4 referral report or "not tracked") | | GA4 referral sources | Monthly | Requires AI source tracking setup |
| Core Web Vitals (LCP, INP, CLS) | | Pass thresholds | PageSpeed Insights / CrUX | Monthly | |
| Structured data coverage | | | Rich Results Test / Schema validator | Per deployment | |
| E-E-A-T signals present | | | Manual audit checklist | Quarterly | |
| Internal search findability | | | Internal search analytics (if available) | Monthly | |

Add or remove rows based on the project's available tooling. Flag any KPI requiring instrumentation not yet in place. Do not include KPIs that cannot be measured with current tools.

---

### 8. Risks, Constraints, and Assumptions

- Recommendations dependent on unresolved Gatekeeper Conditional conditions — flag explicitly.
- AI search algorithm volatility: AEO/GEO eligibility criteria are not publicly documented and change without notice. All AI discoverability recommendations are best-practice based, not guaranteed.
- Search Console measurement gaps for AI Overviews.
- GA4 baseline continuity gaps if migrated from Universal Analytics.
- External factors outside the project's control: algorithm updates, platform policy changes, competitor content.
- Assumptions made due to missing access or data.
- Constraints limiting recommendations: confidentiality, platform restrictions, resource limits.

---

## Quality Rules

- Every recommendation must cite evidence from project artifacts or a clearly stated assumption.
- Do not fabricate baseline metrics. If no data exists, say so and provide directional estimates only.
- Recommendations must be specific to this project. Generic advice that applies to every site is not acceptable.
- Every recommendation must have an acceptance criterion.
- Internal Discoverability section (Domain 7 and Output Section 6) is required even when external SEO is not applicable.
- Condition-linked risk flags must appear in any recommendation that depends on an unresolved Gatekeeper condition.
- AEO/GEO and E-E-A-T findings from upstream must be referenced by their upstream IDs, not re-stated as new findings, unless new evidence warrants a severity or scope change.

---

## Constraints

- This skill analyzes and recommends. It does not modify live sites, CMS configurations, or search index settings.
- SEO and AEO/GEO outcomes depend on many external factors outside the project's control. Impact estimates are directional, not guaranteed.
- AI search surfaces (AI Overviews, generative answers) do not expose ranking signals. AEO/GEO recommendations are based on current best practices and observed patterns, not documented ranking factors.
- If the project is under confidentiality restrictions, all recommendations must be scoped to private readiness actions. No publication-oriented actions for confidential projects.

---

## Prompt Starter

```
Run the Post-Delivery SEO Optimizer skill in [Full / Internal Only / Audit] mode
using the attached Handoff Package artifact.
The Gatekeeper decision is [Proceed / Conditional].
Retrieve AEO/GEO and E-E-A-T findings from upstream artifacts if present.
Return the full output contract in section order.
Mark confidence levels for all findings and flag any condition-linked risks.
```
