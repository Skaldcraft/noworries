# Handoff Package: NoWorries (noworries.gift)

**Version:** v1.0  
**Date:** 2026-05-29  

---

## 1. Package Metadata

| Field | Value |
|---|---|
| Project | NoWorries (noworries.gift) |
| Date | 2026-05-29 |
| Package Version | v1.0 |
| Gatekeeper Decision | Conditional |
| Producing Builder Role | Technical Lead |
| Receiving Builder Role | Receiving Builder (any agent-capable tool or development team) |
| Changelog | Initial package |

---

## 2. Executive Transfer Summary

This package transfers NoWorries, a pre-publication Spanish-market gift recommendation SPA, from its current state to execution-ready. The project is well-architected (React + Vite + Express + PostgreSQL + Amazon PA API) with strong SEO foundations, but remains in pre-publication: neither the Amazon PA API nor PostgreSQL are configured in production, meaning all product data is mock/fallback and search returns 503. Six mandatory fixes (documented in Section 7) must be completed before the site can serve live users. The most important thing to know: **configure PA API and PostgreSQL credentials in Hostinger hPanel first** — everything else depends on these being live. This package includes the execution plan, risk register, and a day-by-day first-week start guide. It does NOT include live API credentials, database dumps, or access to the Hostinger hosting panel — those must be obtained separately.

---

## 3. Source Traceability

| Artifact | Date | Coverage Status | Confidence |
|---|---|---|---|
| Project Overview | 2026-05-29 | Complete | High |
| Action Planner (Delivery) | 2026-05-29 | Complete | High |
| Action Planner (Re-Entry) | 2026-05-29 | Complete (6 mandatory fixes) | High |
| Security Review | 2026-05-29 | Complete | High |
| Readiness Gatekeeper (Hold-1) | 2026-05-29 | Complete | Medium |
| Readiness Gatekeeper (Re-Entry → Conditional) | 2026-05-29 | Complete | Medium |

---

## 4. Current-State Snapshot

### Architecture Highlights
- React 18 SPA with Vite 7.3 build tooling, Tailwind CSS 3.4, Framer Motion 11
- Express 4 backend with 3 server variants (full, proxy, ping-only)
- PostgreSQL full-text search with synonym expansion and typo tolerance
- Amazon PA API 5.0 proxy with AWS SigV4 signing
- 24 recipient profiles × 4 budget ranges = 96 filter combinations
- 6 editorial slot types for gift classification

### Critical Risks Active (from Risk Register)

| Risk | Severity | Status |
|---|---|---|
| PA API not configured — all product data is mock | Critical | Plan exists (ACT-001R) |
| PostgreSQL not configured — search returns 503 | Critical | Plan exists (ACT-002R) |
| Hardcoded default DB passwords in source | High | Plan exists (ACT-003R) |
| api-proxy.js has no security headers | High | Plan exists (ACT-004R) |
| Build output unverified | Medium | Plan exists (ACT-005R) |
| AI discoverability posture unclear | Low | Plan exists (ACT-006R) |

### English Locale Status
Non-functional — both `en` and `es` locale keys load the same Spanish translation file. Deferred to later.

---

## 5. Prioritized Execution Plan

### Now (Quick wins — 6 mandatory fixes)

| ID | Title | Owner Profile | Effort | First Action |
|---|---|---|---|---|
| ACT-001R | Configure Amazon PA API credentials | DevOps / Platform Engineer | S | Obtain PA API credentials from affiliate-program.amazon.es |
| ACT-002R | Configure PostgreSQL and run migrations | DevOps / Platform Engineer | M | Set DB env vars in Hostinger hPanel |
| ACT-003R | Remove hardcoded default DB passwords | Backend Engineer | S | Grep for `password: 'postgres'` in all source files |
| ACT-004R | Add security headers to api-proxy.js | Backend Engineer | S | Copy CSP/HSTS/XFO middleware from static-server.js |
| ACT-005R | Complete production build and verify dist/ | Frontend Engineer | S | Run `npm run lint && npm run build` |
| ACT-006R | Add AI bot rules and FAQ schema | Documentation Lead | S | Edit public/robots.txt and add LD+JSON FAQ |

### Next (Near-term — after mandatory fixes)

| ID | Title | Owner Profile | Effort | Prerequisites |
|---|---|---|---|---|
| ACT-007 | Implement English locale with translations | Frontend Engineer | L | None |
| ACT-008 | Set up automated testing framework | QA Engineer | M | None |
| ACT-009 | Add error monitoring (Sentry) | DevOps / Platform Engineer | S | None |
| ACT-010 | Run dependency audit and patch CVEs | Backend Engineer | S | None |
| ACT-011 | Search relevance testing and tuning | Backend Engineer | M | ACT-002R |
| ACT-012 | Configure image CDN | DevOps / Platform Engineer | M | ACT-005R |

### Later (Strategic roadmap)

| ID | Title | Rationale | Prerequisites | Effort |
|---|---|---|---|---|
| ACT-013 | CI/CD pipeline (GitHub Actions) | Requires tests + stable build | ACT-005R, ACT-008 | M |
| ACT-014 | Uptime monitoring and alerting | Requires error monitoring foundation | ACT-009 | S |
| ACT-015 | Complete SEO/AEO schema types | Lower urgency; partial already present | ACT-007 | M |
| ACT-016 | Access logs and audit trail | Requires DB + monitoring maturity | ACT-002R, ACT-009 | M |

### Dependency Sequence

```
ACT-001R  (PA API)  — no deps
ACT-002R  (PostgreSQL) — no deps
ACT-003R  (passwords) — no deps
ACT-004R  (headers) — no deps
ACT-005R  (build) — no deps
ACT-006R  (AI bots) — no deps

All 6 Now actions run in parallel.

After Now → Next:
  ACT-001R → ACT-010 (PA API live → verify dependencies)
  ACT-002R → ACT-011 (DB live → tune search)
  ACT-005R → ACT-012 (build verified → CDN)
  ACT-007 → ACT-015 (English locale → English SEO)
  ACT-009 → ACT-014 (error tracking → monitoring)
  ACT-008 + ACT-013 (testing → CI/CD)
```

---

## 6. Risk and Control Register

| ID | Risk | Severity | Mitigation Status | Quality Gate | Rollback Note |
|---|---|---|---|---|---|
| PO-001 | PA API not configured | Critical | Mitigated (ACT-001R) | POST /api/products returns 200 with live price | Remove env vars → 503 fallback |
| PO-002 | PostgreSQL not configured | Critical | Mitigated (ACT-002R) | GET /api/gifts/search returns 200 | Remove DB env vars → 503 |
| SEC-002 | Default DB password in server | High | Mitigated (ACT-003R) | No `password: 'postgres'` in source | Revert to default |
| SEC-003 | Hardcoded passwords in tools | High | Mitigated (ACT-003R) | Same as SEC-002 | Revert to hardcoded |
| SEC-010 | api-proxy.js no security headers | High | Mitigated (ACT-004R) | All 6 security headers present | Remove middleware block |
| SEC-005 | No audit logging | Medium | Open | Request logging middleware | — |
| SEC-012 | Unaudited dependency chain | Medium | Open | npm audit 0 critical/high | — |
| PO-005 | Build output unverified | Medium | Mitigated (ACT-005R) | npm run build exits 0 | Rebuild from clean checkout |
| PO-006 | AI discoverability gaps | Low | Mitigated (ACT-006R) | robots.txt + FAQ schema | Revert robot.txt |

**Open risks flagged:** SEC-005 and SEC-012 remain open with no current action plan. These are Medium severity and do not block the Conditional path, but should be addressed in the Next execution phase.

---

## 7. Mandatory Conditions

Reproduced verbatim from the Gatekeeper Re-Entry report:

| Condition | Owner Profile | Acceptance Criterion | Effort |
|---|---|---|---|
| Complete ACT-001R before first execution sprint | DevOps / Platform Engineer | `POST /api/products` returns 200 with live price | S |
| Complete ACT-002R before search-dependent features | DevOps / Platform Engineer | `GET /api/gifts/search` returns 200 | M |
| Complete ACT-003R before production DB connection | Backend Engineer | Zero `password: 'postgres'` in source | S |
| Complete ACT-004R if api-proxy.js is used | Backend Engineer | All 6 security headers present | S |
| Complete ACT-005R before any deploy action | Frontend Engineer | `npm run build` exits 0 | S |
| Complete ACT-006R before public launch | Documentation Lead | robots.txt has AI bot rules; FAQ schema validates | S |
| Assemble Handoff Package before execution | Technical Lead | Complete v1.0 package | S |

---

## 8. First-Week Start Guide

### Day 1 — Credentials and Access

- **Objective:** Confirm all required credentials are available and environment access works.
- **Actions:**
  1. Verify Hostinger hPanel access and Node.js configuration page.
  2. Obtain or confirm Amazon PA API credentials (access key + secret key from affiliate-program.amazon.es).
  3. Confirm PostgreSQL credentials from Hostinger (or create database if not existing).
  4. Run `git pull origin main` and confirm working tree clean.
- **Required inputs:** Hostinger hPanel credentials, Amazon Associate account access, PostgreSQL database credentials.
- **End-of-day check:** Can you access all three external dependencies (Hostinger, Amazon, PostgreSQL credentials)?

### Day 2 — Configure Infrastructure (ACT-001R + ACT-002R)

- **Objective:** Set PA API and PostgreSQL environment variables in Hostinger.
- **Actions:**
  1. Set `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY` in Hostinger hPanel Environment Variables.
  2. Set `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` in Hostinger hPanel.
  3. Restart Node.js app in hPanel.
  4. Test: `curl https://noworries.gift/api/health` — expect `{"status":"healthy","database":"up"}`
  5. Test: `curl -X POST https://noworries.gift/api/products -H 'Content-Type: application/json' -d '{"asin":"XXXXXXXXXX"}'` — expect 200 with price.
  6. Run all 7 migration files via psql against production database.
  7. Test: `curl https://noworries.gift/api/gifts/search?q=papa` — expect 200 with gifts array.
- **Required inputs:** Credentials from Day 1, migration files in `migrations/`.
- **End-of-day check:** Do PA API and search endpoints return 200?

### Day 3 — Security Hardening and Build (ACT-003R, ACT-004R, ACT-005R)

- **Objective:** Fix default credentials, add security headers, verify build.
- **Actions:**
  1. Run `rg "password.*postgres" --include='*.{js,mjs}'` in repo root to find all hardcoded passwords.
  2. Edit each file to use `process.env.PGPASSWORD || 'postgres'` with startup warning.
  3. Extract security header middleware from `static-server.js:146-167` and add to `api-proxy.js`.
  4. Test api-proxy headers: `node server/api-proxy.js & curl -I http://localhost:3000`
  5. Run `npm run lint && npm run build` — confirm both pass.
  6. Verify `dist/` contains `index.html` and `assets/` with hashed filenames.
- **Required inputs:** Local development environment, git access.
- **End-of-day check:** Lint and build pass; security headers confirmed on api-proxy.

### Day 4 — AI Discoverability and Documentation (ACT-006R)

- **Objective:** Configure AI bot rules and add FAQ structured data.
- **Actions:**
  1. Edit `public/robots.txt`: add `User-agent: GPTBot`, `ClaudeBot`, `PerplexityBot`, `GoogleOther` with `Allow: /`.
  2. Validate robots.txt with Google's robots.txt tester.
  3. Add `FAQPage` LD+JSON to at least one page (recommended: `/como-funciona` or a profile page).
  4. Validate with Schema.org validator.
  5. Commit all changes and push to `main`.
- **Required inputs:** Git access, Schema.org validator.
- **End-of-day check:** robots.txt has AI bot rules; FAQ schema validates.

### Day 5 — Verification and Handoff

- **Objective:** Confirm all mandatory conditions are met and prepare for execution continuation.
- **Actions:**
  1. Run through the Gatekeeper acceptance criteria checklist (Section 7).
  2. Verify all 6 mandatory conditions pass.
  3. Update this handoff package to v1.1 with the execution results.
  4. If all conditions pass: proceed to Next actions (ACT-007 through ACT-012).
  5. If any condition fails: document the blocker and return to Gatekeeper for re-evaluation.
- **Required inputs:** Completed fixes from Days 1-4, this package.
- **End-of-day check:** Are all 6 mandatory conditions met?

---

## 9. Re-Review and Governance Plan

- **Checkpoint cadence:** Weekly during execution of Now actions; biweekly during Next actions.
- **Acceptance criteria for Conditional conditions:** See Section 7. All 6 must pass before the project can transition from Conditional to Proceed.
- **Trigger conditions for returning to Gatekeeper:**
  - Any mandatory condition fails acceptance for more than 5 working days.
  - Scope expands beyond the execution plan without documented approval.
  - Either ACT-001R or ACT-002R proves infeasible (credentials unobtainable, DB incompatible).
- **Owner profile for governance:** Technical Lead monitors overall compliance. Each action owner verifies their own acceptance criteria.
- **Escalation path:** If any condition fails, produce a blocker report and return to Readiness Gatekeeper. If this occurs (making this Hold-3), ESCALATION_REQUIRED is triggered and a human decision authority must intervene.

---

## 10. Open Unknowns and Assumptions

| Unknown | Source Artifact | Impact if Unresolved | Recommended Action |
|---|---|---|---|
| PA API credentials availability timeline | Project Overview | Delays ACT-001R and entire launch | Request credentials immediately on Day 1 |
| Hostinger PostgreSQL compatibility | Project Overview | Migration scripts may need adjustments | Test dry-run on first DB access |
| Whether `dist/` is stale or build was actually successful | Project Overview (build log truncated) | ACT-005R may be a no-op | Run build and compare with existing dist/ |
| English locale translation quality/resourcing | Project Overview | ACT-007 effort estimate may vary | Start translation work in parallel |
| npm audit results (not yet run) | Security Review | May reveal urgent CVEs requiring additional Now actions | Run audit on Day 1 |
| No penetration test performed | Security Review | Undiscovered vulnerabilities | Schedule pen test before public launch |
| Cookiebot GDPR compliance details | Security Review | Non-compliance risk | Verify Cookiebot configuration independently |
