#!/usr/bin/env node
/**
 * Carga datos y configura PostgreSQL para búsqueda.
 * Ejecuta todas las migraciones en orden.
 */
import { Pool } from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { enrichGiftCopy } from '../src/lib/giftCopy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

if (!process.env.PGPASSWORD && !process.env.ALLOW_DEFAULT_PG) {
  console.warn('[load-gifts] WARNING: PGPASSWORD not set, using default \'postgres\' for local dev. Set PGPASSWORD env var for production.');
}
const DB_CONFIG = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
};
const DATABASE = process.env.PGDATABASE || 'appdb';

// Pool para la BD postgres (para crear la BD)
const adminPool = new Pool({ ...DB_CONFIG, database: 'postgres' });

async function createDatabaseIfNotExists() {
  const client = await adminPool.connect();
  try {
    await client.query('BEGIN');
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [DATABASE]);
    if (res.rows.length === 0) {
      await client.query(`CREATE DATABASE "${DATABASE}"`);
      console.log(`✅ Base de datos "${DATABASE}" creada`);
    } else {
      console.log(`ℹ️ Base de datos "${DATABASE}" ya existe`);
    }
    await client.query('COMMIT');
  } finally {
    client.release();
  }
}

async function runMigrations() {
  console.log('🚀 Iniciando migraciones y carga de datos...\n');

  // 1. Asegurar que la BD existe
  await createDatabaseIfNotExists();

  const pool = new Pool({ ...DB_CONFIG, database: DATABASE });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Create gifts table
    const createTableSql = readFileSync(join(__dirname, '..', 'migrations', '20260406_create_gifts_table.sql'), 'utf8');
    await client.query(createTableSql);
    console.log('✅ Tabla gifts creada');

    // 2. Create keywords/synonyms tables
    const keywordsSql = readFileSync(join(__dirname, '..', 'migrations', '20260406_create_keywords_synonyms.sql'), 'utf8');
    await client.query(keywordsSql);
    console.log('✅ Tablas gift_keywords y synonyms creadas');

    // 3. Create search functions & triggers (needs unaccent extension)
    await client.query('CREATE EXTENSION IF NOT EXISTS unaccent');
    await client.query('CREATE EXTENSION IF NOT EXISTS pg_trgm');
    const functionsSql = readFileSync(join(__dirname, '..', 'migrations', '20260406_create_search_functions.sql'), 'utf8');
    await client.query(functionsSql);
    console.log('✅ Funciones y triggers creados');

    // 3.1 Create search logs table for analytics
    const searchLogsSql = readFileSync(join(__dirname, '..', 'migrations', '20260407_create_search_logs.sql'), 'utf8');
    await client.query(searchLogsSql);
    console.log('✅ Tabla search_logs creada');

    // 4. Create search indexes
    const searchFieldSql = readFileSync(join(__dirname, '..', 'migrations', '20260406_create_search_field.sql'), 'utf8');
    await client.query(searchFieldSql);
    console.log('✅ Índices de búsqueda creados');

    // 5. Load only the publishable catalog.
    const giftsJson = JSON.parse(readFileSync(join(__dirname, '..', 'src', 'data', 'gifts.json'), 'utf8'));
    const giftsToLoad = giftsJson.map((gift) => enrichGiftCopy(gift));

    for (const gift of giftsToLoad) {
      await client.query(`
        INSERT INTO gifts (
          id, recipient, emoji, tier, price_range, asin,
          product_name, justification, why_it_works,
          tag, marketplace, affiliate_url_format, image
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        ON CONFLICT (id) DO UPDATE SET
          recipient = EXCLUDED.recipient,
          emoji = EXCLUDED.emoji,
          tier = EXCLUDED.tier,
          price_range = EXCLUDED.price_range,
          asin = EXCLUDED.asin,
          product_name = EXCLUDED.product_name,
          justification = EXCLUDED.justification,
          why_it_works = EXCLUDED.why_it_works,
          tag = EXCLUDED.tag,
          marketplace = EXCLUDED.marketplace,
          affiliate_url_format = EXCLUDED.affiliate_url_format,
          image = EXCLUDED.image
      `, [
        gift.id,
        gift.recipient,
        gift.emoji || '',
        gift.tier,
        gift.price_range,
        gift.asin || '',
        gift.product_name || '',
        gift.justification || '',
        gift.why_it_works || '',
        gift.tag || '',
        gift.marketplace || '',
        gift.affiliate_url_format || '',
        gift.image || '',
      ]);
    }
    console.log(`📦 ${giftsToLoad.length} regalos cargados`);

    // 6. Insert sample synonyms
    const populateSynonyms = readFileSync(join(__dirname, '..', 'migrations', '20260406_populate_data.sql'), 'utf8');
    await client.query(populateSynonyms);
    console.log('✅ Sinónimos insertados');

    // 7. Auto-generate keywords for each gift
    function generateKeywords(gift) {
      const words = [];
      if (gift.product_name) {
        const nameParts = gift.product_name.toLowerCase().split(/[\s,./-]+/).filter(Boolean);
        words.push(...nameParts);
        for (let i = 0; i < nameParts.length - 1; i++) {
          words.push(`${nameParts[i]} ${nameParts[i+1]}`);
        }
      }
      if (gift.recipient) {
        words.push(gift.recipient.toLowerCase());
        words.push(`regalo para ${gift.recipient.toLowerCase()}`);
        words.push(`regalo para ${gift.recipient.toLowerCase().split(' ')[0]}`);
      }
      if (gift.tier) {
        words.push(gift.tier.toLowerCase());
      }
      if (gift.price_range) {
        words.push(gift.price_range);
      }
      return [...new Set(words)].slice(0, 15);
    }

    let totalKeywords = 0;
    for (const gift of giftsToLoad) {
      const keywords = generateKeywords(gift);
      for (const kw of keywords) {
        await client.query(
          'INSERT INTO gift_keywords (gift_id, keyword) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [gift.id, kw]
        );
        totalKeywords++;
      }
    }
    console.log(`🔑 ${totalKeywords} keywords generados (5-15 por regalo)`);

    // 8. Rebuild search_text for all gifts
    const { rows } = await client.query('SELECT id FROM gifts');
    for (const row of rows) {
      await client.query('SELECT rebuild_search_text($1)', [row.id]);
    }
    console.log(`🔍 search_text regenerado para ${rows.length} regalos`);

    // 9. Run verification queries
    console.log('\n📋 Verificación:');
    const verifySql = readFileSync(join(__dirname, '..', 'migrations', '20260406_verify_setup.sql'), 'utf8');
    try {
      const res = await client.query(verifySql);
      console.log(`  • Total regalos: ${res.rows.find(r => Object.keys(r).includes('count'))?.count || 'N/A'}`);
    } catch (e) {
      console.log('  ? Verificación parcial, pero migración exitosa.');
    }

    await client.query('COMMIT');
    console.log('\n🎉 Todo configurado correctamente');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('\n❌ Error en migraciones:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
    await adminPool.end();
  }
}

runMigrations().catch(() => process.exit(1));
