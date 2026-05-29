# Security Review: NoWorries

**Mode:** Comprehensive  
**Date:** 2026-05-29  
**Source artifact:** Project Overview (`noworries_project-overview_20260529.md`)  
**Confidence:** High (source-accessible review; no penetration testing performed)

---

## 1. Security Assessment Summary

**Scope evaluated:** All 6 analysis domains. Source code, configuration, server code, and infrastructure definitions available. No live production system access.

**Top 3 most critical findings:**
1. **SEC-003:** Default PostgreSQL credentials hardcoded in 4 source files — deployment risk if `.env` not set.
2. **SEC-004:** No authentication or access control on any API endpoint — all endpoints are public.
3. **SEC-001:** Amazon PA API credentials absent in production — not a vulnerability but a functional gap with security implications (dependency on fallback data correctness).

**Security maturity snapshot:** Moderate. The project has thoughtful security practices (CSP, HSTS, rate limiting, prepared SQL statements, AWS SigV4 signing) but lacks authentication, access control, input sanitization validation, audit logging, and dependency vulnerability management. The largest risk is the hardcoded default DB credentials in development scripts, which could be accidentally deployed.

**What was not assessed:** Penetration testing, OWASP Top 10 manual review, compliance audit (GDPR/PCI-DSS), third-party API security (Amazon PA API, Cookiebot).

---

## 2. Vulnerability Inventory

| ID | Title | Domain | Severity | Confidence | Component | Status |
|---|---|---|---|---|---|---|
| SEC-001 | Amazon PA API credentials not configured in production | Configuration & Infrastructure | Medium | High | `server/amazon-api.js` | Confirmed |
| SEC-002 | Server uses insecure default DB credentials | Configuration & Infrastructure | High | High | `server/static-server.js:67` | Confirmed |
| SEC-003 | Hardcoded PostgreSQL password in multiple source files | Configuration & Infrastructure | High | High | `migrate.js:9`, `tools/test-db.js:9`, `tools/load-gifts.js:19`, `tools/search-stress-test.js:11` | Confirmed |
| SEC-004 | No authentication on any API endpoint | Authentication & Access Control | High | High | `server/static-server.js` | Confirmed |
| SEC-005 | No audit logging for security-relevant events | Observability & IR | Medium | High | `server/static-server.js` | Confirmed |
| SEC-006 | Gainsight POC site key exposed in client-side source | Data Handling & Exposure | Low | High | `index.html:60` | Confirmed |
| SEC-007 | No CSRF protection on POST endpoints | Input Handling & Injection | Medium | High | `server/static-server.js` | Confirmed |
| SEC-008 | API endpoints accept arbitrary input without validation beyond length | Input Handling & Injection | Medium | High | `server/static-server.js` | Confirmed |
| SEC-009 | Cookiebot CMP is a single point of failure for GDPR compliance | Configuration & Infrastructure | Medium | Medium | `index.html:18` | Suspected |
| SEC-010 | `api-proxy.js` has no security headers configured | Configuration & Infrastructure | High | High | `server/api-proxy.js` | Confirmed |
| SEC-011 | `ping-only.js` has minimal security posture | Configuration & Infrastructure | Low | High | `server/ping-only.js` | Confirmed |
| SEC-012 | Unaudited dependency supply chain | Dependency & Supply Chain | Medium | Low | `package.json` | Suspected |

---

### SEC-001: Amazon PA API credentials not configured in production
- **Domain:** Configuration & Infrastructure
- **Type:** CWE-778 (Insufficient Logging)
- **Severity:** Medium
- **Confidence:** High
- **Affected Component:** `server/amazon-api.js:124-132`
- **Status:** Confirmed
- **Evidence:** Function `handleProductsRequest` returns 503 when `AMAZON_ACCESS_KEY` or `AMAZON_SECRET_KEY` is absent. Startup warning in `static-server.js:33` documents that keys are intentionally optional.
- **Risk Narrative:** When credentials are absent, all product data falls back to local `gifts.json` data. This is a graceful degradation but means product pricing, availability, and images are static/unverified. An attacker could manipulate the local data source to display incorrect pricing — though git history would expose such tampering.
- **Remediation:** Configure `AMAZON_ACCESS_KEY`, `AMAZON_SECRET_KEY` environment variables in Hostinger hPanel. Verify with a test API call.
- **Acceptance Criterion:** `POST /api/products` with valid ASIN returns 200 and non-null price/image data.
- **Effort:** S
- **Rollback Note:** Remove env vars to revert to 503 fallback.

### SEC-002: Server uses insecure default DB credentials
- **Domain:** Configuration & Infrastructure
- **Type:** CWE-798 (Use of Hardcoded Credentials)
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `server/static-server.js:62-71`
- **Status:** Confirmed
- **Evidence:** `new Pool({ password: process.env.PGPASSWORD || 'postgres' })`. A startup warning (`[startup] WARNING: PGPASSWORD is set to the default value 'postgres'`) exists but does not prevent startup.
- **Risk Narrative:** If PostgreSQL is running (even locally) with default credentials, an attacker with network access could read/write the gifts database. In production, if env vars are accidentally unset, the server would attempt to connect to `127.0.0.1:5432` with `postgres/postgres` — potentially Hostinger's shared PostgreSQL if misconfigured.
- **Remediation:** Remove the `|| 'postgres'` fallback. Require explicit env var configuration. Alternatively, provide a startup-hardening flag that rejects default credentials.
- **Acceptance Criterion:** `server/static-server.js` does not contain a default PostgreSQL password.
- **Effort:** S
- **Rollback Note:** Restore the default password fallback.

### SEC-003: Hardcoded PostgreSQL password in multiple source files
- **Domain:** Configuration & Infrastructure
- **Type:** CWE-798 (Use of Hardcoded Credentials)
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `migrate.js:9`, `tools/test-db.js:9`, `tools/load-gifts.js:19`, `tools/search-stress-test.js:11`
- **Status:** Confirmed
- **Evidence:** All four scripts contain literal `password: 'postgres'` without env var indirection.
- **Risk Narrative:** These scripts are intended for local development but could be committed, shared, or accidentally executed against a non-local database. A user cloning the repo and running `node migrate.js` without setting env vars would connect with default credentials.
- **Remediation:** Replace hardcoded `'postgres'` with `process.env.PGPASSWORD || 'postgres'` (maintaining dev convenience while allowing override). Add startup warning when default is used.
- **Acceptance Criterion:** No file in `tools/` or project root contains a literal `password: 'postgres'` without an env var override mechanism.
- **Effort:** S
- **Rollback Note:** Revert to hardcoded defaults.

### SEC-004: No authentication on any API endpoint
- **Domain:** Authentication & Access Control
- **Type:** CWE-306 (Missing Authentication)
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `server/static-server.js` — all `/api/*` endpoints
- **Status:** Confirmed
- **Evidence:** None of the API endpoints (`/api/products`, `/api/gifts/search`, `/api/gifts/suggest`, `/api/search/insights`, `/api/search/log`, `/api/gifts`) check for authentication tokens, API keys, or session identifiers.
- **Risk Narrative:** Any internet client can query the search API, log search events (potentially injecting data), and access search insights. While the data is not sensitive (gift catalog + search logs with anonymized IPs), an attacker could: (a) perform data scraping via the search API, (b) inject bogus search log entries, (c) enumerate the gift catalog. Rate limiting mitigates bulk scraping but does not prevent targeted queries.
- **Remediation:** Evaluate whether APIs need authentication. For a public gift recommendation site, unauthenticated search may be acceptable. If search insights are sensitive, add API key or IP allowlisting for `/api/search/insights` and `/api/gifts`. Add CSRF tokens for POST endpoints.
- **Acceptance Criterion:** Risk documented and accepted, OR authentication added to sensitive endpoints.
- **Effort:** M
- **Rollback Note:** Remove authentication middleware.

### SEC-005: No audit logging for security-relevant events
- **Domain:** Observability & Incident Response
- **Type:** CWE-778 (Insufficient Logging)
- **Severity:** Medium
- **Confidence:** High
- **Affected Component:** `server/static-server.js` (entire application)
- **Status:** Confirmed
- **Evidence:** Search queries are logged to `search_logs` table. No security-relevant events are logged: failed requests, rate limit hits, invalid input attempts, 4xx/5xx responses.
- **Risk Narrative:** Without security event logging, an ongoing attack (scraping, injection attempt, credential stuffing) would be invisible until the attacker causes operational impact. Incident response would have no forensic data.
- **Remediation:** Add request logging middleware that records: request method/path/status, client IP (anonymized), user-agent, response time. Log rate-limit violations separately.
- **Acceptance Criterion:** Application logs include request method, path, status code, client IP (anonymized), and response time for all requests.
- **Effort:** M

### SEC-006: Gainsight POC site key exposed in client-side source
- **Domain:** Data Handling & Exposure
- **Type:** CWE-200 (Information Exposure)
- **Severity:** Low
- **Confidence:** High
- **Affected Component:** `index.html:60`
- **Status:** Confirmed
- **Evidence:** `window.gainSightConfig = { siteKey: '960ec3fbef7544e2', apiUrl: 'http://localhost:3002' }` is exposed in the HTML source. Code is gated by `localhost` check.
- **Risk Narrative:** The site key is for a local-only development analytics tool (Gainsight POC). It is only active on `localhost`, so there is no production exposure. The `apiUrl` pointing to `localhost:3002` would fail harmlessly in production. Low risk.
- **Remediation:** For production readiness, wrap in a build-time conditional or remove the POC code entirely.
- **Acceptance Criterion:** Gainsight POC code is removed or wrapped in a build-time flag.
- **Effort:** S

### SEC-007: No CSRF protection on POST endpoints
- **Domain:** Input Handling & Injection
- **Type:** CWE-352 (Cross-Site Request Forgery)
- **Severity:** Medium
- **Confidence:** High
- **Affected Component:** `POST /api/products`, `POST /api/search/log`
- **Status:** Confirmed
- **Evidence:** POST endpoints accept `application/json` and do not check for CSRF tokens or origin/referer headers. `express.json()` middleware parses JSON body without origin validation.
- **Risk Narrative:** A malicious site could make a cross-origin POST to `/api/search/log` to inject fraudulent search log data. The `/api/products` endpoint is read-only (no side effects), so CSRF there is harmless. The logging endpoint could be used to pollute analytics.
- **Remediation:** Add origin/referer validation middleware for POST endpoints. For the logging endpoint, consider making it a GET request with signed parameters, or add a simple CSRF token.
- **Acceptance Criterion:** POST endpoints validate Origin or Referer header against allowed origins.
- **Effort:** S

### SEC-008: API endpoints accept arbitrary input without validation beyond length
- **Domain:** Input Handling & Injection
- **Type:** CWE-20 (Improper Input Validation)
- **Severity:** Medium
- **Confidence:** High
- **Affected Component:** `server/static-server.js` — search, suggest, and search/log endpoints
- **Status:** Confirmed
- **Evidence:** Search endpoint validates query length (200 chars) and uses parameterized queries (safe from SQL injection). But no validation of: (a) `tier` and `price_range` filter values (expected against known enum), (b) `recipient` free-text field, (c) search log fields like `client_session`, `search_tier`, `source`.
- **Risk Narrative:** Parameterized queries prevent SQL injection. However, unvalidated filter values and log fields could allow: oversized/type-confused inputs causing unexpected behavior, or log injection (fake data in analytics). The `recipient` field uses `ILIKE` with a `%` prefix, which cannot use indexes — potential for slow query attacks if high-cardinality values are supplied.
- **Remediation:** Validate enum fields (`tier`, `price_range`) against known values. Validate/sanitize free-text fields with stricter patterns.
- **Acceptance Criterion:** Filter parameters validated against enumeration where applicable.
- **Effort:** S

### SEC-009: Cookiebot CMP is single point of failure for GDPR compliance
- **Domain:** Configuration & Infrastructure
- **Type:** CWE-1104 (Use of Unmaintained Third-Party Component)
- **Severity:** Medium
- **Confidence:** Medium
- **Affected Component:** `index.html:18`
- **Status:** Suspected
- **Evidence:** The entire GDPR consent mechanism depends on Cookiebot's CDN. If Cookiebot is unreachable, the `data-blockingmode="auto"` configuration would block all cookies/scripts until Cookiebot loads — potentially breaking the site.
- **Risk Narrative:** A Cookiebot CDN outage would: (a) block all Google Analytics tracking, (b) show a non-functional consent banner, (c) potentially break page rendering depending on Cookiebot's auto-blocking behavior. This is an operational risk, not a data security risk, but has GDPR compliance implications.
- **Remediation:** Implement a Cookiebot availability timeout or fallback. Alternatively, use a self-hosted or multi-CDN consent solution.
- **Acceptance Criterion:** Site functions (with reduced tracking) if Cookiebot CDN is unreachable.
- **Effort:** M

### SEC-010: `api-proxy.js` has no security headers
- **Domain:** Configuration & Infrastructure
- **Type:** CWE-693 (Protection Mechanism Failure)
- **Severity:** High
- **Confidence:** High
- **Affected Component:** `server/api-proxy.js`
- **Status:** Confirmed
- **Evidence:** Unlike `static-server.js` (which has CSP, HSTS, X-Frame-Options, etc.), `api-proxy.js` has zero security middleware. It only serves static files and SPA fallback.
- **Risk Narrative:** If `api-proxy.js` is deployed to production (it's a documented alternative), users would receive responses without CSP, HSTS, X-Content-Type-Options, or X-Frame-Options headers — exposing them to clickjacking, MIME sniffing, and downgrade attacks.
- **Remediation:** Add the same security header middleware from `static-server.js` to `api-proxy.js`. Consider extracting shared middleware.
- **Acceptance Criterion:** `api-proxy.js` sets CSP, HSTS, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy headers.
- **Effort:** S

### SEC-011: `ping-only.js` has minimal security posture
- **Domain:** Configuration & Infrastructure
- **Type:** CWE-693 (Protection Mechanism Failure)
- **Severity:** Low
- **Confidence:** High
- **Affected Component:** `server/ping-only.js`
- **Status:** Confirmed
- **Evidence:** Only exposes `/ping`, `/api/health`, `/api/ready`. No sensitive data. Acceptable for a health-check-only server.
- **Risk Narrative:** Minimal risk — health endpoints expose no user data. Accept as-is.
- **Remediation:** None required. Document as low-risk.
- **Acceptance Criterion:** N/A — accepted risk.

### SEC-012: Unaudited dependency supply chain
- **Domain:** Dependency & Supply Chain
- **Type:** CWE-1104 (Use of Unmaintained Third-Party Component)
- **Severity:** Medium
- **Confidence:** Low
- **Affected Component:** `package.json` (40+ dependencies)
- **Status:** Suspected
- **Evidence:** No `npm audit` has been run. Known-risk dependencies cannot be confirmed without running an audit.
- **Risk Narrative:** 40+ dependencies (including 8 `@radix-ui/*` packages, `framer-motion`, `i18next`, `pg`, `express`, etc.) may contain known CVEs. A dependency audit is the minimum due diligence before production launch.
- **Remediation:** Run `npm audit` and patch all Critical and High findings. Document blocked upgrades.
- **Acceptance Criterion:** `npm audit` returns no Critical or High vulnerabilities.
- **Effort:** S

---

## 3. Dependency Risk Report

| Dependency | Version | CVE(s) | CVSS | Status | Upgrade Path | Blocked? |
|---|---|---|---|---|---|---|
| **Audit not performed** | — | — | — | Unaudited | Run `npm audit` | Unknown |

**Note:** Package manifests are accessible (`package.json`, `package-lock.json`) but an `npm audit` execution was not performed as part of this review. The dependency risk report requires a live audit. This is noted as SEC-012.

---

## 4. Configuration and Infrastructure Findings

### Hardcoded Secrets
- **4 files** contain hardcoded `password: 'postgres'`: `migrate.js`, `tools/test-db.js`, `tools/load-gifts.js`, `tools/search-stress-test.js`
- **Server default:** `server/static-server.js` falls back to `'postgres'` if env var is unset
- **Partner tags** (`skaldcraft-21`, `noworriesgift-20`) exposed in `gifts.json` — these are public affiliate tags by design, not secrets

### Missing Security Headers
- `api-proxy.js` has **zero** security headers (no CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy)
- `static-server.js` has comprehensive headers (good)
- `ping-only.js` has minimal headers (acceptable)

### CORS and Rate Limiting
- Rate limiting present on all search endpoints (900/60s)
- Amazon PA API has dedicated rate limit (10/s)
- No CORS configuration — `api-proxy.js` and `ping-only.js` don't set CORS headers (Express default allows all origins)

### Logging and Observability
- Search queries logged to PostgreSQL (with anonymized IPs)
- No security event logging (4xx, 5xx, rate limit violations)
- No error tracking (Sentry, etc.)
- Global `uncaughtException`/`unhandledRejection` handlers suppress crash information

---

## 5. Remediation Roadmap

| Priority | Finding ID | Objective | Effort | Acceptance Criterion | Dependencies |
|---|---|---|---|---|---|
| **Now (Critical/High)** | SEC-002 | Remove default DB password from server | S | `static-server.js` requires explicit password | None |
| **Now** | SEC-003 | Remove hardcoded DB passwords from tools | S | No `password: 'postgres'` in source files | None |
| **Now** | SEC-010 | Add security headers to `api-proxy.js` | S | CSP + HSTS + XFO headers set | None |
| **Now** | SEC-012 | Run dependency audit | S | `npm audit` passes with 0 critical/high | None |
| **Next (Medium)** | SEC-004 | Document risk acceptance for unauthenticated APIs | S | Risk documented in project docs | None |
| **Next** | SEC-005 | Add request logging middleware | M | All requests logged with method/path/status/ip | None |
| **Next** | SEC-007 | Add origin validation for POST endpoints | S | POST endpoints validate Origin header | None |
| **Next** | SEC-008 | Add enum validation for filter parameters | S | Filter params validated against known values | None |
| **Later** | SEC-001 | Configure PA API credentials | S | PA API returns 200 with live data | ACT-001 (Action Planner) |
| **Later** | SEC-006 | Remove Gainsight POC code | S | No Gainsight code in production build | None |
| **Later** | SEC-009 | Cookiebot fallback strategy | M | Site functions without Cookiebot | None |

---

## 6. Hardening Recommendations

### Structural improvements beyond specific findings:

1. **Extract shared security middleware** — The security headers middleware in `static-server.js:146-167` should be extracted into a shared module (`server/security.js`) and used by all server variants. This prevents headless server variants from missing critical protections.

2. **Add Helmet.js** — Replace the manual security headers with `helmet` middleware for coverage completeness (35+ security headers including `helmet.frameguard()`, `helmet.hsts()`, `helmet.contentSecurityPolicy()`, `helmet.noSniff()`, `helmet.xssFilter()`, `helmet.referrerPolicy()`). Helmet is the Express ecosystem standard.

3. **Implement health-check-only separate from production** — The `ping-only.js` server is well-architected for health checks. Ensure the production server (`static-server.js`) is always the one exposed to traffic, with `ping-only.js` reserved for internal load balancer probes.

4. **Add structured logging** — Use `pino` or `winston` for JSON-structured logs with levels. This enables log aggregation if the project later adds observability tooling.

---

## 7. Gatekeeper Input: Gate G4 Evidence

| Finding ID | Title | Mitigation Status | Rationale |
|---|---|---|---|
| SEC-001 | PA API credentials not configured | Accepted | Intentional design; graceful fallback. Documented in startup warnings. |
| SEC-002 | Default DB credentials in server | **Open** | No mitigation. Must fix before gate passes. ACT-006 in Action Planner addresses this. |
| SEC-003 | Hardcoded passwords in tools | **Open** | No mitigation. Must fix before gate passes. ACT-006 addresses this. |
| SEC-004 | No API authentication | Accepted | Public API by design. Rate limiting mitigates abuse. Accepting risk. |
| SEC-005 | No audit logging | **Open** | No mitigation. Medium severity; acceptance depends on gatekeeper. |
| SEC-010 | api-proxy.js missing security headers | **Open** | No mitigation. Must fix before gate passes. |

**Gate G4 status: FAIL** — SEC-002, SEC-003, and SEC-010 are Open with no documented risk acceptance. SEC-005 is Open but Medium severity.

---

## 8. Action Planner Input: Security Actions

| Suggested Title | Priority | Effort | Owner Profile | Acceptance Criterion | Dependency |
|---|---|---|---|---|---|
| Fix default DB credentials (SEC-002, SEC-003) | Now | S | Backend Engineer | No `password: 'postgres'` in source files | None |
| Add security headers to api-proxy.js (SEC-010) | Now | S | Backend Engineer | CSP + HSTS + XFO headers on api-proxy responses | None |
| Run dependency audit (SEC-012) | Now | S | Backend Engineer | `npm audit` 0 critical/high | None |
| Add request logging middleware (SEC-005) | Next | M | Backend Engineer | All requests logged with method/path/status | None |
| Add origin validation for POST endpoints (SEC-007) | Next | S | Backend Engineer | POST endpoints validate Origin header | None |
| Add filter parameter validation (SEC-008) | Next | S | Backend Engineer | Enum fields validated against known values | None |
| Remove Gainsight POC code (SEC-006) | Later | S | Frontend Engineer | No Gainsight code in production build | None |

---

## 9. Assumptions and Unknowns

| Item | Impact | Confidence |
|---|---|---|
| `npm audit` has not been run; CVE status unknown | Dependency risk is unquantified | Low |
| No penetration test performed | Undiscovered vulnerabilities may exist | Low (inherent) |
| Hostinger shared hosting security model unknown | Server isolation and network security assumed but unverified | Medium |
| Cookiebot GDPR compliance is assumed correct | Non-compliance would have legal implications | Medium |
| No secrets in git history (`.env` in `.gitignore`) | Verified only by `.gitignore` presence; git history not audited | Low |
| PA API keys are simply unconfigured, not invalid | Once set, they may still fail | Medium |

**Recommended follow-up:** `npm audit`, git history secret scan (e.g., `trufflehog` or `git secrets`), and a targeted penetration test focused on the search API after deployment.
