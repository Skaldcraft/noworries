# Handoff Package — NoWorries

## 1. Package Metadata

| Field | Value |
|---|---|
| Project | NoWorries (`noworries.gift`) — SPA regalos por perfil/presupuesto + PG search (Hostinger Node + Cloudflare Worker `accept-language-redirect`) |
| Date | 2026-09-12 |
| Package Version | v1.0 (nuevo ciclo 2026-09-12; Amazon/SEO deferrados por fase; reemplaza 20260529) |
| Gatekeeper Decision | **Conditional** — 70/100 (Proceed bajo controles) |
| Producing Builder Role | Technical Lead |
| Receiving Builder Role | Receiving Builder (DevOps + Backend + Frontend + QA — ver §5) |
| Changelog | v1.0 2026-09-12: Nuevo ciclo sin Amazon/SEO. Incorpora fixes verificados 2026-09-12 (`profiles.js with {type:json}`, `RewriteBase /`, build 1945 módulos). Añade Security Comprehensive y Quality Comprehensive 2026-09-12, Planner Delivery 14 ACTs, Gatekeeper Conditional 70/100 con 4 mandatory fixes. Deferral explícito G6 (SEO/AEO) y Amazon fase futura. |

---

## 2. Executive Transfer Summary

Estás recibiendo NoWorries en **Conditional ready** — el proyecto compila, arranca y sirve la SPA en 200 (`/ping` pong, `/` 17kB, `/api/health` degraded→up cuando PG viva), pero la búsqueda server-side aún retorna 503 hasta que se configure PostgreSQL en Hostinger. Esta entrega consolida el ciclo 2026-09-12 sin Amazon ni SEO por decisión de producto: todo lo que necesitas para poner PG vivo, cerrar deuda de env/headers/rate-limit y dejar CI/coverage montado está secuenciado en 14 acciones con owner, gates y rollback.

Lo más importante antes de abrir nada más: **no anuncies `en.noworries.gift` ni lances indexing público hasta ejecutar Skill 06 SEO** (G6 es Conditional Pass con deferral documentado). Puedes —y debes— empezar el día 1 en paralelo: fail-fast de credenciales, headers compartidos, `.env.example` y limpieza de raíz no necesitan PG vivo, mientras DevOps configura PG en paralelo. Si PG no cierra en 14 días, el gate convierte Conditional→Hold.

Este paquete incluye el estado actual fiel, el plan priorizado Now/Next/Later, los riesgos con mitigación, las 4 condiciones mandatorias verbatim y una guía de primera semana día a día. No incluye ejecución de Amazon PA API ni auditoría SEO — están deferradas fuera de este ciclo y se referencian por ID para trazabilidad cuando se retomen. Con solo este documento puedes ejecutar tu primera semana sin preguntas verbales.

---

## 3. Source Traceability

| Artifact | Date | Coverage Status | Confidence |
|---|---|---|---|
| Project Overview | 2026-09-12 | Complete (Deep, 9 secciones, 8.7s build verificado) | High |
| Action Planner | 2026-09-12 | Complete (Delivery, 14 ACTs, 5 Now/5 Next/4 Later, dependency map 3 tracks) | High |
| Readiness Gatekeeper | 2026-09-12 | Complete (70/100 Conditional, 7 gates, 4 mandatory fixes, re-review 14d) | High |
| Security Review | 2026-09-12 | Present — Comprehensive (6 dominios, 12 findings SEC-002..SEC-013, 0 Critical) — Amazon omitido | High (sin npm audit reduce supply a Medium) |
| Code Quality and Performance | 2026-09-12 | Present — Comprehensive (6 dominios, 19 findings QP-001..QP-060, 0 Critical) — Amazon/SEO omitidos | High (runtime Medium sin profiler) |

Todos los artifacts fechados 2026-09-12 y citan file:line (`server/static-server.js:304`, `profiles.js:35`, `public/.htaccess:8`, etc.).

---

## 4. Current-State Snapshot

**Arquitectura y capacidades clave (Overview §2-4):**
- SPA React 18 lazy 13 rutas (`/`, `/perfil/:profileId`, `/producto/:asin`, `/eclipse-agosto-2026`, etc.) con `BrowserRouter basename` ligado a `vite.config.js:35 base '/'` y `app-config.js:9 BASE_PATH '/'`.
- Express `static-server.js` prod sirve `dist/` (hashed 34 assets), SPA fallback `no-store` + inyección `getActiveCampaign`, rate limit por ruta (search 120/60s, suggest 180/60s, insights 10/60s, global 1800/60s, `skip localhost` hoy), headers CSP/HSTS/XFO en solo entrypoint principal, HTTPS + www→canonical 301 y 7 redirects de perfiles.
- PG search stack: pool `max:10, timeout 5s`, `dbHealthy` flag + `dbPool.on('error') 5s recovery` + `process keep-alive` (sin PM2 Hostinger), endpoints `/api/gifts/search` (ts_rank 78% + trigram 17% + boost 5%, dedupe ASIN, cache 60s), `/suggest`, `/insights` (`apiKeyAuth`), `/search/log`, `legacy /api/gifts?search=`, `/ping`/`health`/`ready` (liveness vs readiness), `/sitemap.xml` dinámico.
- Data 24 perfiles (`style-guide.json` 26 entradas) + `secondary-gifts-es.json` staging; `tools/` 25 scripts (`compress-images` Sharp WebP 520+320, `postbuild-copy-static` espeja `.htaccess`); `migrations/` 7 SQL + `verify_setup.sql`; `cloudflare-worker` redirect `en`.
- Build sano 2026-09-12: Vite 7.3 1945 módulos, `dist/index.html` 17.24kB gzip 4.49kB, `assets` hashed `immutable` 1yr, `images` 30d, `stats.html` 1.06MB.

**Dependency y operaciones:**
- Deploy manual Hostinger `git pull` + `npm ci --omit=dev` + `npm run build` + hPanel Restart (`server/static-server.js` startup). Env vars vía hPanel (no `.env` commiteado); `.env.example` drift (falta PG*+SENTRY) — MF-04 lo cierra.
- Observabilidad: Sentry 8.53 instalado/wired (`server:49-56` `SENTRY_DSN` + `telemetry.js` lazy `VITE_SENTRY_DSN`) pero DSN no documentado; sin logger estructurado ni uptime monitor → MF-04+ACT-010.

**Top 3 riesgos activos:**

| ID | Risk | Severity | Mitigation Status | Quality Gate | Rollback Note |
|---|---|---|---|---|---|
| PG-001 (Overview Critical / Gate Operational 3/5) | PG no configurado → search 503 | Critical (funcional) | **Open** — mitigación planificada **ACT-001** MF-01 con owner DevOps, effort M, gate `curl search 200` | `search?q=papa` 200 + `health up` | Quitar PG env vars → 503 degradado |
| SEC-002/SEC-009/QP-040 | Fallback `postgres` + `.env.example` drift | High | **Open** — **ACT-002** (fail-fast S) + **ACT-004** (.env doc S) | `grep 0` + `PGPASSWORD=postgres exit 1` + parity check | Restaurar warning-only |
| SEC-004 | Headers solo en `static-server.js` | High | **Open** — **ACT-003** S (extraer middleware) | `curl -I` CSP/HSTS/XFO/XCTO en 3 servidores | Quitar import middleware |

Flag: Ningún riesgo Critical de seguridad abierto per exploitability (máx High); todos tienen mitigación Now/Next no deferida a Later.

---

## 5. Prioritized Execution Plan

**Now (Quick wins — 5):** Ejecutar en paralelo, sin deps PG salvo ACT-001.

| ID | Title | Owner | Effort | First action |
|---|---|---|---|---|
| **ACT-001** | Configurar PG + 7 migrations | DevOps / Platform Engineer | M | Pedir creds PG Hostinger día 1; `psql -f migrations/*.sql` en staging verify |
| **ACT-002** | Fail-fast sin `postgres` (server+4 tools) | Backend Engineer | S | `rg password.*postgres server/ tools/` baseline + editar `static-server.js:44-45` a fail-fast |
| **ACT-003** | Unificar security headers en 3 servidores | Backend Engineer | S | Extraer `server/middleware/securityHeaders.js` de `static-server.js:158-180` |
| **ACT-004** | Sync `.env.example` con `DEPLOYMENT.md` + SENTRY | DevOps / Platform Engineer | S | `grep -r process.env server/ src/lib/telemetry.js` → añadir PG*+SENTRY a `.env.example` |
| **ACT-005** | Limpiar artefactos raíz + `.gitignore` | Technical Lead | S | `git rm DataMashup.zip tmp_* item1_utf8.xml` + `echo NoWorries-clean/ >> .gitignore` |

**Next (Near-term — 5):** Tras Now, secuenciado.

| ID | Title | Owner | Effort | Prerequisite |
|---|---|---|---|---|
| **ACT-006** | Endurecer rate limiting + eliminar bypass Host | Backend + DevOps | M | ACT-003 (middleware compartido) |
| **ACT-007** | CI/CD mínimo GHA lint→test→build→artifact | DevOps / Platform Engineer | M | — (bloquea ACT-008) |
| **ACT-008** | Bootstrap coverage vitest 8 tests + 40% gate warn | QA + Frontend | L | ACT-007 (CI corre coverage) |
| **ACT-009** | Migrar `react-helmet` → `react-helmet-async` | Frontend Engineer | M | ACT-008 (tests guardan head) |
| **ACT-010** | Verificar Sentry DSN + uptime monitor | DevOps / Platform Engineer | S | ACT-004 (DSN doc) |

**Later (Strategic roadmap — 4):** Resumen, no mandatorio para Conditional.

| ID | Title | Rationale for Deferral |
|---|---|---|
| **ACT-011** | Locale inglés real (`en-US.json`) | Requiere traducción 50+ strings; no bloquea flujo es prod |
| **ACT-012** | Imagenes WebP hygiene + `srcset` responsive | Optimización media; tras cleanup repo |
| **ACT-013** | Consolidar pipeline contenido + dedup rewriters | Deuda mantenibilidad 3 rewriters |
| **ACT-014** | Patch version drift `lucide`/`express`/`tailwind` | Deuda menor; tras tests+CI |

**Dependency sequence (verbatim Planner §3):**
```
ACT-002 ║ ACT-003 ║ ACT-004 ║ ACT-005  (paralelo Now)
       ╚═══→ ACT-001 (PG) ─→ ACT-006
ACT-007 ─→ ACT-008 ─→ ACT-009
ACT-010 (paralelo con ACT-006/007)
ACT-011, ACT-012, ACT-013, ACT-014 (Later paralelos tras Now)
```

---

## 6. Risk and Control Register

| ID | Risk | Severity | Mitigation Status | Quality Gate | Rollback Note |
|---|---|---|---|---|---|
| PG-001 | PG no configurado → search 503 | Critical | Open — ACT-001 MF-01 | `search?q=papa` 200 | Quitar PG env |
| SEC-002 | Fallback `postgres` | High | Open — ACT-002 MF-02 | `grep 0` + exit 1 en default | Restaurar warning |
| SEC-003 | Public API sin auth + bypass localhost | High | Open — ACT-006 Next | `Host: localhost` no bypasa prod | Restaurar `skip` 191 |
| SEC-004 | Headers faltantes secundarios | High | Open — ACT-003 MF-03 | `curl -I` CPS/HSTS en 3 servidores | Quitar middleware |
| SEC-005/007/008 | Validación solo longitud / CSRF futuro / Cookiebot SPOF | Medium | Open — ACTs Later (schema, audit logging, Cookiebot mitigación) | Schema validate 400, logs JSON, CSP nonce | Revert schema |
| SEC-010 | Supply chain no auditada | Medium | Open — `npm audit` pendiente (Later) | `npm audit` 0 critical/high | Revert package-lock |
| QP-010 | `react-helmet` deprecated | High | Open — ACT-009 Next | `npm ls react-helmet` 0 + snapshots idénticos | `git revert` reinstall 6.1 |
| QP-040/SEC-009 | `.env.example` drift | High | Open — ACT-004 MF-04 | `grep process.env` parity | `git checkout HEAD -- .env.example` |
| QP-043 | Sin tests/coverage | High | Open — ACT-008 Next | `vitest --coverage ≥40%` | Quitar coverage block |
| QP-023 | Sin CI/CD | High | Open — ACT-007 Next | `ci.yml` verde + artifact `dist/` | Borrar workflow |
| QP-001 | Stale root artifacts | Medium | Open — ACT-005 Now | `git status` limpio + `.gitignore` entries | `git checkout hash -- file` |
| SEC-012 / QP-012 | Anonimización IP inconsistente / JPG vs WebP | Low/Medium | Open — Later (normalize IP helper / `srcset`) | `getAnonymizedIp` en todos los logs; sin `*.jpg` deploy | Revert helper |

Todos los Critical/High aparecen en §5 y en first-week guide. Ninguno Open sin mitigación documentada.

---

## 7. Mandatory Conditions

*Reproducido verbatim de Gatekeeper §5 — no parafraseado. Si Gate es Proceed sin condiciones, indicarlo; aquí Gate es Conditional.*

| Fix | Rationale | Owner Profile | Acceptance Criterion | Effort |
|---|---|---|---|---|
| **MF-01: Configurar PG y migrations (ACT-001)** — `PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD` en hPanel + `psql -f migrations/*.sql` + verify | Critical funcional sin PG = búsqueda 503; gate Operational 3/5 no sube sin esto | DevOps / Platform Engineer | `curl /api/gifts/search?q=papa` 200 con `gifts[]` + `pagination`; `curl /api/gifts/suggest?q=reg` 200; `curl /api/ready` 200; `verify_setup.sql` sin error | M |
| **MF-02: Fail-fast credenciales default (ACT-002 / SEC-002)** — remover fallback `postgres` | High security — deploy con default expone PG si firewalled mal | Backend Engineer | `grep -R password.*postgres server/` 0; `PGPASSWORD=postgres node server/static-server.js` exit 1 con mensaje | S |
| **MF-03: Headers compartidos (ACT-003 / SEC-004)** — `securityHeaders` middleware en 3 servidores | High — secundario sin CSP/HSTS es High per headers | Backend Engineer | `curl -I` CSP/HSTS/XFO/XCTO en 3 servidores | S |
| **MF-04: Sync `.env.example` (ACT-004 / SEC-009 / QP-040)** — listar PG* + SENTRY vars | High — onboarding no puede reproducir prod sin doc; bloquea MF-01/05 | DevOps / Platform Engineer | `grep process.env` keys todas en `.env.example`; `tools/env-check.mjs` parity pass | S |

**G6 condición adicional (Gate Conditional Pass):** Antes de anunciar `en.noworries.gift` o indexing público, ejecutar **Skill 06 Post-Delivery SEO/AEO** (deferrado este ciclo). No bloquea primera semana técnica, pero sí promoción pública.

*Si Gate fuera Proceed sin condiciones:* `No mandatory conditions. Package is clear for full execution.` — **No aplica aquí; hay 4 MF + G6.**

---

## 8. First-Week Start Guide

**Inputs necesarios antes de Día 1:** Acceso repo `C:\Proyectos\NoWorries` (`main`), hPanel Hostinger (Node + PG), acceso `migrations/`, `app-config.js`, `DEPLOYMENT.md`, `Sentry` DSN si se usa, `node 20` + `npm 10` local.

**Day 1 — Orient and Verify**
- **Objective:** Confirmar env, reproducir build verde y validar supuestos top 3.
- **Actions:**
  1. Clonar/pull `main`, `npm ci` y `npm run lint && npm run build`; confirmar `dist/index.html` hasheado y `dist/.htaccess` `RewriteBase /` (`git diff` ya corregido 2026-09-12).
  2. `rg "password.*postgres" server/ tools/ --include="*.js"` y `ls DataMashup.zip tmp_* NoWorries-clean/` para baseline ACT-002/ACT-005.
  3. Revisar Risk Register (PG Critical, SEC-002/003/004 High) y confirmar que `profiles.js:35` es `with {type:json}` y `server:89-96` `dbHealthy` existe (fix ya en main).
  4. Abrir PR vacía para CI (esqueleto `.github/workflows/ci.yml` no existe — preparar rama).
- **Required inputs:** Repo access, `DEPLOYMENT.md`, `app-config.js`.
- **End-of-day check:** ¿Puedes `npm run build` local con 1945 módulos y `dist/` hasheado sin tocar código? (sí/no)

**Day 2 — Secure the Defaults (ACT-002 + ACT-004 + ACT-005 parallel)**
- **Objective:** Cerrar deuda de env y defaults antes de tocar PG.
- **Actions:**
  1. **ACT-002:** Editar `server/static-server.js:44-45` a fail-fast (`if(!PGPASSWORD || PGPASSWORD==='postgres') exit 1` salvo `ALLOW_DEFAULT_PG`); corregir 4 tools a `process.env.PGPASSWORD` + warning.
  2. **ACT-004:** Editar `.env.example` añadiendo `PGHOST PGPORT PGDATABASE PGUSER PGPASSWORD SENTRY_DSN VITE_SENTRY_DSN PORT NODE_ENV` con placeholders/comentarios por grupo; crear `tools/env-check.mjs` grep parity.
  3. **ACT-005:** `git rm DataMashup.zip tmp_excel_analysis.zip item1_utf8.xml analysis_results.txt` y `rm -rf tmp_mashup_extracted tmp_excel_extracted NoWorries-clean/` (o mover fuera repo); añadir a `.gitignore` `tmp_*/`, `*.zip`, `NoWorries-clean/`; verificar `git status` limpio.
  4. Push 3 PRs separadas (una por ACT) con `grep` evidence en descripción.
- **Required inputs:** `rg` output, `.env.example` actual, `tools/` + `migrate.js`.
- **End-of-day check:** ¿`PGPASSWORD=postgres node server/static-server.js` hace exit 1 y `grep password.*postgres server/` es 0? (sí/no)

**Day 3 — Harden the Edge (ACT-003 + ACT-006 start)**
- **Objective:** Igualar headers y cerrar bypass de rate-limit.
- **Actions:**
  1. **ACT-003:** Crear `server/middleware/securityHeaders.js` extrayendo headers `static-server.js:158-180` (CSP/HSTS/XFO/XCTO); importar en `api-proxy.js` y `ping-only.js`; `curl -I /ping` en los 3 servidores debe mostrar CSP/HSTS.
  2. **ACT-006 start:** Gatear `skip: host==='localhost'` en `server:191-194` bajo `process.env.ALLOW_LOCALHOST_BYPASS && NODE_ENV!=='production'` o eliminarlo; añadir limiter a `GET /api/gifts:884` (120/60s); documentar `trust proxy` hops Hostinger.
  3. Añadir `tools/security-headers.test.js` que asserta headers en cada entrypoint (para CI futuro).
  4. Verificar local `PORT=3456 node server/static-server.js` + `curl -H "Host: localhost" /api/gifts/search` respeta limit (should 200 luego 429).
- **Required inputs:** `server/static-server.js:158-180` y `184-212`, headers baseline.
- **End-of-day check:** ¿`curl -I` a `/ping` y `/sitemap.xml` desde cualquier servidor retorna CSP/HSTS/XFO/XCTO? (sí/no)

**Day 4 — Wire the Gates (ACT-007 + ACT-010)**
- **Objective:** Dejar CI y observabilidad mínima para que el resto de trabajo tenga red.
- **Actions:**
  1. **ACT-007:** Crear `.github/workflows/ci.yml` (`node 20` → `npm ci` → `lint` → `vitest run` → `vite build` → `upload-artifact dist/`+`stats.html`); `build_output.log` full capture (`| tee`); branch protection `ci` required.
  2. **ACT-010 start:** Set `SENTRY_DSN` en hPanel staging y `VITE_SENTRY_DSN` en `vite` build; `telemetry.error('test-ci-20260912')` debe aparecer en Sentry dashboard; crear monitor uptime (UptimeRobot) en `/api/health` + `/api/ready` con alerta `degraded`.
  3. Push CI workflow y verificar primera corrida verde en PR (no bloquear `main` aún hasta Day 5).
  4. Registrar `build_output.log` >5KB artifact en CI (no truncado como 120B previo).
- **Required inputs:** GitHub access, Sentry DSN, uptime service.
- **End-of-day check:** ¿Push a `main` dispara `ci` y `build_output.log` >5KB con 34 assets? (sí/no)

**Day 5 — Prove Quality and Plan the PG Cutover (ACT-008 start + ACT-001 prep)**
- **Objective:** Dejar coverage gate en warn y preparar cutover PG para semana 2.
- **Actions:**
  1. **ACT-008 start:** Añadir `vite.config.js` `test.coverage {provider:'v8', thresholds:{lines:40}}` warn-only; crear `src/lib/__tests__/profiles.test.js` (orden style-guide) + `searchSynonyms.test.js` (expandQuery) + `getImageUrl.test.js` (bases) + `ResultsGrid` dedupe stub; `npm run test -- --coverage` debe reportar ≥40% (o baseline cercano).
  2. **ACT-009 prep (no ejecutar aún):** Rama `feat/helmet-async` con `npm ls react-helmet` baseline; dejar PR draft para semana 2 (depende de ACT-008 tests).
  3. **ACT-001 prep:** Con DevOps, pedir creds PG Hostinger si no las tienes; preparar `psql -f migrations/20260406_create_gifts_table.sql` … `verify_setup.sql` dry-run en staging/local PG; documentar orden 7 files de `DEPLOYMENT.md:35-43`.
  4. Cerrar semana con `curl /api/health` baseline (`degraded` si PG aún pendiente es esperado) y checklist MF-01..MF-04 (% done).
- **Required inputs:** `vitest` + `jsdom` ya instalados, `migrations/` 7 files, PG creds (si llegan hoy, ejecutar MF-01; si no, dejar para Day 6-7).
- **End-of-day check:** ¿`vitest --coverage` corre y CI lo ejecuta, y PG cutover plan está calendarizado en próximos 7 días? (sí/no)

**Adaptación no-software:** Para editor/content work (activos de mañana): reemplazar `lint/build/coverage` con auditoría de `gifts.json`/`secondary-gifts-es.json` y revisión de `public/images` si aplica.

---

## 9. Re-Review and Governance Plan

- **Checkpoint cadence:** Standup diario 15min semana 1 (MF-01..MF-04 %); semanal sprints después. Gate check a los 14 días o al cerrar MF-01..MF-04, lo que ocurra primero (Gatekeeper §7).
- **Acceptance para Conditional:** MF-01 `curl search 200 + health up + verify clean`; MF-02 `grep 0 + exit 1 en default`; MF-03 headers en 3 servidores; MF-04 `.env.example` parity — ver Gatekeeper §5 acceptance verbatim.
- **Trigger para volver a Gatekeeper:** MF-01 no cierra en 14 días → Hold-2 re-entry focalizado solo en PG (no re-plan completo). Si `npm audit` hallara Critical CVE durante Later, pausar y abrir ACT ad-hoc + re-evaluar Gate G4. Tercer Hold → `ESCALATION_REQUIRED` con decisión humana.
- **Owner governance:** **Technical Lead** dueño de gate + **DevOps / Platform Engineer** para MF-01/MF-04/MF-10 + **Backend Engineer** para MF-02/03/06. **QA + Frontend** gobiernan ACT-008/009.

---

## 10. Open Unknowns and Assumptions

| Source | Description | Impact if unresolved | Recommended action for receiving team |
|---|---|---|---|
| Overview §9 | `dist/` 2026-09-12 verified deployable pero no desplegado en Hostinger aún | Deploy podría diferir por env Hostinger | Day 1 `npm run build` + `curl /ping` staging antes de hPanel Restart |
| Overview §9 | Hostinger PG con extensiones `unaccent`/`pg_trgm` requeridas por `create_search_functions.sql` 163L | Migración fallaría si falta extensión | MF-01 verificar `CREATE EXTENSION unaccent; pg_trgm` permisos antes de `psql -f` |
| Overview §9 | Sentry DSNs aún no seteados; se asume cuenta existente | Monitorización ausente hasta setear DSN | Day 4 set `SENTRY_DSN` + `VITE_SENTRY_DSN` y test error |
| Overview §9 | `NoWorries-clean/` duplicado — ¿backup intencional o residuo? | Borrar podría perder referencia | Confirmar con Product Owner si retención fuera de repo; si no, borrar per ACT-005 |
| Security §9 | Hostinger firewall PG ¿internet-reachable? | Impacto SEC-002 si no firewalled | Preguntar a Hostinger soporte; si no firewalled priorizar MF-02 |
| Security §9 | `X-Forwarded-For` handling proxy Hostinger | Bypass rate-limit si no sanitiza | Day 3 validar `trust proxy` hops + `Host: localhost` test |
| Security §9 | `npm audit` no corrido → CVEs desconocidos | Riesgo supply chain no cuantificado | Day 4 correr `npm audit --audit-level=moderate` en CI y adjuntar a Security |
| Quality §9 | Runtime token expansion cost (QP-031) sin profiler | Búsqueda podría ser lenta en móvil | Antes de optimizar, correr React Profiler `ResultsGrid` p95; si >100ms Moto G4 promover a Next via Worker |
| Quality §9 | `dist/stats.html` treemap no parseado; coverage no corrido | Peso bundle exacto no confirmado | Day 5 `vitest --coverage` + abrir `stats.html` y capturar baseline `vendor-react` gz |
| Planner §8 | Timeline PG (¿credenciales disponibles?) | Retrasa MF-01 | Day 1 pedir creds PG; daily follow-up |

*Todos los unknowns de artifacts upstream reproducidos consolidados. Cada fila cita fuente artifact para trazabilidad completa. Amazon y SEO unknowns deferrados fuera de paquete por alcance.*

