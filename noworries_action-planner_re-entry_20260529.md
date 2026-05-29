# Project Action Planner: NoWorries — Re-Entry Mode

**Mode:** Re-Entry (Hold Cycle 1)  
**Date:** 2026-05-29  
**Primary input:** Readiness Gatekeeper Hold report (`noworries_readiness-gatekeeper_20260529.md`)  
**Supporting artifacts:** Project Overview (`noworries_project-overview_20260529.md`), Security Review (`noworries_security-review_20260529.md`)

---

## 1. Planning Summary

**Scope:** Mandatory fixes only — 6 actions from the Gatekeeper Hold-1 report. No re-planning of the full backlog.

**Source artifacts consumed:**
- Gatekeeper Hold report (2026-05-29) — primary input
- Original Action Planner (2026-05-29) — for cross-reference of pre-existing actions
- Security Review (2026-05-29) — for SEC-010 specifics

**Total actions identified:** 6 (all in Now priority)

**Top expected outcomes:**
1. Amazon PA API and PostgreSQL operational in production — unblocks core features
2. Default credentials eliminated — removes deployment risk
3. All server variants secured — consistent security posture
4. Build verified and AI discoverability posture documented — deploy baseline established

**Conflicts resolved:** None new. Previous conflicts (default creds: Overview Medium → Security High → merged High) carried forward.

---

## 2. Action Backlog (Re-Entry — Hold Cycle 1)

| ID | Title | Hold Cycle | Source Finding | Severity | Impact | Effort | Owner Profile |
|---|---|---|---|---|---|---|---|
| ACT-001R | Configure Amazon PA API credentials in production | Hold-1 | PO Critical: PA API not configured + SEC-001 | Critical | 5 | S | DevOps / Platform Engineer |
| ACT-002R | Configure PostgreSQL and run all migrations | Hold-1 | PO Critical: PostgreSQL not configured | Critical | 5 | M | DevOps / Platform Engineer |
| ACT-003R | Remove hardcoded default DB passwords from all source files | Hold-1 | SEC-002, SEC-003 (High) + PO Medium | High | 4 | S | Backend Engineer |
| ACT-004R | Add security headers to api-proxy.js | Hold-1 | SEC-010 (High) | High | 4 | S | Backend Engineer |
| ACT-005R | Complete production build and verify dist/ | Hold-1 | PO Medium: Incomplete build log | Medium | 4 | S | Frontend Engineer |
| ACT-006R | Add AI bot rules to robots.txt and FAQ schema | Hold-1 | PO Low: AI discoverability gaps | Low | 3 | S | Documentation Lead |

**Note on previous plan cross-reference:** All 6 actions existed in the original Action Planner Now bucket (ACT-001→ACT-006). They were not completed before the Gatekeeper evaluation, triggering the Hold. No new actions are introduced in this re-entry cycle.

---

## 3. Dependency Map

```
ACT-003R (no deps, parallel with all)     ACT-004R (no deps, parallel with all)
ACT-005R (no deps, parallel with all)     ACT-006R (no deps, parallel with all)
ACT-001R (no deps, parallel with all)     ACT-002R (no deps, parallel with all)
  │
  └──→ All 6 can run fully in parallel
  └──→ After all complete: re-run Gatekeeper for Hold-2 evaluation
```

**Blockers:** None — all actions are independent.

**Parallel tracks:** All 6 actions can execute simultaneously with different owners.

---

## 4. Action Packages

### ACT-001R: Configure Amazon PA API credentials in production

- **Objective:** Enable live product pricing, availability, and images from Amazon PA API.
- **Scope:** Set `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY` env vars in Hostinger hPanel. Verify endpoint.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** Amazon PA API credentials from affiliate-program.amazon.es, Hostinger hPanel access.
- **Dependencies:** None.
- **Parallel with:** All other Re-Entry actions.
- **Effort:** S — 0.5 day, single contributor.
- **Risks and Mitigations:** Invalid or expired credentials — verify with test call before marking done.
- **Quality Gate:** `POST /api/products` with valid ASIN returns 200 with non-null price/image.
- **Rollback Note:** Remove env vars from hPanel to revert to 503 fallback.
- **Acceptance Criteria:**
  - Server restart with env vars set.
  - `curl -X POST https://noworries.gift/api/products -H 'Content-Type: application/json' -d '{"asin":"B0XXXXXXXX"}'` returns 200.
  - Response includes non-null `price`, `title`, `image`, `affiliate_url`.
  - Frontend card renders live price (no `isMock` flag).

### ACT-002R: Configure PostgreSQL and run all migrations

- **Objective:** Enable full-text search, suggestions, and search analytics.
- **Scope:** Set DB env vars in Hostinger hPanel. Execute 7 migration files in order. Verify endpoints.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** PostgreSQL host/port/credentials from Hostinger, psql client access.
- **Dependencies:** None.
- **Parallel with:** All other Re-Entry actions.
- **Effort:** M — 1-2 days (includes migration verification).
- **Risks and Mitigations:** Schema conflicts if migrations partially run — verify idempotency. Connection timeout — test connectivity separately.
- **Quality Gate:** `GET /api/gifts/search?q=papa` returns 200 with gifts array.
- **Rollback Note:** Remove DB env vars to revert endpoints to 503.
- **Acceptance Criteria:**
  - All 7 migration files execute without errors.
  - `GET /api/gifts/search?q=papa` → 200 with `gifts` array and `pagination`.
  - `GET /api/gifts/suggest?q=reg` → 200 with `suggestions`.
  - `/api/health` → `{"status":"healthy","database":"up"}`.

### ACT-003R: Remove hardcoded default DB passwords from all source files

- **Objective:** Eliminate deployment risk from `password: 'postgres'` defaults.
- **Scope:** Audit and fix: `server/static-server.js:67`, `migrate.js:9`, `tools/test-db.js:9`, `tools/load-gifts.js:19`, `tools/search-stress-test.js:11`.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** None.
- **Dependencies:** None.
- **Parallel with:** All other Re-Entry actions.
- **Effort:** S — half day.
- **Risks and Mitigations:** Changing dev tool defaults could break local workflows — add explicit warning when default is used rather than silent fallback.
- **Quality Gate:** `rg "password.*['\"]?postgres['\"]?" --include='*.{js,mjs}'` returns zero matches in `server/`, `tools/`, and root-level scripts.
- **Rollback Note:** Revert to previous password defaults.
- **Acceptance Criteria:**
  - `server/static-server.js:67` requires explicit `PGPASSWORD` env var (no fallback, or empty safe fallback).
  - `migrate.js`, `tools/test-db.js`, `tools/load-gifts.js`, `tools/search-stress-test.js` all use `process.env.PGPASSWORD || 'postgres'` with a startup warning printed to console when default is used.
  - Startup warning from `static-server.js` upgraded from `console.warn` to a gate that prevents startup in production if default is detected.

### ACT-004R: Add security headers to api-proxy.js

- **Objective:** Ensure `api-proxy.js` server variant has the same security protections as `static-server.js`.
- **Scope:** Copy security header middleware from `static-server.js:146-167` to `api-proxy.js`. Extract shared module recommended but not required.
- **Owner Profile:** Backend Engineer
- **Required Inputs:** Reference implementation in `static-server.js`.
- **Dependencies:** None.
- **Parallel with:** All other Re-Entry actions.
- **Effort:** S — half day.
- **Risks and Mitigations:** Adding headers could break existing responses if CSP is too restrictive — test against same origin set as `static-server.js`.
- **Quality Gate:** `api-proxy.js` responses include CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, X-XSS-Protection headers.
- **Rollback Note:** Remove the middleware block from `api-proxy.js`.
- **Acceptance Criteria:**
  - All 6 security headers present in `api-proxy.js` responses (check via `curl -I`).
  - Content-Security-Policy matches the policy in `static-server.js`.
  - HSTS max-age=31536000; includeSubDomains.
  - X-Frame-Options: DENY.

### ACT-005R: Complete production build and verify dist/

- **Objective:** Ensure a clean, healthy production build exists.
- **Scope:** Run `npm run lint` → `npm run build`. Verify `dist/` output structure. Spot-check output assets.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** Clean checkout, Node.js 20+, npm 10+.
- **Dependencies:** None.
- **Parallel with:** All other Re-Entry actions.
- **Effort:** S — half day.
- **Risks and Mitigations:** Lint errors may block build — resolve or document. Vite 7.3 compatibility confirmed.
- **Quality Gate:** `npm run build` exits 0; `dist/index.html` references hashed assets.
- **Rollback Note:** Previous build preserved in git — rebuild from clean checkout.
- **Acceptance Criteria:**
  - `npm run lint` passes with 0 errors.
  - `npm run build` exits 0.
  - `dist/` contains `index.html` + `assets/` with JS/CSS chunks.
  - `dist/index.html` references non-empty hashed asset filenames.

### ACT-006R: Add AI bot rules to robots.txt and FAQ schema

- **Objective:** Clarify AI discoverability posture and improve AEO eligibility.
- **Scope:** Add `User-agent` directives for GPTBot, ClaudeBot, PerplexityBot, GoogleOther to `public/robots.txt`. Add `FAQPage` LD+JSON to at least one content page.
- **Owner Profile:** Documentation Lead
- **Required Inputs:** Current `public/robots.txt`.
- **Dependencies:** None.
- **Parallel with:** All other Re-Entry actions.
- **Effort:** S — half day.
- **Risks and Mitigations:** Accidentally blocking all AI crawlers would harm discoverability — use `Allow: /` for all.
- **Quality Gate:** robots.txt contains AI bot rules; FAQ schema validates on Schema.org.
- **Rollback Note:** Revert to original `Allow: *` only; remove LD+JSON blocks.
- **Acceptance Criteria:**
  - `public/robots.txt` contains explicit rules for GPTBot, ClaudeBot, PerplexityBot, GoogleOther: all `Allow: /`.
  - At least one page contains `FAQPage` structured data that passes Schema.org validator.
  - `robots.txt` still allows all other crawlers.

---

## 5. Later Roadmap

Not applicable — Re-Entry mode scopes strictly to mandatory fixes. All non-mandatory items deferred to original Action Planner (ACT-007 through ACT-016).

---

## 6. Risk and Control Plan

| Risk | Severity | Mitigation | Quality Gate |
|---|---|---|---|
| PA API credentials invalid or revoked | Medium | Test with known-good ASIN before marking done | Test call returns 200 |
| PostgreSQL migration fails on production | Medium | Test dry-run on staging first | Dry-run passes |
| Security headers break api-proxy responses | Low | Same CSP policy as static-server.js (already tested) | curl -I verification |
| Default password fix breaks dev tooling | Low | Keep safe fallback with startup warning | Local dev test |

---

## 7. Success Metrics

**Leading indicators (immediate):**
- All 6 actions pass their acceptance criteria within 1 sprint
- No hardcoded `password: 'postgres'` remains
- `api-proxy.js` curl test shows security headers

**Lagging indicators (1 sprint after completion):**
- Gatekeeper Re-Entry (Hold-2) score ≥ 65
- Gate G4 and G5 convert to Pass
- Decision upgrades from Hold to Conditional or Proceed

**Measurement approach:** Manual verification per acceptance criterion. All 6 actions have binary pass/fail criteria.

---

## 8. Open Unknowns

None new introduced. All unknowns from original Action Planner Section 8 remain relevant. Additional unknowns from this cycle:

| Unknown | Impact | Resolution |
|---|---|---|
| Whether Hostinger provides PostgreSQL access suitable for the migration scripts | May require migration script adaptation | Test connectivity as first step of ACT-002R |
| Whether PA API credentials are available or need to be obtained | May delay ACT-001R | Verify credential status immediately |
| Whether `dist/` from original build is actually stale or the log was truncated | ACT-005R may be a no-op if build was successful | Run build and compare timestamps |
