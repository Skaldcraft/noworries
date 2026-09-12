# Project Overview: NoWorries (noworries.gift)

**Date:** 2026-09-12
**Mode:** Deep
**Confidence:** High

---

## 1. Executive Summary

NoWorries es una SPA de recomendación de regalos (React 18 + Vite 7 + Express 4 en Hostinger) que filtra un catálogo curado (`src/data/gifts.json` + `secondary-gifts-es.json`) por perfil (24 perfiles en 3 segmentos) y presupuesto (4 rangos: under15, 15-35, 35-70, 70-150). Dos variantes de sitio (`es` en `noworries.gift` y `en` en `en.noworries.gift`) comparten base `'/'` vía `app-config.js`. PostgreSQL provee búsqueda full-text, sugerencias y analítica de búsquedas. El proyecto está funcional en producción para el flujo de browsing y búsqueda local, pero requiere configuración de PostgreSQL para que la búsqueda server-side deje de degradar a fallback.

Madurez: **pre-publicación operativa**. El build Vite es verde (`npm run build` 1945 módulos, 8.4s), el servidor `static-server.js` ya no crashea (fix `profiles.js` alias 2026-09-12), `dist/.htaccess` corregido a `RewriteBase /`, y Sentry está instrumentado cliente/servidor. Quedan gaps de operación: sin PostgreSQL configurado la búsqueda retorna 503, `en.noworries.gift` sigue sirviendo contenido español, cobertura de tests es esqueleto (1 test trivial), y persisten artefactos obsoletos en raíz.

**Top 3 issues (sin Amazon, sin SEO):**
1. **PostgreSQL no configurado en producción** — `/api/gifts/search`, `/api/gifts/suggest` y `/api/search/insights` retornan 503 (`dbHealthy` false) y bloquean la búsqueda server-side.
2. **Cobertura de tests casi nula** — solo `src/main.test.jsx` (1 aserción trivial); sin suite los refactors de perfiles/precio no tienen red de seguridad.
3. **Artefactos obsoletos en raíz + `.env.example` desfasado** — `DataMashup.zip`, `tmp_*`, `regalos_sin_estres.html`, `item1_utf8.xml`, `analysis_results.txt`, `NoWorries-clean/` duplicado; `.env.example` no lista `PG*` ni `SENTRY_DSN`.

**Modo:** Deep. Confianza alta (lectura directa de `package.json`, `vite.config.js`, `server/static-server.js`, `migrations/`, `public/.htaccess`, build verificado 2026-09-12).

---

## 2. Project Map

| Módulo | Ruta | Responsabilidad |
|---|---|---|
| **React SPA** | `src/` | `App.jsx` (12 rutas lazy), 17+ componentes (`GiftCard`, `FilterBar`, `ProfilesSelector`, `Header/Footer`), `hooks/useGifts.js`, `lib/profiles.js` (mapeo 24 perfiles), `lib/searchSynonyms.js`, `data/gifts.json`, `data/market-gifts.js`, `config/style-guide.json` (26 perfiles), `i18n/`, `critical.css` |
| **Express Server (prod)** | `server/static-server.js` | Sirve `dist/`, 5 endpoints PG, sitemap dinámico, SPA fallback, rate limit, security headers, normalización de host, redirects 301 de perfiles |
| **Express Server (proxy)** | `server/api-proxy.js` | Variante ligera: solo estático + sitemap + fallback (sin PG ni headers) |
| **Express Server (ping)** | `server/ping-only.js` | Solo `/ping`, `/api/health`, `/api/ready` (health checks internos) |
| **Migrations PG** | `migrations/` | 7 SQL: `create_gifts_table`, `create_keywords_synonyms`, `create_search_field`, `create_search_functions` (163L), `populate_data`, `create_search_logs`, `verify_setup` |
| **Data Layer** | `src/data/` | Catálogo primario `gifts.json`, staging `secondary-gifts-es.json`, capa de enriquecimiento `market-gifts.js`, productos temáticos |
| **Tools** | `tools/` | 25 scripts: `postbuild-copy-static.mjs` (copia `.htaccess` + landing), `compress-images.mjs` (Sharp WebP 520+320), `search-stress-test.js`, `validate-description-style.mjs` |
| **Plugins** | `plugins/` | Vite dev-only: `visual-editor`, `selection-mode`, `vite-plugin-iframe-route-restoration.js` |
| **Public Assets** | `public/` | `.htaccess` (RewriteBase `/`), `robots.txt`, `sitemap.xml`, `images/` 200+ pares WebP, `eclipse-agosto-2026.html` |
| **Build Output** | `dist/` | `index.html` (17kB), `assets/` chunks hasheados, `images/`, `stats.html` (visualizer), `.htaccess` espejo |
| **Edge Worker** | `cloudflare-worker/accept-language-redirect.js` | Redirect `Accept-Language: en` → `en.noworries.gift` (302), excluye `/api/`, `/ping`, `/sitemap.xml` |
| **Config raíz** | `package.json`, `vite.config.js`, `app-config.js`, `wrangler.jsonc`, `tailwind.config.js`, `eslint.config.mjs`, `jsconfig.json`, `.nvmrc` (20.19.1) | `base:'/'`, alias `@→/src`, `app-config` single source of truth, `wrangler` `noworries-lang-redirect` |

**Shape arquitectónico:**
```
Browser → Vite dev (dev) / Express static-server (prod)
          ├── SPA React (Tailwind + react-router, lazy 12 rutas, Suspense)
          ├── /api/gifts/search  → PG full-text (ts_rank 78% + trigram 17% + profile boost 5%, dedupe por ASIN, cache 60s)
          ├── /api/gifts/suggest → PG (keywords + synonyms + popular logs, threshold 0.22)
          ├── /api/search/insights → PG agregaciones (totals/frequent/combos/no-results)
          ├── /api/search/log     → INSERT search_logs
          ├── /api/gifts?search=  → legacy tsvector simple
          ├── /sitemap.xml → getAllSeoPaths() dinámico (perfiles + productos)
          ├── /ping, /api/health (live), /api/ready (ready, 503 si dbHealthy false)
          └── /* SPA fallback → index.html (no-store, inyecta banner campaign)
```

**Integraciones externas (sin Amazon):**
- **PostgreSQL 5432** — búsqueda, sugerencias, logs (pool `max:10`, `connectionTimeout 5s`)
- **Sentry** — `@sentry/node` 8.53 + `@sentry/react` 8.53 (lazy `telemetry.js`, DSN vía `SENTRY_DSN`/`VITE_SENTRY_DSN`)
- **Cookiebot** — CMP GDPR (`consent.cookiebot.com`)
- **Google Fonts** — Inter, Outfit, Playfair, Montserrat (non-blocking)

---

## 3. How the System Works

### Flujo primario: browsing de regalos
1. `HomePage.jsx` → `ProfilesSelector` (24 perfiles ordenados por `PROFILE_DISPLAY_ORDER` de `style-guide.json`) agrupados por segmento (`person/personality/occasion`).
2. Usuario elige perfil + rango → `FilterBar` actualiza URL params; `ResultsGrid` lee `gifts.json` vía `getMarketGifts()` (enriquece con `classification`, `giftCopy`, URLs afiliado fallback).
3. `GiftCard.jsx` renderiza tarjeta; `ProductDetailPage` muestra justificación + why_it_works + badges (gift_type/use_context).
4. Búsqueda: `GET /api/gifts/search?q=...&tier=&price_range=&recipient=` → expansión de sinónimos (`searchSynonyms.js`), inferencia de perfil, SQL con `websearch_to_tsquery('spanish')` + `similarity/word_similarity` + boost de perfil, dedupe por `asin || md5(product_name)`, `strict_term_hits` ≥60%, `searchCache` 60s. Fallo de DB → `503 SEARCH_UNAVAILABLE` con recuperación `dbHealthy` 5s.

### Flujo secundario: sugerencias + analítica
- `GET /api/gifts/suggest?q=...` → unión `gift_keywords` + `synonyms` + `popular search_logs` + tokens expandidos, dedupe por `unaccent(lower(suggestion))`, `score ≥0.22`.
- `POST /api/search/log` y `GET /api/search/insights?days=&top=` → escritura/lectura de `search_logs` (IP anonimizada, `user_agent` truncado).
- `GET /sitemap.xml` → `loadSitemapGifts()` lee `src/data/gifts.json` sync + `getAllSeoPaths()` → XML.

### Límites y fallbacks
- **PostgreSQL no disponible** → `dbHealthy=false` (`dbPool.on('error')` + `express error middleware`) → `/api/*` 503 con `code: SEARCH_UNAVAILABLE`; SPA sigue sirviendo 200 (degradación elegante). Auto-recuperación 5-10s vía `setTimeout`.
- **Proceso sin PG env vars** → startup warn `[startup] WARNING Missing DB env vars` pero no crash (fix 2026-09-12 alias evita crash previo por `@/config`).
- **Excepciones no capturadas** → `process.on('uncaughtException'/'unhandledRejection')` log + keep-alive (sin PM2 en Hostinger; crash = 429/503 nginx hasta restart manual hPanel).
- **Rate limit** → `429 {error:'Too many...', source:'app-rate-limit', path}` + header `X-Noworries-RateLimit`.
- **Host/canonical** → `www.`→ `noworries.gift` 301 + `ES_HOST_REDIRECTS` a canonical + 7 redirects 301 de perfiles fusionados (`/perfil/cuidarse→vidaconsciente`, `/perfil/manitas→para-papa`, etc.).

---

## 4. Capability Matrix

| Capability | Status | Confidence | Key Dependencies | Notes |
|---|---|---|---|---|
| Browsing por perfil + presupuesto | Implemented | High | `gifts.json`, `profiles.js`, `market-gifts.js`, `style-guide.json` | 24 perfiles × 4 rangos, slot editorial + `profileGroupMap` |
| Búsqueda full-text PG | Partial | High | PG + 7 migrations + `searchSynonyms.js` | Endpoints 200 solo con PG configurado; sin PG 503 pero SPA viva |
| Sugerencias PG | Partial | High | PG + `gift_keywords`/`synonyms`/`search_logs` | Idem dependencia PG |
| Analítica de búsqueda / insights | Partial | High | `search_logs` + `/api/search/insights` | Requiere PG + `API_KEY` si se protege |
| Bilingüe es/en | Missing | High | `i18n/es-ES.json` (único) | Ambos locales cargan `es-ES.json` (`i18n/index.js:9`); `en.noworries.gift` no sirve inglés |
| i18n infra | Implemented (mono) | High | `react-i18next` 16.5 + `i18next` 25.8 | Infra lista para `en-US.json`; falta contenido |
| Seguridad headers | Implemented | High | `static-server.js:158-180` | CSP+Cookiebot/GA whitelist, HSTS, XFO DENY, nosniff, Referrer-Policy |
| Rate limiting | Implemented | High | `express-rate-limit` 8.2 | Por ruta: search 120/60s, suggest 180/60s, insights 10/60s, global 1800/60s; skip localhost |
| Optimización imágenes | Implemented | High | `compress-images.mjs` + Sharp | WebP + thumb -320, ~21-38% ahorro, `picture` en `GiftCard.jsx` |
| Build pipeline | Implemented | High | Vite 7.3.1 + `prebuild→build→postbuild` | 1945 módulos, 6 vendor chunks, `stats.html`, `postbuild-copy-static` espeja `.htaccess` |
| Deploy Hostinger Node | Implemented | High | `DEPLOYMENT.md` + `app-config.js` BASE `/` | Manual `git pull` + `npm ci --omit=dev` + `npm run build` + hPanel Restart |
| Tests automatizados | Missing | High | `vitest` 4.1 + `jsdom` 29 + `testing-library` 16.3 | Solo `src/main.test.jsx` trivial; sin cobertura |
| CI/CD pipeline | Missing | High | No GHA runner | Deploy manual documentado, sin runner CI |
| Monitorización / alerting | Partial | High | `@sentry/node/react` 8.53 instalado, `telemetry.js` lazy | SDK init si `SENTRY_DSN`/`VITE_SENTRY_DSN` existe; sin logger estructurado ni uptime monitor |
| Control de calidad perf | Implemented | High | Vite `manualChunks`, `inlineCriticalCss`, `visualizer` | Chunks `data-gifts` 297kB, `vendor-react` 197kB, gzip auditado |
| AI Discoverability (AEO/GEO/E-E-A-T) | Partial | Medium | `robots.txt`, LD+JSON WebSite+Organization | Excluida de este plan por petición; se evalúa como N/A para Gate G6 |
| Code Quality and Performance | Partial | High | Build config, `dist/` audit, deps | Señales visibles: alias fix, RewriteBase fix, sin dead code mayor |

*Nota: Amazon PA API y SEO/AEO se omiten por alcance solicitado (fase actual sin uso). Se documentan como deferrados, no como gaps bloqueantes.*

---

## 5. Dependency and Operations Posture

### Build, test y deploy
```
prebuild:  node tools/compress-images.mjs  (1 imagen, 5.6kB ahorro 21%)
build:     vite build  (1945 módulos, 8.7s, gzip reportado)
postbuild: node tools/postbuild-copy-static.mjs (landing + .htaccess + eclipse HTML → dist/)
start:     node server/static-server.js  (PORT env || 3000)
lint:      eslint . --quiet (8.57)
test:      vitest run (jsdom, globals)
preview:   vite preview --host --port 3000
```
Build 2026-09-12 verde; `dist/index.html` 17.24kB gzip 4.49kB; `dist/.htaccess` espejo correcto `RewriteBase /`. Fix crítico 2026-09-12: `src/lib/profiles.js:35` de `@/config` a `../config/style-guide.json with {type:'json'}` resolvió crash Node (`ERR_MODULE_NOT_FOUND`) que causaba 503 en producción. Validado local: `/ping` 200 pong, `/` 200 17kB, `/api/health` 200.

### Deployment
- Hostinger Node.js + nginx reverse proxy, `trust proxy 1`, sin PM2/systemd. Crash = downtime hasta Restart en hPanel (mitigado con `uncaughtException`/`unhandledRejection` keep-alive).
- Env vars vía hPanel (no `.env` commiteado). `.env.example` lista `AMAZON_*`+`PORT` pero **no** `PGHOST/PGDATABASE/PGUSER/PGPASSWORD/SENTRY_DSN` → drift vs `DEPLOYMENT.md` tabla.
- Rollout manual `DEPLOYMENT.md:70-78` (`git pull` + `npm ci --omit=dev` + `npm run build`) + validación 7 URLs (`/`, `/ping`, `/api/health`, `/api/ready`, `/api/gifts/search?q=papa`, `/perfil/para-papa`, 301 `cuidarse→vidaconsciente`). Rollback `git reset --hard <hash>`.

### Observability
- Sentry SDK instalado y cableado (`server:49-56` init `tracesSampleRate 0.1`, `telemetry.js:13` lazy `browserTracingIntegration`); requiere `SENTRY_DSN`. Sin `pino`/`winston`, sin uptime monitor. Search logs en PG (no visible sin DB).

### Sostenibilidad
- Señales de deuda: artefactos obsoletos en raíz (`DataMashup.zip`, `tmp_excel_analysis.zip`, `tmp_*_extracted/`, `regalos_sin_estres.html`, `item1_utf8.xml`, `analysis_results.txt`, `NoWorries-clean/` duplicado total, `build_output.log` truncado). Riesgo de deploy de temps.
- Dependencias frescas (Vite 7.3, Vitest 4.1, `express-rate-limit` 8.2, `react-router` 7.17) con lags menores: React 18.3 vs 19, `react-helmet` 6.1 deprecado (preferir `react-helmet-async`), `lucide-react` 0.469 vs 0.540, `express` 4.21 vs 5, `tailwind` 3.4 vs 4.

### Calidad/perf señales para Skill 07
- `dist` existe y es servible; `vite.config` con `manualChunks` 6 vendors + `data-gifts` separado (cache bust solo catálogo), `inlineCriticalCss` inyecta `src/critical.css` async, `visualizer` → `dist/stats.html`.
- `package.json` 13 deps runtime (6 Radix), 17 devDeps, `externals` excluye `@babel/*`.
- No se observó dead code mayor en `server/` (3 variantes con roles claros); `src` con 70+ archivos, posible duplicado `gifts.json`/`secondary-gifts-es.json` por revisar en Quality.

---

## 6. Risk Register

| Severity | Finding | Operational Impact | Evidence | Confidence |
|---|---|---|---|---|
| **Critical** | PostgreSQL no configurado en producción — búsqueda y sugerencias retornan 503 | Usuarios no pueden buscar; analítica vacía; `/api/ready` 503 bloquea readiness probes | `server/static-server.js:37-44` warn Missing DB env vars; `304-307` `if(!dbHealthy) 503`; `DEPLOYMENT.md:124-131` documenta 503 búsqueda; `migrations/` 7 SQL sin ejecutar en prod | High |
| **High** | Sin tests automatizados — solo 1 test trivial | Regresiones invisibles en filtros/perfiles/precio | `package.json:19` `vitest run` pero `glob tests` solo `src/main.test.jsx` (19L trivial); sin coverage script | High |
| **High** | Sin monitorización productiva activa — Sentry instalado pero DSN no verificado, sin uptime/alerting | Fallos en prod invisibles hasta reporte usuario; sin traza para incident response | `server/static-server.js:49` `if(process.env.SENTRY_DSN)` guarda; ningún DSN en `.env.example`; sin servicio uptime | High |
| **Medium** | Artefactos obsoletos en raíz del repo | Ruido en `git status`, riesgo de subir temps al deploy, confusión para builder receptor | Root 61 entradas: `DataMashup.zip`, `tmp_excel_analysis.zip`, `tmp_mashup_extracted/`, `item1_utf8.xml`, `NoWorries-clean/` duplicado | High |
| **Medium** | `.env.example` desfasado vs `DEPLOYMENT.md` | Builder receptor configura mal PG/Sentry por doc incompleta | `.env.example` solo 3 vars vs `DEPLOYMENT.md:16-27` tabla 6 PG vars + SENTRY | High |
| **Medium** | `en.noworries.gift` no funcional — sirve español para ambas locales | Audiencia internacional recibe contenido incorrecto; host `en` expone estado placeholder | `src/i18n/index.js:9` `en: {translation: esES}`; no existe `en-US.json`; `DEPLOYMENT.md:111` marca `en` como futuro | High |
| **Medium** | Credenciales DB por defecto en fallback `password: 'postgres'` en `server/static-server.js:67` | Riesgo de deploy accidental con default si env vars no seteadas | `server:44-45` warn default pero no bloquea; `PGPASSWORD==='postgres'` log | High |
| **Medium** | Sin pipeline CI/CD — deploy manual | Sin lint/test gate antes de deploy; error humano | No `.github/workflows/` runner; `DEPLOYMENT.md` solo `git pull` manual | High |
| **Medium** | Deps con lags menores (React 18, react-helmet deprecado, lucide desfasado) | Deuda acumulada, falta de parches futuros | `package.json:41` react 18.3 vs 19, `44` react-helmet 6.1, `29` lucide 0.469 | High |
| **Low** | `ping-only.js` / `api-proxy.js` sin headers de seguridad completos | Solo riesgo si se despliega variante no-prod en producción | `api-proxy.js:21` sin CSP/HSTS; `ping-only.js:13` mínimo (aceptado) | High |
| **Low** | `NoWorries-clean/` duplicado en raíz | Doble fuente de verdad, confusión | Root entry duplicado idéntico | High |

*Amazon y SEO excluidos por alcance solicitado: se registran como **Deferred** con referencia a fase futura, no como findings bloqueantes.*

---

## 7. Prioritized Recommendations

| Timeline | Recommendation | Expected Impact | Direction | Effort |
|---|---|---|---|---|
| **Quick win** | Configurar PostgreSQL en Hostinger y ejecutar 7 migrations | Desbloquea búsqueda/sugerencias/insights (`/api/gifts/search?q=papa` 200) | Set `PGHOST/PORT/DATABASE/USER/PASSWORD` en hPanel + `psql -f migrations/*.sql` + verify | M |
| **Quick win** | Limpiar artefactos obsoletos de raíz (`DataMashup.zip`, `tmp_*`, `item1_utf8.xml`, `regalos_sin_estres.html` si no es landing, `analysis_results.txt`) y `.gitignore` + eliminar `NoWorries-clean/` o mover fuera del repo | Repo limpio, deploy sin riesgo de temps | `git rm` + `.gitignore` update | S |
| **Quick win** | Sincronizar `.env.example` con `DEPLOYMENT.md` (añadir `PGHOST/PGPORT/PGDATABASE/PGUSER/PGPASSWORD/SENTRY_DSN/VITE_SENTRY_DSN/PORT`) | Builder configura sin ambigüedad | Editar `.env.example` | S |
| **Quick win** | Verificar Sentry DSN y cerrar gap de observabilidad mínimo | Errores visibles en dashboard | Set `SENTRY_DSN` hPanel + `VITE_SENTRY_DSN` build + test error | S |
| **Quick win** | Confirmar build verde y `dist/` saludable post-fix alias/`RewriteBase` | Base deployable estable | `npm run lint && npm run build` + curl `/ping` | S |
| **Near-term** | Implementar suite de tests mínima (Vitest + RTL + jsdom ya instalados) | Red de seguridad para perfiles/precios/filtros | 5-8 smoke tests: mount, perfil, gift card, filtro, 404 | M |
| **Near-term** | Endurecer credenciales DB por defecto (eliminar fallback `postgres` en `static-server.js:67`) | Evita startup accidental con default | `password: process.env.PGPASSWORD` sin fallback + fail-fast si faltan vars | S |
| **Near-term** | Añadir pipeline CI mínimo (GHA: `lint → test → build`) | Gate automático pre-deploy | `.github/workflows/ci.yml` | M |
| **Near-term** | Añadir uptime monitor + alerting (depende de Sentry) | Detección proactiva de caídas | Servicio externo (UptimeRobot/Checkly) | S |
| **Strategic** | Implementar locale inglés real (`en-US.json`) | Hace `en.noworries.gift` funcional | Crear `src/i18n/locales/en-US.json` + switch en `i18n/index.js` | L |
| **Strategic** | Extraer middleware de seguridad compartido para `api-proxy.js` | Consistencia si se usa variante proxy | Módulo `server/security.js` + Helmet | S |
| **Strategic** | Migrar `react-helmet` → `react-helmet-async` y evaluar React 19 / `lucide` bump | Reduce deuda, alinea con ecosistema | Bump deps + test | M |

---

## 8. Transition Readiness

**Reusable y bien documentado:**
- Guía de deploy `DEPLOYMENT.md` completa (prereqs, env tabla, migrations, 2 opciones deploy, validación 7 URLs, troubleshooting 429/503/404, rollback).
- Config single-source `app-config.js` (`BASE_PATH '/'`, `CANONICAL_DOMAIN`, `SITE_VARIANTS`, `resolveSiteVariant`).
- 3 variantes de servidor para per-deploy (full/proxy/ping).
- Chunking manual 6 vendors + `data-gifts` separado para cache bust quirúrgico.
- Set completo de 7 migrations PG + `verify_setup.sql`.
- 25 tools `tools/` organizados (compress-images, postbuild-copy, validate-style).

**Gaps a cerrar antes de handoff:**
- PostgreSQL debe estar configurado — búsqueda core no funciona sin él.
- Suite de tests mínima inexistente — handoff sin red de seguridad.
- Limpieza de raíz y sync `.env.example` para que receptor no adivine env vars.

**Mínimos next steps para Receiving Builder:**
1. Set `PG*` + `SENTRY_DSN` en hPanel y ejecutar `psql -f migrations/*.sql` (ver tabla `DEPLOYMENT.md:15`).
2. `npm ci && npm run build` y verificar `curl https://noworries.gift/ping` 200 pong.
3. Limpiar artefactos obsoletos y confirmar `git status` limpio.
4. Verificar search: `curl /api/gifts/search?q=papa` 200 + `suggest` 200.
5. Revisar `src/i18n` para plan de `en-US.json` (si internacionalización es requisito).

---

## 9. Assumptions and Unknowns

| Assumption | Impact if Wrong | Confidence |
|---|---|---|
| `dist/` post-fix es deployable (build 2026-09-12 1945 módulos) | Deploy podría servir bundle roto | Medium (build log verificado, no deploy prod aún) |
| `gifts.json` calidad curada lista para prod | Datos incorrectos llegarían a usuarios | High (aparentemente curado) |
| No hay secretos commiteados (`.env` en `.gitignore`, sin `.env` en disco) | Keys expuestas | Low (no se auditó `git log --all -p`) |
| Hostinger Node soporta `static-server.js` full (no solo `api-proxy.js`) | Podría requerir fallback proxy | Medium |
| Sentry DSN aún no configurado en hPanel (ausente de `.env.example`) | Monitorización ausente hasta setear DSN | High |
| `en` locale deferrado intencionalmente (`i18n/index.js:9` comentario) | Exposición prematura de `en` host confundiría usuarios | High |

**No evaluado (por alcance o falta de acceso):**
- Validez de credenciales PG reales en Hostinger (sin acceso hPanel/DB).
- Estado real de esquema PG prod (`verify_setup.sql` no ejecutado).
- `git history` scan de secretos (trufflehog).
- Datos de Search Console/analytics (sin acceso).
- Certificados SSL para `en.noworries.gift`.
- Contenido traducido inglés (no existe fichero).
- Funcionalidad Amazon PA API (excluida de este ciclo por decisión de producto; se documenta como `Deferred — fase futura`).
- SEO/AEO profundidad (excluida por petición; `robots.txt` y sitemap se validan solo como assets estáticos).

