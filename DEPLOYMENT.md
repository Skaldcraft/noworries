# Deployment Guide — NoWorries (Hostinger Node.js)

## Prerequisites

- Node.js 20+ and npm 10+ (local machine)
- Git access to the `main` branch
- Hostinger hPanel access
- SSH access to the Hostinger server (optional but recommended)
- PostgreSQL **opcional**: Business Web Hosting trae MariaDB/MySQL, no PG. Sin PG la web funciona en fallback local (`gifts.json`). Para búsqueda server real usa PG externo (Neon/Supabase/Railway) — ver §1.

---

## 1. Environment Setup (first deployment only)

> **Nota 2026-09-12:** Business Web Hosting no incluye PG. El bloque PG de abajo es **opcional** — solo si usas PG externo (Neon/Supabase/Railway) para activar `/api/gifts/search`. Sin PG la SPA sirve 200 con fallback local.

In Hostinger hPanel → **Node.js** → **Environment Variables**, add:

| Variable | Description |
|---|---|
| `PGHOST` | PG externo host (ej `ep-xxx.neon.tech`) — **opcional**, omitir para fallback |
| `PGPORT` | PostgreSQL port (default: `5432`) — opcional |
| `PGDATABASE` | Database name — opcional |
| `PGUSER` | Database user — opcional |
| `PGPASSWORD` | Database password — opcional (no usar `postgres`) |
| `AMAZON_ACCESS_KEY` | Amazon PA API access key (**optional** — omit to disable Amazon product lookup) |
| `AMAZON_SECRET_KEY` | Amazon PA API secret key (**optional**) |
| `AMAZON_PARTNER_TAG` | Amazon associate tag (**optional**) |
| `PORT` | Server port (default: `3000`) |

> **Security**: Never commit `.env` to the repository. Use Hostinger's environment variable panel instead.

---

## 2. Database Migration (first deployment only)

Run each migration file in order against the production database:

```bash
psql -U $PGUSER -h $PGHOST -d $PGDATABASE -f migrations/20260406_create_gifts_table.sql
psql -U $PGUSER -h $PGHOST -d $PGDATABASE -f migrations/20260406_create_keywords_synonyms.sql
psql -U $PGUSER -h $PGHOST -d $PGDATABASE -f migrations/20260406_create_search_field.sql
psql -U $PGUSER -h $PGHOST -d $PGDATABASE -f migrations/20260406_create_search_functions.sql
psql -U $PGUSER -h $PGHOST -d $PGDATABASE -f migrations/20260406_populate_data.sql
psql -U $PGUSER -h $PGHOST -d $PGDATABASE -f migrations/20260407_create_search_logs.sql
```

Run the verify script to confirm all tables and indexes are present:

```bash
psql -U $PGUSER -h $PGHOST -d $PGDATABASE -f migrations/20260406_verify_setup.sql
```

---

## 3. Build

On your local machine:

```bash
npm ci
npm run build
```

Output: `dist/` folder (static assets ready to serve).

---

## 4. Deploy to Hostinger

### Option A — Git pull (recommended for updates)

SSH into the server and pull the latest code:

```bash
cd ~/domains/noworries.gift/public_html
git pull origin main
npm ci --omit=dev
npm run build
```

### Option B — Manual upload

1. Upload the entire project directory (excluding `node_modules/`) to `~/domains/noworries.gift/public_html/`
2. SSH in and run `npm ci --omit=dev && npm run build`

---

## 5. Start / Restart the Server

In **Hostinger hPanel → Node.js**:
1. Set startup file: `server/static-server.js`
2. Click **Restart** (or **Start** on first deployment)

The server listens on the port assigned by Hostinger (passed via `PORT` env var).

---

## 6. Validation Checks

After deployment, verify these URLs return the expected responses:

| URL | Expected |
|---|---|
| `https://noworries.gift/` | 200 — React SPA homepage |
| `https://noworries.gift/ping` | 200 — text `pong` |
| `https://noworries.gift/api/health` | 200 — liveness JSON, `healthy` o `degraded` |
| `https://noworries.gift/api/ready` | 200 — `{"status":"ready"}` |
| `https://noworries.gift/api/gifts/search?q=papa` | 200 — JSON with gifts array |
| `https://noworries.gift/perfil/papa/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/bebes/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/abuelos/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/amantes-de-los-animales/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/regalos-bienestar-autocuidado/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/basicos-utiles/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/quien-lo-tiene-todo/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/amigo-invisible/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/cocinillas/` | 200 — React SPA (pilot profile page) |
| `https://noworries.gift/perfil/manitas` | 301 → `/perfil/papa/` |
| `https://noworries.gift/perfil/cuidarse` | 301 → `/perfil/regalos-bienestar-autocuidado/` |
| `https://noworries.gift/perfil/para-gente-casera` | 301 → `/perfil/basicos-utiles/` |
| `https://noworries.gift/perfil/amigo_invisible` | 301 → `/perfil/amigo-invisible/` |

`en.noworries.gift` remains a future host and should not be exposed publicly until its DNS, SSL, content, and smoke checks are ready.

---

## 7. Troubleshooting

### Site returns HTTP 429 with empty body

Hostinger's nginx returns 429 when the Node.js process is not running.
- Check hPanel → Node.js → confirm the app is running.
- If it crashed: check the app logs in hPanel for error messages.
- Common causes: missing env vars (check startup logs for `[startup] WARNING`), database connection failure.

### Server starts but search returns 503

The `dbHealthy` flag is false (database error detected).
- Check PostgreSQL is running and accessible from the server.
- Check DB credentials in environment variables.
- The server recovers automatically after 5 seconds; retry the request.

`/api/health` stays 200 during this state and reports `degraded`, so liveness checks do not mistake a brief DB issue for a dead Node.js process. Use `/api/ready` if you need a strict readiness signal for database-backed endpoints.

### 404 on page refresh (deep links)

All non-asset URLs are served as `index.html` by the SPA fallback. If 404s occur, verify `server/static-server.js` is running (not a static file server).

---

## 8. Monitoring (Uptime + Sentry)

**Uptime externo (gratis):** UptimeRobot o Checkly
1. Crea 2 checks HTTP(s):
   - `https://noworries.gift/ping` → expect `200 pong` cada 1 min
   - `https://noworries.gift/api/health` → expect `200 {"status":"healthy"}` cada 1 min
2. Alerta email/Slack si ≠200 o `degraded` >2 min
3. Local: `npm run check:health` o `BASE_URL=https://noworries.gift node tools/check-health.mjs` (exit 1 si falla, para cron/CI)

**Sentry:**
- hPanel → Node.js → `SENTRY_DSN=https://...@o...ingest.sentry.io/...` + build `VITE_SENTRY_DSN` igual
- Restart → verifica `Sentry initialized` en logs → provoca test `telemetry.error('test-monitor')` → debe aparecer en dashboard

**Hostinger sin PM2:** sin monitor, un crash queda en 429/503 hasta que entres a hPanel.

---

## 9. Rollback

To roll back to the previous deployment:

```bash
cd ~/domains/noworries.gift/public_html
git log --oneline -5          # Find the last good commit hash
git reset --hard <commit-hash>
npm ci --omit=dev
npm run build
```

Then restart the app in hPanel.
