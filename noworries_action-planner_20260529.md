# Project Action Planner: NoWorries

**Mode:** Delivery  
**Date:** 2026-05-29  
**Source artifacts:**
- Project Overview (`noworries_project-overview_20260529.md`)

---

## 1. Planning Summary

**Total actions identified:** 16 (6 Now, 6 Next, 4 Later)

**Top 3 expected outcomes from Now actions:**
1. Core features (PA API, PostgreSQL) become functional in production — unblocking all remaining execution tracks.
2. Stale repo artifacts removed and production build verified — clean deploy baseline.
3. Security posture hardened (AI bot rules, FAQ schema, default cred audit) — reducing risk surface before public launch.

**Conflicts resolved:** None — single upstream artifact consumed. Security Review will be merged before Gatekeeper.

---

## 2. Action Backlog

| ID | Title | Priority | Source Finding | Severity | Impact | Effort | Owner Profile |
|---|---|---|---|---|---|---|---|
| ACT-001 | Configure Amazon PA API credentials in production | Now | Critical: PA API not configured | Critical | 5 | S | DevOps / Platform Engineer |
| ACT-002 | Configure PostgreSQL in production and run migrations | Now | Critical: PostgreSQL not configured | Critical | 5 | M | DevOps / Platform Engineer |
| ACT-003 | Remove stale temp files from repo root | Now | Medium: Stale artifacts at repo root | Medium | 3 | S | Technical Lead |
| ACT-004 | Complete production build and verify dist/ | Now | Medium: Build log incomplete | Medium | 4 | S | Frontend Engineer |
| ACT-005 | Add AI bot rules to robots.txt and FAQ schema | Now | Low/Medium: AI discoverability gaps | Low | 3 | S | Documentation Lead |
| ACT-006 | Audit and fix hardcoded default DB passwords | Now | Medium: Default creds in source files | Medium | 4 | S | Backend Engineer |
| ACT-007 | Implement English locale with translations | Next | High: English locale non-functional | High | 5 | L | Frontend Engineer |
| ACT-008 | Set up automated testing framework | Next | High: No tests exist | High | 4 | M | QA Engineer |
| ACT-009 | Add error monitoring (Sentry) | Next | High: No production monitoring | High | 4 | S | DevOps / Platform Engineer |
| ACT-010 | Run dependency audit and patch CVEs | Next | Medium: Unaudited supply chain | Medium | 3 | S | Backend Engineer |
| ACT-011 | Implement search relevance testing and tuning | Next | Medium: Search not validated in production | Medium | 3 | M | Backend Engineer |
| ACT-012 | Configure image CDN or caching strategy | Next | Medium: No CDN for product images | Medium | 3 | M | DevOps / Platform Engineer |
| ACT-013 | Implement CI/CD pipeline (GitHub Actions) | Later | Medium: Manual deploy only | Medium | 4 | M | DevOps / Platform Engineer |
| ACT-014 | Add uptime monitoring and alerting | Later | High: No production monitoring | High | 3 | S | DevOps / Platform Engineer |
| ACT-015 | Complete remaining SEO/AEO schema types | Later | Low: Partial structured data | Low | 2 | M | Documentation Lead |
| ACT-016 | Implement proper access logs and security audit trail | Later | Medium: No audit logging | Medium | 3 | M | Security Engineer |

---

## 3. Dependency Map

```
ACT-003 (no deps, parallel with ACT-001, ACT-005, ACT-006)
ACT-004 (no deps, parallel with all Now items)
ACT-001 ──→ ACT-010 (PA API working → verify dependencies)
ACT-002 ──→ ACT-011 (DB working → tune search)
ACT-005 + ACT-006 (no deps, parallel)
  │
ACT-001 ──→ ACT-008 (core live → test with real data)
ACT-002 ──→ ACT-008
  │
ACT-004 ──→ ACT-012 (deploy verified → CDN)
  │
ACT-007 ──→ ACT-015 (English locale → English SEO)
ACT-009 ──→ ACT-014 (error tracking → monitoring)
ACT-008 + ACT-013 (testing helps CI/CD)
```

**Blockers:** ACT-001 and ACT-002 block almost all Next actions that depend on production-available features.

**Parallel tracks:** All Now actions can run in parallel. Next actions split into 3 parallel tracks:
- Track A (Content): ACT-007 + ACT-015
- Track B (Infra): ACT-009 + ACT-012 + ACT-014
- Track C (Quality): ACT-008 + ACT-010 + ACT-011 + ACT-013

---

## 4. Action Packages (Now and Next)

### ACT-001: Configure Amazon PA API credentials in production

- **Objective:** Enable live product pricing, availability, and images from Amazon PA API.
- **Scope:** Set `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY` env vars in Hostinger hPanel. Verify endpoint returns 200 with real data. Excluded: migrating to a different affiliate network.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** Amazon PA API credentials (obtain from affiliate-program.amazon.es), Hostinger hPanel access.
- **Dependencies:** None.
- **Parallel with:** ACT-002, ACT-003, ACT-004, ACT-005, ACT-006.
- **Effort:** S — 0.5 day, single contributor, env var config.
- **Risks and Mitigations:** Credentials could be invalid or expired — verify with a test call before marking done.
- **Quality Gate:** `POST /api/products` with a valid ASIN returns 200 and contains `price`, `title`, `image`, `affiliate_url`.
- **Rollback Note:** Remove the env vars from hPanel to revert to 503 fallback behavior.
- **Acceptance Criteria:**
  - Server restart with env vars → `curl -X POST /api/products -d '{"asin":"B0XXXXXX"}'` returns 200.
  - Response includes non-null `price`, `title`, `image`, `affiliate_url`.
  - Frontend `fetchProductData` returns live data (no `isMock` flag).

### ACT-002: Configure PostgreSQL in production and run migrations

- **Objective:** Enable full-text search, suggestions, search analytics, and insights.
- **Scope:** Set DB env vars in Hostinger hPanel. Run all 7 migration files. Verify search endpoints respond 200. Excluded: setting up replication or backups.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** PostgreSQL credentials, Hostinger DB host/port, migration files.
- **Dependencies:** None.
- **Parallel with:** ACT-001, ACT-003, ACT-004, ACT-005, ACT-006.
- **Effort:** M — 1-2 days, includes migration validation.
- **Risks and Mitigations:** Schema conflicts if migrations already partially run — use `IF NOT EXISTS` guards (verify). DB connection timeout — test connectivity separately.
- **Quality Gate:** `GET /api/gifts/search?q=papa` returns 200 with gifts array.
- **Rollback Note:** Remove DB env vars to revert endpoints to 503.
- **Acceptance Criteria:**
  - All 7 migration files execute without errors.
  - `GET /api/gifts/search?q=papa` returns 200 with `gifts` array and `pagination` object.
  - `GET /api/gifts/suggest?q=reg` returns 200 with `suggestions` array.
  - `/api/health` reports `database: up`.

### ACT-003: Remove stale temp files from repo root

- **Objective:** Clean repository to reduce deploy risk and improve maintainability.
- **Scope:** Remove `DataMashup.zip`, `tmp_excel_analysis.zip`, `tmp_excel_extracted/`, `tmp_mashup_extracted/`, `regalos_sin_estres.html`, `item1_utf8.xml`, `analysis_results.txt`. Excluded: cleaning git history of these files.
- **Owner Profile:** Technical Lead
- **Required Inputs:** Git access.
- **Dependencies:** None.
- **Parallel with:** All other Now actions.
- **Effort:** S — <0.5 day.
- **Risks and Mitigations:** Risk of removing a file still needed — confirm each file's purpose before deletion; the `.html` and `.xml` files may have been used for data migration validation.
- **Quality Gate:** `git status` shows no unexpected files at repo root.
- **Rollback Note:** `git checkout <commit-hash> -- <file>` to restore any deleted file.
- **Acceptance Criteria:**
  - All listed temp files removed from working tree.
  - `git status` clean.
  - No functionality regression.

### ACT-004: Complete production build and verify dist/

- **Objective:** Ensure deployable build exists and is healthy.
- **Scope:** Run `npm run build`, verify `dist/` structure, spot-check output assets. Excluded: deployment itself (that's a separate process run).
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Access to dev environment, Node.js 20+.
- **Dependencies:** None.
- **Parallel with:** All other Now actions.
- **Effort:** S — 0.5 day.
- **Risks and Mitigations:** Build may fail due to lint errors — fix any blocking issues. Vite 7.3 should be compatible.
- **Quality Gate:** Build completes with exit code 0; `dist/index.html` references correct hashed assets.
- **Rollback Note:** Previous build preserved — rebuild from clean checkout if needed.
- **Acceptance Criteria:**
  - `npm run build` exits 0.
  - `dist/` contains `index.html`, `assets/` with JS/CSS chunks.
  - `npm run lint` passes before build.

### ACT-005: Add AI bot rules to robots.txt and FAQ schema

- **Objective:** Clarify AI discoverability posture and improve AEO eligibility.
- **Scope:** Add explicit `User-agent: GPTBot`, `ClaudeBot`, `PerplexityBot`, `GoogleOther` rules to `public/robots.txt`. Add `FAQPage` or `HowTo` LD+JSON schema to profile/content pages. Excluded: full SEO audit (deferred to Skill 06).
- **Owner Profile:** Documentation Lead
- **Required Inputs:** Current `robots.txt`, list of applicable AI crawlers.
- **Dependencies:** None.
- **Parallel with:** All other Now actions.
- **Effort:** S — 0.5 day.
- **Risks and Mitigations:** Accidentally blocking all AI bots would hurt discoverability — use `Allow: /` for all AI crawlers unless there's a specific reason to block.
- **Quality Gate:** AI bot user-agent rules present in robots.txt; FAQ schema validates on Schema.org.
- **Rollback Note:** Revert `robots.txt` to original `Allow: *`; remove LD+JSON blocks.
- **Acceptance Criteria:**
  - `public/robots.txt` contains explicit `Allow: /` for GPTBot, ClaudeBot, PerplexityBot, GoogleOther.
  - At least one page contains `FAQPage` or `HowTo` structured data that validates on schema markup tester.

### ACT-006: Audit and fix hardcoded default DB passwords

- **Objective:** Eliminate deployment risk from default PostgreSQL credentials in source files.
- **Scope:** Audit all source files for `password: 'postgres'` hardcodes. Replace with `process.env.PGPASSWORD || ''` in production-facing files. Excluded: local dev scripts may retain defaults with a startup warning.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** Grep results for hardcoded passwords.
- **Dependencies:** None.
- **Parallel with:** All other Now actions.
- **Effort:** S — half day.
- **Risks and Mitigations:** Changing local dev tool defaults could break dev workflows — add explicit warnings rather than silent changes.
- **Quality Gate:** No file in `server/` or `tools/` contains a hardcoded PostgreSQL password default.
- **Rollback Note:** Revert to previous password defaults.
- **Acceptance Criteria:**
  - `server/static-server.js:67` reads password from `process.env.PGPASSWORD` with no fallback or an empty safe default.
  - `tools/load-gifts.js`, `migrate.js`, `tools/search-stress-test.js`, `tools/test-db.js` audited and fixed.
  - `rg "password.*postgres" --include='*.{js,mjs}'` returns zero matches in `server/` and root-level scripts.

### ACT-007: Implement English locale with translations

- **Objective:** Enable functional English site variant.
- **Scope:** Create `src/i18n/locales/en-US.json` with full translation set. Update `src/i18n/index.js` to load English file for `en` locale. Verify `en.noworries.gift` renders in English. Excluded: translating gift descriptions in data files.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** `es-ES.json` as translation template, English copywriter or automated translation.
- **Dependencies:** None (can start immediately).
- **Effort:** L — 1-2 sprints for quality translations of 50+ UI strings.
- **Risks and Mitigations:** Machine translation quality may be poor — plan for human review of at least key UI strings.
- **Quality Gate:** `en.noworries.gift` (or `?lang=en`) renders all UI text in English.
- **Rollback Note:** Revert `src/i18n/index.js` to load `es-ES.json` for both locales.
- **Acceptance Criteria:**
  - `en-US.json` exists with all keys from `es-ES.json` translated.
  - `i18n/index.js` loads `en-US.json` for `en` locale.
  - All pages and components render English text when `?lang=en` is set.
  - Budget labels, profile names, and filter text are translated.

### ACT-008: Set up automated testing framework

- **Objective:** Establish test coverage for critical paths.
- **Scope:** Add Vitest (recommended for Vite ecosystem) and React Testing Library. Write smoke tests for: app mount, profile page render, gift card render, filter interaction. Excluded: full coverage of all components.
- **Owner Profile:** QA Engineer
- **Required Inputs:** Project codebase, Vitest + RTL setup.
- **Dependencies:** None (can start immediately).
- **Effort:** M — 3-5 days for framework setup + initial test suite.
- **Risks and Mitigations:** No existing test patterns to follow — establish conventions in a test plan first.
- **Quality Gate:** `npm run test` passes with >0 tests.
- **Rollback Note:** Remove Vitest package and test files.
- **Acceptance Criteria:**
  - Vitest installed and configured in `package.json` as `npm run test`.
  - At least 5 tests passing: app renders without error, profile page loads data, card renders, filter updates results, 404 route handled.
  - Tests run in CI (once CI pipeline exists).

### ACT-009: Add error monitoring (Sentry)

- **Objective:** Gain visibility into production errors.
- **Scope:** Add `@sentry/react` and `@sentry/node` packages. Configure DSN for both client and server. Set up release tracking. Excluded: custom performance monitoring.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** Sentry account and DSN.
- **Dependencies:** None.
- **Effort:** S — 1 day.
- **Risks and Mitigations:** Sentry could increase JS bundle size — use tree-shakeable imports.
- **Quality Gate:** Client-side error appears in Sentry dashboard; server-side 5xx logged.
- **Rollback Note:** Remove Sentry initialization and packages.
- **Acceptance Criteria:**
  - Sentry initialized in `main.jsx` with DSN and environment tag.
  - Sentry initialized in `static-server.js`.
  - Test error appears in Sentry dashboard.

### ACT-010: Run dependency audit and patch CVEs

- **Objective:** Reduce supply chain risk before production launch.
- **Scope:** Run `npm audit` and `npm outdated`. Patch or update vulnerable packages. Document blocked upgrades. Excluded: major framework version upgrades.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** npm audit output.
- **Dependencies:** None.
- **Effort:** S — 1 day.
- **Risks and Mitigations:** Some CVEs may require major version bumps — document and accept risk if patching is not viable.
- **Quality Gate:** `npm audit` returns 0 critical or high vulnerabilities.
- **Rollback Note:** Revert `package.json` and `package-lock.json` changes.
- **Acceptance Criteria:**
  - `npm audit` produces no Critical or High severity findings.
  - All updates tested with `npm run build` and `npm run lint`.
  - Blocked upgrades documented with rationale.

### ACT-011: Implement search relevance testing and tuning

- **Objective:** Validate and tune PostgreSQL full-text search quality.
- **Scope:** Use `analysis/search-relevance-queries.json` as test corpus. Execute queries against production DB. Tune ts_rank weights, trigram threshold, and synonym map. Excluded: building a relevance evaluation UI.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** PostgreSQL running (ACT-002), search relevance corpus.
- **Dependencies:** ACT-002 (DB running).
- **Effort:** M — 3-5 days for tuning cycle.
- **Risks and Mitigations:** Over-tuning to the test corpus may reduce real-world relevance — reserve a holdout set.
- **Quality Gate:** Search relevance report shows improvement over baseline.
- **Rollback Note:** Revert `static-server.js` scoring weights to original values.
- **Acceptance Criteria:**
  - All queries in `search-relevance-queries.json` return results.
  - Precision and recall metrics documented.
  - Search scoring weights tuned based on relevance feedback.

### ACT-012: Configure image CDN or caching strategy

- **Objective:** Improve global image load performance.
- **Scope:** Evaluate CDN options (Cloudflare Images, Cloudinary, imgix). Implement image proxy or migrate image URLs. Set cache headers. Excluded: migrating existing image files.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** Product image source files, CDN provider account.
- **Dependencies:** ACT-004 (verified build).
- **Effort:** M — 2-3 days.
- **Risks and Mitigations:** CDN migration may break existing image URLs — plan for URL continuity.
- **Quality Gate:** Product images served from CDN with cache HIT status.
- **Rollback Note:** Revert image URLs to origin serving.
- **Acceptance Criteria:**
  - Product images served over CDN with cache headers.
  - Lighthouse image optimization audit passes.
  - Images load acceptably from international locations.

---

## 5. Later Roadmap

| ID | Title | Rationale for Deferral | Prerequisite Actions | Effort |
|---|---|---|---|---|
| ACT-013 | CI/CD pipeline | Requires test framework (ACT-008) and stable build process | ACT-001, ACT-002, ACT-004, ACT-008 | M |
| ACT-014 | Uptime monitoring & alerting | Requires error monitoring (ACT-009) and stable deployment | ACT-009 | S |
| ACT-015 | Complete SEO/AEO schema types | Requires stable content structure; lower urgency | ACT-007 (for English content) | M |
| ACT-016 | Access logs and audit trail | Requires DB (ACT-002) and operational maturity | ACT-002, ACT-009 | M |

---

## 6. Risk and Control Plan

| Risk | Severity | Mitigation | Quality Gate |
|---|---|---|---|
| ACT-001 requires valid PA API credentials that may be slow to obtain | High | Start credential request immediately; parallelize all other Now actions | Request submitted |
| ACT-002 migration run partially on existing DB | Medium | Test migrations on a staging DB first; use idempotent migration patterns | Dry-run passes |
| ACT-008 test framework choice may not match project ecosystem | Low | Vitest is natively Vite-compatible; verify before committing | Smoke test |
| Concurrency: multiple engineers modifying same files | Medium | Assign distinct file ownership (server vs. src vs. public) | PR per action |
| Default password fix may break dev tooling | Medium | Keep safe fallback with explicit startup warning | Local dev test |

---

## 7. Success Metrics

**Leading indicators (1-2 weeks):**
- PA API and PostgreSQL configured in Hostinger → `/api/products` and `/api/gifts/search` return 200
- Clean `git status` after temp file removal
- Production build completes successfully

**Lagging indicators (1-2 sprints):**
- Search endpoints serve real user queries with results
- Error monitoring captures first production error
- Tests pass in CI
- English locale renders for international users

**Measurement approach:**
- Manual endpoint verification for infrastructure actions
- Git diff for cleanup actions
- Build exit code for build verification
- Test runner output for test framework

---

## 8. Open Unknowns

| Unknown | Impact | Source Artifact |
|---|---|---|
| PA API credentials availability timeline | May delay ACT-001 completion | Project Overview |
| Hostinger PostgreSQL compatibility with migration scripts | Migration may need adjustments | Project Overview |
| Whether `dist/` is actually stale or build log was just truncated | ACT-004 scope may be smaller | Project Overview (build log) |
| English translation quality/resourcing | ACT-007 effort estimate may vary | Project Overview |
| npm audit results (not yet run) | May generate additional actions | Project Overview (dependency review) |
