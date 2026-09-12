const { Client } = require('pg');
const fs = require('fs');

async function runMigrations() {
  // dev-only fallback — never use default password in production (see server/static-server.js fail-fast)
  if (!process.env.PGPASSWORD && !process.env.ALLOW_DEFAULT_PG) {
    console.warn('[migrate.cjs] WARNING: PGPASSWORD not set, using default \'postgres\' for local dev. Set PGPASSWORD env var for production.');
  }
  const client = new Client({
    user: process.env.PGUSER || 'postgres',
    host: process.env.PGHOST || '127.0.0.1',
    port: Number(process.env.PGPORT || 5433),
    database: process.env.PGDATABASE || 'appdb',
    password: process.env.PGPASSWORD || 'postgres'
  });

  try {
    await client.connect();
    const scripts = [
  'migrations/20260406_create_gifts_table.sql',
  'migrations/20260406_create_search_field.sql',
  'migrations/20260406_create_keywords_synonyms.sql',
  'migrations/20260406_create_search_functions.sql',
  'migrations/20260407_create_search_logs.sql',
  'migrations/20260406_populate_data.sql',
  'migrations/20260406_verify_setup.sql'
];

    for (const script of scripts) {
      const sql = fs.readFileSync(script, 'utf8');
      console.log('\nRunning migration: ' + script + '\n');
      await client.query(sql);
    }

    console.log('\nAll migrations completed successfully!\n');
  } catch (err) {
    console.error('Migration failed:', err.message);
  } finally {
    await client.end();
  }
}

runMigrations();