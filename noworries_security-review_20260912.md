# Security Review — NoWorries

**Slug:** `noworries_security-review_20260912.md`
**Date:** 2026-09-12
**Mode:** Comprehensive
**Project:** NoWorries (`C:\Proyectos\NoWorries`)
**Reviewer Role:** Security Engineer
**Inputs:** Project Overview 2026-09-12, source inspection `server/static-server.js`, `server/api-proxy.js`, `server/ping-only.js`, `src/lib/profiles.js`, `public/.htaccess`, `package.json`, `.env.example`, `src/lib/telemetry.js`, `tools/*`, `migrate.js`, build artifact `dist/` (1945 modules verified)

> Constraint applied: Amazon PA API findings and SEO findings omitted per project phase deferral.

---

## 1. Security Assessment Summary

**Scope evaluated (Comprehensive — 6 domains):**

| Domain | Artifacts Evaluated | Depth |
|---|---|---|
| 1 Authentication and Access Control | `server/static-server.js` (rate limiters, `apiKeyAuth` on `/api/search/insights`), `server/api-proxy.js`, `server/ping-only.js` | Full |
| 2 Data Handling and Exposure | `server/static-server.js` (search_logs insert, `getAnonymizedIp`), `src/lib/telemetry.js` | Full |
| 3 Input Handling and Injection | `/api/gifts/search`, `/api/gifts/suggest`, `/api/search/log`, `/api/gifts` SQL + validation | Full |
| 4 Dependency and Supply Chain | `package.json`, `package-lock.json` | Inventory only — no `npm audit` executed |
| 5 Configuration and Infrastructure | `.env.example`, `.htaccess`, `Pool` config, `DEPLOYMENT_CONFIG`, `dist/` | Full |
| 6 Observability and Incident Response | Sentry wiring `server/static-server.js:49-56` + `src/lib/telemetry.js`, `dbHealthy`, `process.on` handlers | Full |

**Top 3 most critical findings (all High; no Critical):**

1. **SEC-002: Hardcoded default DB password fallback (`postgres`)** — `server/static-server.js:44-45` advierte pero no bloquea; 4 tool files con literal `password: 'postgres'`.
2. **SEC-003: Superficie pública sin auth + bypass de rate-limit por Host localhost** — `/api/gifts/search` 120/60s etc. sin auth; `skip: host === localhost` permite bypass.
3. **SEC-004: Headers de seguridad solo en entrypoint principal** — CSP/HSTS/XFO solo en `static-server.js:158-180`; `api-proxy.js` y `ping-only.js` sin headers.

**Postura general:** Mejorando pero pre-producción. Fixes verificados 2026-09-12: `profiles.js with {type:json}`, `RewriteBase /`, `dist` 1945 módulos, pool con `dbHealthy` + keep-alive, headers en servidor principal, Sentry 8.53 cableado pero DSN no documentado en `.env.example`.

**Confianza global:** High (evidencia file:line directa). Sin `npm audit` reduce confianza de supply chain a Medium.

**No evaluado:** Pen test/DAST, SAST, CVE cross-ref (sin audit), firewall PG Hostinger, historial git de secretos.

---

## 2. Vulnerability Inventory

| ID | Title | Domain | Severity | Confidence | Component | Status |
|---|---|---|---|---|---|---|
| SEC-002 | Hardcoded default DB password fallback | 5 Configuration | **High** | High | `server/static-server.js:67`, `migrate.js:9`, `tools/test-db.js:9`, `tools/load-gifts.js:19`, `tools/search-stress-test.js:11` | Confirmed |
| SEC-003 | Public API sin auth + bypass localhost | 1 Auth | **High** | High | `server/static-server.js:191-194`, `304`, `684`, `884` | Confirmed |
| SEC-004 | Security headers faltantes en servidores secundarios | 5 Configuration | **High** | High | `server/api-proxy.js`, `server/ping-only.js` vs `static-server.js:158-180` | Confirmed |
| SEC-005 | Validación solo por longitud; sin schema | 3 Input | Medium | High | `server/static-server.js:314-315`, `631-647`, `884-888` | Confirmed |
| SEC-006 | Audit logging limitado a `search_logs` | 6 Observability | Medium | High | `server/static-server.js:548-590` | Confirmed |
| SEC-007 | Sin CSRF (riesgo futuro con auth) | 1 Auth | Medium | Medium | `server/static-server.js` (sin csurf/Origin check) | Assumed |
| SEC-008 | Cookiebot SPOF + siteKey Gainsight expuesto (localhost-gated) | 5 Configuration | Medium | Medium | CSP allowlist + frontend siteKey | Confirmed |
| SEC-009 | `.env.example` sin PG* ni SENTRY_DSN | 5 Configuration | Medium | High | `.env.example:1-10` | Confirmed |
| SEC-010 | Supply chain no auditada | 4 Supply Chain | Medium | High | `package.json` 47 deps | Confirmed |
| SEC-011 | Sin CI/CD ni uptime monitor ni alerting `dbHealthy` | 6 Observability | Low | High | `server:89-96`, `253-266`; sin `.github/workflows` | Confirmed |
| SEC-012 | Inconsistencia anonimización IP | 2 Data Handling | Low | High | `112-130` vs `672` (`req.ip.replace`) | Confirmed |
| SEC-013 | `dbHealthy=false` en cualquier 500 genérico | 6 Observability | Low | Medium | `971-975` | Suspected |

### Detalle — High

**SEC-002: Hardcoded Default DB Password Fallback**
- **Domain:** 5 Configuration — CWE-798
- **Severity:** High — requiere acceso red a PG pero riesgo material
- **Confidence:** High
- **Component:** `server/static-server.js:44-45`, `74-83`; `migrate.js:6-9`, `tools/test-db.js:4-9`, `tools/load-gifts.js:15-20`, `tools/search-stress-test.js:6-11`
- **Status:** Confirmed
- **Evidence:** `static-server.js:44-45` solo advierte si `PGPASSWORD==='postgres'`; 4 tools con literal `password: 'postgres'` sin env indirection.
- **Risk Narrative:** Si env vars no seteadas en Hostinger, servidor intenta `postgres/postgres` contra PG compartido. Attacker con acceso a red Hostinger podría autenticarse.
- **Remediation:** Fail-fast en servidor principal si `!PGPASSWORD || PGPASSWORD==='postgres'` (salvo `ALLOW_DEFAULT_PG`); tools con `process.env.PGPASSWORD` + warning + `rg` en CI.
- **Acceptance Criterion:** `grep -R password.*postgres server/` = 0 literales; `PGPASSWORD=postgres node server/static-server.js` exit 1; `.env.example` documenta `PGPASSWORD`
- **Effort:** S
- **Rollback Note:** Restaurar guard warning-only

**SEC-003: Public API sin auth + bypass localhost**
- **Domain:** 1 Auth — CWE-306/307
- **Severity:** High — anónimo, riesgo de scraping/DoS con datos públicos
- **Confidence:** High
- **Component:** `191-194` skip host, `304` search, `684` suggest, `884` gifts sin limiter
- **Status:** Confirmed
- **Evidence:** `skip: host==='localhost'` bypasa todo limiter si cliente envía `Host: localhost`; `GET /api/gifts` sin limiter.
- **Risk Narrative:** Enumeración de catálogo paginado + burst que dispara `dbHealthy=false` cascade; `trust proxy:1` permite spoof `X-Forwarded-For` si proxy no sanitiza.
- **Remediation:** Eliminar `skip` en prod o gatear `ALLOW_LOCALHOST_BYPASS && NODE_ENV!=='production'`; añadir limiter a `GET /api/gifts`; validar `trust proxy` hops Hostinger.
- **Acceptance Criterion:** `Host: localhost` no bypasa en prod; `GET /api/gifts` respeta 120/60s; headers rate-limit presentes
- **Effort:** M
- **Rollback Note:** Restaurar `skip` 191-194

**SEC-004: Headers faltantes en entrypoints secundarios**
- **Domain:** 5 Configuration — CWE-693
- **Severity:** High — clickjacking/MIME sniff sin CSP/HSTS
- **Confidence:** High
- **Component:** `server/api-proxy.js:52-58`, `server/ping-only.js:8-35` vs `static-server.js:158-180`
- **Status:** Confirmed
- **Evidence:** `static-server.js` 6 headers verificados; secundarios 0 hits para `CSP|HSTS|Frame-Options`.
- **Risk Narrative:** Si se despliega `api-proxy.js` por error, usuarios sin CSP/HSTS.
- **Remediation:** Extraer `server/middleware/securityHeaders.js` compartido (helmet) e importar en 3 servidores; test `curl -I`.
- **Acceptance Criterion:** `curl -I /ping` y `/sitemap.xml` de cualquier servidor retornan `CSP`, `HSTS`, `XFO DENY`, `XCTO nosniff`
- **Effort:** S
- **Rollback Note:** Quitar import middleware

---

## 3. Dependency Risk Report

**Audit ejecutado:** No (`npm audit` no corrido 2026-09-12) — solo inventario.

| Dependency | Version | CVE(s) | CVSS | Status | Upgrade Path | Blocked? |
|---|---|---|---|---|---|---|
| `express` | `^4.21.2` | No auditado | — | Unknown | `npm audit fix` | No |
| `compression` | `^1.8.1` | — | — | Unknown | — | No |
| `express-rate-limit` | `^8.2.1` | — | — | Unknown | — | No |
| `pg` | `^8.20.0` | — | — | Unknown | — | No |
| `react`/`react-dom` | `^18.3.1` | — | — | Unknown | — | No |
| `react-router-dom` | `^7.17.0` | — | — | Unknown | — | No |
| `@sentry/node`/`react` | `^8.53.1` | — | — | Assumed current | stay 8.x | No |
| `vite` | `^7.3.1` | — | — | Unknown | track audit | No |
| `sharp` | `^0.34.5` | — | — | Unknown | rebuild after audit | Potential native |

Transitivas ~1945 módulos. Sin paquetes deprecados salvo `react-helmet` (ver Quality). Acción: `npm audit --audit-level=moderate` + `osv-scanner` + Dependabot.

---

## 4. Configuration and Infrastructure Findings

**Hardcoded secrets:** `server/static-server.js:44-45` warning no bloqueante; 4 tools con literales. Sin secretos en `.env.example` pero gap de doc es SEC-009. `app-config.js` sin secretos.

**Headers/CORS:** Principal PASS (CSP con `unsafe-inline` necesario para Cookiebot/GTM). Secundarios FAIL (SEC-004). CORS por defecto same-origin OK; no `Access-Control-Allow-Origin: *`. CSP `unsafe-inline` ensancha superficie — recomendar nonce a largo plazo.

**Container/IaC:** Sin Dockerfile/IaC; Hostinger asume `dist/` + `node server/static-server.js` (`package.json:10-11`). `.htaccess:8` `RewriteBase /` corregido; `RewriteRule ^ index.html [L]` gated `!-f/!-d`; `trust proxy:1` en principal y ping pero falta en `api-proxy.js`.

**Logging:** Sentry cableado (`49-56` init `SENTRY_DSN`, `964-967` handlers, `telemetry.js` lazy `VITE_SENTRY_DSN`) pero `.env.example` sin ambas vars. Pool resilience OK (`85-96` + `982-988` keep-alive). Solo `search_logs` para analytics, no trail de seguridad; IPs anonimizadas en search pero inconsistencia `672` usa `req.ip.replace`.

---

## 5. Suggested Prioritization for Action Planner Import

| Priority | Finding ID | Objective | Effort | Acceptance Criterion | Dependencies |
|---|---|---|---|---|---|
| **Next (High)** | SEC-002 | Eliminar fallback default password; fail-fast | S | `PGPASSWORD=postgres` exit 1; grep 0; `.env.example` doc | SEC-009 |
| **Next (High)** | SEC-004 | Unificar headers en todos los entrypoints | S | `curl -I` CSP/HSTS/XFO/XCTO en 3 servidores | — |
| **Next (High)** | SEC-003 | Endurecer rate limiting; eliminar bypass localhost | M | `Host: localhost` no bypasa prod; `GET /api/gifts` limitado | SEC-004 |
| **Later (Medium)** | SEC-009 | Completar `.env.example` PG*+SENTRY | S | lista `PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD SENTRY_DSN VITE_SENTRY_DSN PORT` | SEC-002 |
| **Later (Medium)** | SEC-010 | Correr audit deps | S | `npm audit` adjunto; CVEs triaged | — |
| **Later (Medium)** | SEC-005 | Validación schema (zod) | M | params `/api/*` validados; 400 en violación | — |
| **Later (Medium)** | SEC-006 | Logging estructurado seguridad | M | JSON logs 429/5xx/dbHealthy; IP anonimizada | SEC-011 |
| **Later (Medium)** | SEC-008 | Mitigar Cookiebot SPOF + Gainsight | M | CSP nonce/hash; Cookiebot async fallback | SEC-004 |
| **Later (Low)** | SEC-012 | Normalizar anonimización IP | S | Todo log usa `getAnonymizedIp`; UA sanitizado | SEC-006 |
| **Later (Low)** | SEC-011 | CI/CD + uptime + alert degraded | M | GHA build/lint/test; monitor `/api/health` | SEC-006 |

All High en **Next** (no diferidos a Later). No Critical.

---

## 6. Hardening Recommendations

1. **Extraer middleware compartido** — `server/middleware/securityHeaders.js` + `rateLimiters.js` compartido por 3 servidores; añadir test `tools/security-headers.test.js`.
2. **Helmet + CSP estrecha** — `helmet({csp:{directives:{...}}, hsts, frameguard})`; mover GTM a nonce, Cookiebot a hash a largo plazo; añadir `Permissions-Policy`, `Cross-Origin-Opener-Policy`.
3. **Logging JSON estructurado** — `pino` JSON a stdout con `requestId`, `anonymizedIp`, `route`, `durationMs`, `dbHealthy`, `rateLimitRemaining`; breadcrumbs a Sentry.
4. **Validación env fail-fast** — `server/env.js` con `zod` parseando `PG* SENTRY_DSN NODE_ENV` al importar; throw agregada antes de `Pool`.
5. **Rate limiter distribuido** — mover `MemoryStore` a `pg`/`redis` si escala a >1 worker; `validate:{trustProxy:true}`; gatear `skip` prod; añadir limiter a `GET /api/gifts`.
6. **Aislar tools** — `tools/README.md` warning + `.env.tools.example` separado; excluir defaults de `.dockerignore`.

---

## 7. Gatekeeper Input: Gate G4 Evidence

*Gate G4 — Critical Risks Addressed — pasa solo si todo Critical está Mitigated o Accepted documentado.*

| Finding ID | Title | Mitigation Status | Rationale |
|---|---|---|---|
| — | *No Critical en alcance (SEC-001 Amazon deferrado)* | **N/A — PASS** | Review 2026-09-12 no halló Critical per exploitabilidad (sin auth sin RCE/privEsc). Máxima severidad High. |

**Veredicto Gate G4: PASS** — No hay Critical Open. Si SEC-002 se re-calificara Critical, sería **Fail hasta fail-fast**.

High abiertos requieren Action Planner Next: SEC-002, SEC-003, SEC-004.

---

## 8. Action Planner Input: Security Actions

**ACT-SEC-002 — Fail-fast credenciales default (SEC-002)**
- Title: Enforce `PGPASSWORD` requerido + rechazar `postgres` en startup
- Priority: **Next (High)**
- Effort: **S**
- Owner: **Backend Engineer**
- Acceptance: `PGPASSWORD=postgres` exit 1 con mensaje; `grep -R password.*postgres server/` = 0; `.env.example` doc
- Dependency: SEC-009
- Rollback: Restaurar warning-only

**ACT-SEC-004 — Headers compartidos (SEC-004)**
- Title: Extraer `securityHeaders` middleware + aplicar a `api-proxy.js`/`ping-only.js`
- Priority: **Next (High)**
- Effort: **S**
- Owner: **Backend Engineer**
- Acceptance: `curl -I` en `/ping`, `/sitemap.xml`, `/api/health` de cualquier servidor retorna `CSP`, `HSTS`, `XFO DENY`, `XCTO nosniff`
- Dependency: None
- Rollback: Quitar imports

**ACT-SEC-003 — Endurecer rate limiting (SEC-003)**
- Title: Gate bypass localhost + limiter en `GET /api/gifts` + validar trust proxy
- Priority: **Next (High)**
- Effort: **M**
- Owner: **Backend Engineer + DevOps**
- Acceptance: `Host: localhost` no bypasa en prod; `GET /api/gifts` 429 tras 120/60s; `trust proxy` hop correcto
- Dependency: ACT-SEC-004
- Rollback: Re-añadir `skip` 191-194

---

## 9. Assumptions and Unknowns

**No evaluado por falta de acceso:**
- Firewall PG Hostinger / aislamiento red
- `X-Forwarded-For`/`Proto` handling del proxy Hostinger
- Historial git de secretos (solo HEAD inspeccionado)
- Valor runtime `SENTRY_DSN`
- `dist/` inspeccionado solo existencia + count, no source-map

**Low confidence:**
- **SEC-007 CSRF** — stateless hoy (sin `Set-Cookie` auth) no explotable, pero futura cookie `httpOnly` crearía riesgo. Confirmar audit `Set-Cookie`.
- **SEC-013 dbHealthy flip amplio** — `app.use((err)=>dbHealthy=false)` 971-975 flippea en cualquier 500. Confirmar inyectando 500 sintético.
- **SEC-008 gainsight** — gating `localhost` no verificado en bundle prod. `grep siteKey`

**Follow-up recomendado:**
1. `npm audit` + `osv-scanner` + Dependabot (cierra SEC-010)
2. SAST `eslint-plugin-security`/`semgrep` + `gitleaks`/`trufflehog`
3. DAST: `Host: localhost` bypass, enumeración 429, fuzz headers, inyección UA `search_logs`
4. Threat model para futuro auth
5. CI + uptime monitor en `/api/health` + `/api/ready` antes de promo

