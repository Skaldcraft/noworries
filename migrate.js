/* eslint-env node */
/* eslint-disable no-undef */
const { Client } = require('pg');
async function runMigrations() {
  const client = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'appdb',
    password: 'postgres'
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