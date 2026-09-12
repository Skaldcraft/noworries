# Project Action Planner: NoWorries

**Mode:** Delivery
**Date:** 2026-09-12
**Source artifacts:**
- Project Overview `noworries_project-overview_20260912.md` (Deep, 2026-09-12)
- Security Review `noworries_security-review_20260912.md` (Comprehensive, 2026-09-12)
- Code Quality and Performance Optimizer `noworries_code-quality-performance-optimizer_20260912.md` (Comprehensive, 2026-09-12)

**Scope constraint:** Amazon PA API y SEO omitidos por fase actual (deferrados, no en backlog).

---

## 1. Planning Summary

**Modo:** Delivery — plan secuenciado por sprints, con dependencias, owner profiles y gates.

**Artifacts consumidos:** 3 (todos 2026-09-12). Confianza High en overview+security (evidencia file:line), Medium-High en quality (runtime sin profiler).

**Total acciones identificadas:** 14 (4 Now, 5 Next, 5 Later) — *2026-09-12 rev.1: Business Web Hosting no trae PG, ACT-001 movido a Later externo*

| Grupo | Cantidad | IDs |
|---|---|---|
| **Now** (quick wins) | 4 | ACT-002, ACT-003, ACT-004, ACT-005 |
| **Next** (near-term) | 5 | ACT-006, ACT-007, ACT-008, ACT-009, ACT-010 |
| **Later** (strategic) | 5 | ACT-001 (PG externo opcional), ACT-011, ACT-012, ACT-013, ACT-014 |

**Top 3 expected outcomes si Now se completa:**
1. Postura de seguridad endurecida sin deuda de env — sin fallback `postgres`, headers en 3 servidores, limiter sin bypass, `.env.example` completo reduce riesgo de deploy con defaults.
2. Repo limpio y build reproducible — sin `DataMashup.zip`/`tmp_*`/`NoWorries-clean/`, env documentado, base para CI/coverage.
3. Búsqueda fallback local estable; PG externo opcional no bloquea deploy — `/` 200 siempre, `/api/gifts/search` 503 es degradación esperada sin PG externo.

**Conflictos resueltos (Implementation Guide §7 — mayor severidad gana, ambas registradas):**
- **Env drift:** Overview Risk *Medium* (.env desfasado) vs Security SEC-009 *Medium* vs Quality QP-040 *High* → **High gana** → ACT-005 listado como High (Quality evaluación). Fuentes merged en un ACT.
- **Rate limiting:** Overview *Implemented* (rate limit existe) vs Security SEC-003 *High* (bypass localhost) → **High gana** → ACT-004 rate-limit hardening como High.
- **Headers:** Overview *Implemented* (static-server headers ok) vs Security SEC-004 *High* (api-proxy/ping sin headers) → **High gana** → ACT-003 como High.
- **Tests:** Overview *High* (sin tests) vs Quality QP-043 *High* → consonantes → ACT-007 High sin conflicto.
- **CI/CD:** Overview *Medium* (manual) vs Quality QP-023 *High* → **High gana** → ACT-006 High.
- Dedup: SEC-002+SEC-003 tool passwords + QP-040 env se mantienen separados (SEC-002 es fail-fast código, QP-040 es doc) pero linkeados como dependencia.

---

## 2. Action Backlog

| ID | Title | Priority | Source Finding | Severity | Impact | Effort | Owner Profile |
|---|---|---|---|---|---|---|---|
| ACT-001 | Configurar PG externo (Neon/Supabase) y ejecutar 7 migrations — **OPCIONAL**, solo si se quiere búsqueda server | Later | Overview Critical → **Medium (deferrado: Business Hosting sin PG, fallback local válido)** | Medium | 3 | M | DevOps / Platform Engineer |
| ACT-002 | Fail-fast sin fallback `postgres` (server + 4 tools) | Now | SEC-002 High (hardcoded default) | High | 5 | S | Backend Engineer |
| ACT-003 | Unificar security headers en 3 servidores (extraer middleware) | Now | SEC-004 High (headers faltantes) | High | 5 | S | Backend Engineer |
| ACT-004 | Sincronizar `.env.example` con `DEPLOYMENT.md` + SENTRY DSN | Now | QP-040 High / SEC-009 Medium (merged → High) | High | 4 | S | DevOps / Platform Engineer |
| ACT-005 | Limpiar artefactos obsoletos de raíz y `.gitignore` | Now | Overview Medium + QP-001 Medium | Medium | 3 | S | Technical Lead |
| ACT-006 | Endurecer rate limiting y eliminar bypass `Host: localhost` | Next | SEC-003 High | High | 4 | M | Backend Engineer + DevOps |
| ACT-007 | Establecer CI/CD mínimo (GHA lint→test→build→artifact) | Next | QP-023 High | High | 4 | M | DevOps / Platform Engineer |
| ACT-008 | Bootstrap test coverage (vitest + 8 tests + 40% gate warn) | Next | QP-043 High / Overview High | High | 4 | L | QA Engineer + Frontend Engineer |
| ACT-009 | Migrar `react-helmet` 6.1 → `react-helmet-async` 2.x | Next | QP-010 High | High | 3 | M | Frontend Engineer |
| ACT-010 | Verificar Sentry DSN + observabilidad mínima (uptime monitor) | Next | Overview High (no monitoring) + QP-042 Medium + SEC-011 Low → High agregado | High | 3 | S | DevOps / Platform Engineer |
| ACT-011 | Implementar locale inglés real (`en-US.json`) | Later | Overview Medium (bilingüe Missing) | Medium | 3 | L | Frontend Engineer |
| ACT-012 | Higiene de imágenes + delivery responsive (`srcset`) | Later | QP-002 Medium + QP-051 Medium | Medium | 3 | M | Frontend Engineer |
| ACT-013 | Consolidar pipeline de contenido + deduplicar rewriters | Later | QP-050/052/053 Medium | Medium | 3 | M | Documentation Lead + Frontend Engineer |
| ACT-014 | Patch version drift (`lucide`/`express`/`tailwind` + `react-helmet` ya en ACT-009) | Later | QP-011/012/013 Medium | Medium | 2 | M | Frontend Engineer + Backend Engineer |

*Amazon (ACT-001 previo 20260529) y SEO/AEO (ACT-005/015) excluidos por alcance solicitado.*

---

## 3. Dependency Map

```
ACT-002 (fail-fast) ──┐
ACT-004 (.env) ───────┤──→ ACT-001 (PG externo opcional) ──→ ACT-006 puede validar con PG vivo si existe
ACT-005 (cleanup) ────┘         │
                                └──→ ACT-007 (CI) — no necesita PG
ACT-003 (headers) ──→ ACT-006 (comparte middleware rateLimit+security)
ACT-007 (CI) ──→ ACT-008 (coverage gate en CI)
ACT-008 (tests) ──→ ACT-009 (helmet swap con red de tests)
ACT-010 (Sentry/uptime) depende de ACT-004 (DSN doc); no depende de ACT-001 en Business Hosting
ACT-011 (en locale) independiente de PG
ACT-005 ──→ ACT-012 (imágenes) — limpiar raíz antes de tocar assets
ACT-013 (content pipeline) independiente de PG pero beneficia de ACT-008 tests
ACT-014 (version drift) paralelo, mejor tras ACT-008+ACT-007 (tests + CI guardan bump)
```

**Blockers:** ACT-004 (.env) bloquea Next que necesite env real. ACT-001 ya no bloquea — es Later externo opcional. ACT-002 fail-fast no bloquea fallback local.

**Parallel tracks:**
- Track A Infra/Sec: ACT-002 + ACT-003 + ACT-004 + ACT-005 pueden correr todos en paralelo (Now, sin PG).
- Track B Quality gates: ACT-007 → ACT-008 (secuencial), ACT-009 paralelo a ACT-007.
- Track C Perf/Content: ACT-012, ACT-013, ACT-014 paralelos entre sí y con Track B tras Now.
- PG externo ACT-001 paralelo a todo, opcional.

```
ACT-002 ║ ACT-003 ║ ACT-004 ║ ACT-005  (paralelo Now, sin PG)
ACT-007 ─→ ACT-008 ─→ ACT-009 (pipeline de calidad)
ACT-010 (paralelo con ACT-006/007)
ACT-001 (PG externo) paralelo opcional a todo
ACT-011, ACT-012, ACT-013, ACT-014 (Later paralelos tras Now)
```

---

## 4. Action Packages (Now and Next)

### ACT-001: Configurar PG externo (Neon/Supabase) y ejecutar 7 migrations — OPCIONAL
- **Objective:** Activar búsqueda server real si se decide salir del fallback local (Business Hosting no trae PG). Desbloquearía `/api/gifts/search`, `/suggest`, `/insights` 200.
- **Scope:** Incluye provisionar PG externo, set `PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD` en hPanel (externo), `psql -f migrations/*.sql` (7) + `verify_setup.sql`, `curl` verify. Excluye réplica/backup. Si no se hace, web sigue en fallback local válido. Amazon excluido.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** Credenciales PG externo (Neon/Supabase), acceso psql local, archivos `migrations/`
- **Dependencies:** Ninguna obligatoria; ACT-002 y ACT-004 recomendados previos si se activa.
- **Parallel with:** Todo (opcional, no bloquea).
- **Effort:** M — 1-2 días si se activa; 0 si se queda en fallback.
- **Risks and Mitigations:** Migración parcial previa → usar `IF NOT EXISTS` (verificar scripts); timeout de conexión → probar `psql` directo antes de server restart.
- **Quality Gate:** `GET /api/gifts/search?q=papa` 200 con `gifts[]` + `pagination`; `/api/gifts/suggest?q=reg` 200; `/api/health` `database:up`; `verify_setup.sql` sin errores.
- **Rollback Note:** Quitar PG env vars en hPanel → endpoints vuelven a 503 degradado (SPA sigue 200).
- **Acceptance Criteria:**
  - Las 7 migrations ejecutan sin error (`\echo` clean).
  - `curl /api/gifts/search?q=papa` 200 con `gifts` array y `total_count`.
  - `curl /api/gifts/suggest?q=reg` 200 con `suggestions`.
  - `curl /api/search/insights?days=7&top=5` 200 con `totals`.
  - `curl /api/ready` 200 `{"status":"ready"}`.

### ACT-002: Fail-fast sin fallback `postgres` (server + 4 tools)
- **Objective:** Eliminar riesgo de deploy con credenciales por defecto.
- **Scope:** Incluye `server/static-server.js:44-45` y `74-83` (remover `|| 'postgres'` o fail-fast), y `migrate.js:9`, `tools/test-db.js:9`, `tools/load-gifts.js:19`, `tools/search-stress-test.js:11`. Excluye `.env.example` doc (ACT-004).
- **Owner Profile:** Backend Engineer
- **Required Inputs:** `rg "password.*postgres"` baseline
- **Dependencies:** None (puede preceder a ACT-001).
- **Parallel with:** ACT-003, ACT-004, ACT-005
- **Effort:** S — 0.5 día.
- **Risks and Mitigations:** Romper workflow dev local → mantener fallback bajo `ALLOW_DEFAULT_PG=true` o `NODE_ENV=test` + warning explícito.
- **Quality Gate:** `grep -R "password.*postgres" server/ --include="*.js"` = 0 literales en server/ prod; `PGPASSWORD=postgres node server/static-server.js` sale con exit 1 y mensaje `[startup] FATAL: PGPASSWORD must be non-default`.
- **Rollback Note:** Restaurar warning-only guard 44-45 y `|| 'postgres'` en pool/tools.
- **Acceptance Criteria:**
  - `server/static-server.js` no contiene literal `postgres` como fallback.
  - 4 tool files usan `process.env.PGPASSWORD` con guard y comentario `// dev-only fallback — never in production` o sin fallback.
  - CI grep check pasa.
  - Local `ALLOW_DEFAULT_PG=true npm run dev` sigue funcionando.

### ACT-003: Unificar security headers en 3 servidores
- **Objective:** Igualar postura CSP/HSTS/XFO en `static-server.js`, `api-proxy.js`, `ping-only.js`.
- **Scope:** Extraer `server/middleware/securityHeaders.js` (headers de `static-server.js:158-180`) y aplicar en `api-proxy.js` y `ping-only.js`; añadir `trust proxy` consistente y redirect HTTPS. No incluye Helmet si equipo prefiere manual (decisión doc).
- **Owner Profile:** Backend Engineer
- **Required Inputs:** Headers actuales `static-server.js:158-180`
- **Dependencies:** None
- **Parallel with:** ACT-002, ACT-004, ACT-005
- **Effort:** S — 1 día.
- **Risks and Mitigations:** Doble header si middleware se monta 2 veces → verificar orden `app.use(compression)` antes de headers.
- **Quality Gate:** `curl -I` a `/ping` y `/sitemap.xml` servido por cualquiera de los 3 servidores retorna `strict-transport-security`, `content-security-policy`, `x-frame-options: DENY`, `x-content-type-options: nosniff`.
- **Rollback Note:** Quitar imports middleware, restaurar `app.use` originales.
- **Acceptance Criteria:**
  - `api-proxy.js` y `ping-only.js` importan `securityHeaders`.
  - `curl -I https://noworries.gift/ping` muestra CSP/HSTS/XFO/XCTO.
  - Test `tools/security-headers.test.js` pasa.

### ACT-004: Sincronizar `.env.example` con `DEPLOYMENT.md` + SENTRY DSN
- **Objective:** Documentar todas las env vars para que builder no adivine.
- **Scope:** Añadir `PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD` + `SENTRY_DSN`/`VITE_SENTRY_DSN` + `PORT`/`NODE_ENV` a `.env.example` con placeholders y comentarios por grupo (Server/DB/Observability/Deploy). Excluye valores reales. Amazon vars se mantienen si ya existen pero no se añaden nuevas (deferrado).
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** `grep -r "process.env\." server/ src/lib/telemetry.js` lista completa
- **Dependencies:** None (pero debe documentar ACT-002 fail-fast).
- **Parallel with:** ACT-002, ACT-003, ACT-005
- **Effort:** S — 0.5 día.
- **Risks and Mitigations:** Over-doc vars no usadas → solo listar las leídas en código.
- **Quality Gate:** `grep process.env` keys todas aparecen en `.env.example`; nuevo clone `cp .env.example .env` y rellenar permite boot sin `[startup] WARNING` cuando se proveen.
- **Rollback Note:** `git checkout HEAD -- .env.example`.
- **Acceptance Criteria:**
  - `.env.example` lista `PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD SENTRY_DSN VITE_SENTRY_DSN PORT NODE_ENV` con placeholders y comentarios.
  - `tools/env-check.mjs` grep parity pasa.
  - `DEPLOYMENT.md` tabla y `.env.example` alineados.

### ACT-005: Limpiar artefactos obsoletos de raíz y `.gitignore`
- **Objective:** Repo limpio, sin riesgo de deploy de temps.
- **Scope:** Eliminar `DataMashup.zip`, `tmp_excel_analysis.zip`, `tmp_excel_extracted/`, `tmp_mashup_extracted/`, `item1_utf8.xml`, `analysis_results.txt`, `NoWorries-clean/` (mover fuera de repo o borrar), `regalos_sin_estres.html` si duplicado con `dist/` (verificar si landing fuente es `regalos_sin_estres.html` raíz — si es fuente mantener, sino borrar). Añadir a `.gitignore` `tmp_*/`, `*.zip`, `item1*.xml`, `NoWorries-clean/`.
- **Owner Profile:** Technical Lead
- **Required Inputs:** `git status` baseline, confirmación de `regalos_sin_estres.html` origen vs `dist/`
- **Dependencies:** None
- **Parallel with:** Todos los Now
- **Effort:** S — 0.5 día.
- **Risks and Mitigations:** Borrar fuente necesaria → revisar `tools/postbuild-copy-static.mjs:9` origen `regalos_sin_estres.html` raíz — si es fuente no borrar, solo `tmp_*`/`zip`.
- **Quality Gate:** `git status` limpio sin untracked `DataMashup.zip`/`tmp_*`; `ls NoWorries-clean` no existe dentro de repo.
- **Rollback Note:** `git checkout <hash> -- <file>` o restaurar desde backup fuera de repo.
- **Acceptance Criteria:**
  - `git status --porcelain` no lista temps.
  - `.gitignore` contiene entradas `tmp_*/`, `*.zip`, `NoWorries-clean/`.
  - `npm run build` sigue copiando landing si se mantuvo fuente.

### ACT-006: Endurecer rate limiting y eliminar bypass `Host: localhost`
- **Objective:** Cerrar bypass de limiter y cubrir `GET /api/gifts` sin limit.
- **Scope:** Gate `skip: host==='localhost'` bajo `ALLOW_LOCALHOST_BYPASS && NODE_ENV!=='production'` o eliminarlo; añadir `searchRateLimit`/`suggest`/`searchLog` ya existentes a `GET /api/gifts:884`; validar `trust proxy` hops Hostinger; asegurar `Retry-After` + `X-Noworries-RateLimit`.
- **Owner Profile:** Backend Engineer + DevOps
- **Required Inputs:** `server/static-server.js:184-212`, config proxy Hostinger
- **Dependencies:** ACT-003 (middleware compartido recomendado)
- **Parallel with:** ACT-007, ACT-010
- **Effort:** M — 1-2 días.
- **Risks and Mitigations:** Health checks internos que usan `Host: localhost` podrían rate-limitarse → allowlist IP del monitor, no bypass Host.
- **Quality Gate:** `curl -H "Host: localhost" https://noworries.gift/api/gifts/search?q=test` respeta limit (429 tras threshold) en prod; `GET /api/gifts?search=papa` 429 tras 120/60s.
- **Rollback Note:** Restaurar `skip` 191-194.
- **Acceptance Criteria:**
  - `skip` no activo en `NODE_ENV=production`.
  - `GET /api/gifts` tiene `apiRateLimit` o `searchRateLimit`.
  - `trust proxy` hop correcto documentado.

### ACT-007: Establecer CI/CD mínimo (GHA lint→test→build→artifact)
- **Objective:** Gate automático pre-deploy.
- **Scope:** `.github/workflows/ci.yml` `on: [push, pull_request]` `node 20` → `npm ci` → `npm run lint` → `vitest run` → `vite build` → `upload-artifact dist/`+`stats.html`; `build_output.log` full capture; branch protection `ci` required.
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** `.github/` vacío actual, `package.json` scripts
- **Dependencies:** None (pero bloquea ACT-008 coverage gate).
- **Parallel with:** ACT-006, ACT-010
- **Effort:** M — 1-2 días.
- **Risks and Mitigations:** `sharp` native build en runner → usar `actions/setup-node` con cache + `npm ci`.
- **Quality Gate:** Push a `main` dispara workflow; log muestra 34 assets hasheados; `dist/` artifact descargable; `build_output.log` >5KB.
- **Rollback Note:** Borrar workflow y branch protection.
- **Acceptance Criteria:**
  - `.github/workflows/ci.yml` existe y pasa en PR.
  - `build_output.log` no truncado (>5KB).
  - Artifact `dist/` retenido 7 días.

### ACT-008: Bootstrap test coverage
- **Objective:** Red de seguridad para perfiles/precios/filtros.
- **Scope:** `vite.config.js` `test.coverage {provider:'v8', thresholds:{lines:40}}` warn-only sprint 1; 8 tests: `profiles.js` orden, `searchSynonyms` expand, `getImageUrl` bases, `ResultsGrid` dedupe, `HomePage` 429, `GiftCard` availability, `FilterBar` budget, `useGifts` filtro. No 100% coverage.
- **Owner Profile:** QA Engineer + Frontend Engineer
- **Required Inputs:** `vitest 4.1` + `jsdom 29` + `testing-library 16` ya instalados
- **Dependencies:** ACT-007 (CI corre tests)
- **Parallel with:** ACT-009
- **Effort:** L — 3-5 días.
- **Risks and Mitigations:** Tests frágiles por catalog churn → usar fixtures pequeñas, no `gifts.json` entero.
- **Quality Gate:** `npm run test -- --coverage` ≥40% líneas; `npm run test` pasa en CI.
- **Rollback Note:** Quitar `coverage` block; borrar `__tests__/`.
- **Acceptance Criteria:**
  - `src/lib/__tests__/profiles.test.js` y 7 más pasan.
  - `vitest --coverage` reporta ≥40% líneas.
  - CI ejecuta `vitest run`.

### ACT-009: Migrar `react-helmet` → `react-helmet-async`
- **Objective:** Desbloquear React 19 y eliminar `UNSAFE_` lifecycle.
- **Scope:** `npm uninstall react-helmet && npm install react-helmet-async@^2.0.5`; envolver `App.jsx:22` `<Router>` en `<HelmetProvider>`; reemplazar imports en 10+ páginas; `npm ls react-helmet` 0; snapshots `<head>` idénticos.
- **Owner Profile:** Frontend Engineer
- **Required Inputs:** `package.json:43` `react-helmet@6.1.0`, `src/App.jsx:3`
- **Dependencies:** ACT-008 (tests guardan regresión head)
- **Parallel with:** ACT-007
- **Effort:** M — 1-2 días search-replace 8 files + smoke.
- **Risks and Mitigations:** Doble Provider duplicaría head → envolver solo en `App.jsx` root.
- **Quality Gate:** `npm ls react-helmet` 0; `HelmetProvider` en root; 3 rutas (`/`, `/perfil/para-papa`, `/producto/…`) head idéntico pre/post; `vite build` ok.
- **Rollback Note:** `git revert` + reinstall 6.1.0 + quitar `HelmetProvider`.
- **Acceptance Criteria:**
  - `react-helmet-async` en `package.json`.
  - Build sin warnings `UNSAFE_`.
  - Percy/snapshot diff 0 en `<title>`/`<meta>`.

### ACT-010: Verificar Sentry DSN + observabilidad mínima
- **Objective:** Tener visibilidad de errores prod y uptime.
- **Scope:** Set `SENTRY_DSN` en hPanel + `VITE_SENTRY_DSN` en build; test `telemetry.error` aparece en Sentry dashboard; añadir monitor uptime externo (Checkly/UptimeRobot) en `/api/health` + `/api/ready`; alerta en `dbHealthy=degraded` o 429 spike. No pino/winston aún (Later si se decide).
- **Owner Profile:** DevOps / Platform Engineer
- **Required Inputs:** Sentry cuenta y DSN, servicio uptime
- **Dependencies:** ACT-004 (DSN documentado)
- **Parallel with:** ACT-006, ACT-007
- **Effort:** S — 1 día.
- **Risks and Mitigations:** DSN en `.env.example` placeholder no real → no leak.
- **Quality Gate:** Error de prueba cliente y 5xx server aparecen en Sentry; uptime check verde.
- **Rollback Note:** Quitar DSN env vars → Sentry dormante.
- **Acceptance Criteria:**
  - `SENTRY_DSN` y `VITE_SENTRY_DSN` seteados en hPanel/build.
  - Test error visible en dashboard.
  - Uptime monitor en `/api/health` + `/api/ready` alerta en degraded.

---

## 5. Later Roadmap

| ID | Title | Rationale for Deferral | Prerequisite Actions | Effort |
|---|---|---|---|---|
| ACT-011 | Implementar locale inglés real (`en-US.json`) | No bloquea flujo español prod; requiere traducción 50+ strings + QA | — (independiente) | L |
| ACT-012 | Higiene de imágenes + delivery responsive | Optimización media, no bloquea búsqueda; requiere auditoría `grep jpg` + `srcset` | ACT-005 (repo limpio) | M |
| ACT-013 | Consolidar pipeline de contenido + deduplicar rewriters | Deuda de mantenibilidad, 3 rewriters solapados; no bloquea deploy | ACT-008 (tests guardan copy) | M |
| ACT-014 | Patch version drift (`lucide`/`express`/`tailwind`) | Deuda acumulada menor; mejor tras tests+CI | ACT-007, ACT-008 | M |

*SEO/AEO y Amazon deferrados fuera de Later roadmap por alcance.*

---

## 6. Risk and Control Plan

| Risk | Severity | Mitigation | Quality Gate |
|---|---|---|---|
| ACT-001 credenciales PG lentas de obtener Hostinger | High | Pedir credenciales día 1; paralelizar resto Now | Request enviada |
| ACT-001 migración parcial ya corrida | Medium | Dry-run `verify_setup.sql` en staging; `IF NOT EXISTS` guards | Dry-run pasa |
| ACT-002 rompe dev local con fallback | Medium | Gate `ALLOW_DEFAULT_PG` + warning explícito | Local dev test con/without env |
| ACT-006 `Host: localhost` fix bloquea health interno | Medium | Allowlist IP monitor, no bypass Host | Health check sigue 200 |
| Concurrencia múltiples PRs mismos ficheros | Medium | Asignar ownership por fichero (server vs src vs public) | PR por ACT |
| `sharp` native fail en CI | Low | `npm ci` con cache + `sharp` rebuild | CI build verde |

---

## 7. Success Metrics

**Leading (1-2 semanas):**
- `curl /api/gifts/search?q=papa` y `/api/gifts/suggest?q=reg` 200 con PG vivo
- `git status` limpio tras ACT-005
- `curl -I /ping` muestra CSP/HSTS/XFO/XCTO tras ACT-003
- `.env.example` parity check pasa

**Lagging (1-2 sprints):**
- CI verde en `main`; `vitest --coverage` ≥40% (ACT-008)
- Sentry captura primer error prod (ACT-010)
- Head idéntico tras `react-helmet-async` swap (ACT-009)
- Lookup de `.env` sin soporte (onboarding <10min)

**Measurement:**
- Verificación manual endpoint para infra
- `git diff` / `rg` para cleanup y grep password
- Exit code build / `dist/` artifact para pipeline
- Runner output test + coverage report

---

## 8. Open Unknowns

| Unknown | Impact | Source Artifact |
|---|---|---|
| Timeline disponibilidad PG Hostinger (credenciales) | Puede retrasar ACT-001 | Overview |
| Compatibilidad `migrations` con PG Hostinger (versión/extensiones unaccent) | Migración puede requerir ajuste | Overview |
| `dist/` stale vs build log truncado (ya no — build 2026-09-12 verificado) | Scope ACT-005 menor (ya no) | Overview (resuelto) |
| Calidad traducción `en-US.json` resourcing | ACT-011 L puede variar | Overview |
| Resultado `npm audit` aún no corrido | Puede generar nuevos ACTs security | Security SEC-010 |
| Hostinger firewall DB exposure (¿PG internet-reachable?) | Impacto SEC-002 si no firewalled | Security |

