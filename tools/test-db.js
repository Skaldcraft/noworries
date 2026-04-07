#!/usr/bin/env node
import { Pool } from 'pg';

const pool = new Pool({
  host: 'localhost',
  port: 5432,
  database: 'appdb',
  user: 'postgres',
  password: 'postgres',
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
