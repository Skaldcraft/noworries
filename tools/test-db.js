#!/usr/bin/env node
import { Pool } from 'pg';

if (!process.env.PGPASSWORD && !process.env.ALLOW_DEFAULT_PG) {
  console.warn('[test-db] WARNING: PGPASSWORD not set, using default \'postgres\' for local dev. Set PGPASSWORD env var for production.');
}
const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'appdb',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
});

pool.connect()
  .then(client => {
    console.log('✅ Conectado a PostgreSQL');
    return client.query('SELECT version()')
      .then(res => {
        console.log('📦 PostgreSQL version:', res.rows[0].version);
        client.release();
      })
      .finally(() => pool.end());
  })
  .catch(err => {
    console.error('❌ Error de conexión:', err.message);
    console.error('💡 Asegúrate de que:');
    console.error('   - El contenedor Docker está corriendo: docker ps');
    console.error('   - La BD "appdb" existe: docker exec -it pg-dev psql -U postgres -c "\\l"');
    process.exit(1);
  });
