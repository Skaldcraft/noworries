/* eslint-env node */
/* eslint-disable no-undef */
const { Client } = require('pg');
async function runMigrations() {
  // dev-only fallback — never use default password in production (see server/static-server.js fail-fast)
  if (!process.env.PGPASSWORD && !process.env.ALLOW_DEFAULT_PG) {
    console.warn('[migrate] WARNING: PGPASSWORD not set, using default \'postgres\' for local dev. Set PGPASSWORD env var for production.');
  }
  const client = new Client({
    user: process.env.PGUSER || 'postgres',
    host: process.env.PGHOST || 'localhost',
    database: process.env.PGDATABASE || 'appdb',
    password: process.env.PGPASSWORD || 'postgres'
  });

  try {
    await client.connect();
    const scripts = [
      'create_search_field.sql',
      'create_keywords_synonyms.sql',
      'create_search_functions.sql',
      'populate_data.sql'
    ];

    for (const script of scripts) {
      const sql = require('fs').readFileSync(script, 'utf8');
      console.log(`\nRunning migration: ${script}\n`);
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