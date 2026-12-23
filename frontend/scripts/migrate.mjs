import pg from 'pg';
import fs from 'node:fs';

if (fs.existsSync('.env')) {
  process.loadEnvFile('.env');
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.log('[migrate] DATABASE_URL no está definida. Se omite migración.');
  process.exit(0);
}

const isLocal = /localhost|127\.0\.0\.1/.test(connectionString);
const pool = new pg.Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
  max: 1,
  connectionTimeoutMillis: 10_000,
});

const migrations = [
  {
    name: '001_add_product_description',
    sql: `ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT;`,
  },
  {
    name: '002_add_product_images',
    sql: `
      ALTER TABLE products ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;
      UPDATE products
      SET images = jsonb_build_array(image_url)
      WHERE image_url IS NOT NULL
        AND BTRIM(image_url) <> ''
        AND (images IS NULL OR images = '[]'::jsonb);
    `,
  },
];

async function run() {
  const client = await pool.connect();
  try {
    for (const migration of migrations) {
      await client.query(migration.sql);
      console.log(`[migrate] OK: ${migration.name}`);
    }
    console.log('[migrate] Migraciones completas.');
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((error) => {
  const msg = error?.message || String(error);
  // En local, si la DB no está levantada no bloqueamos el build/dev.
  if (isLocal) {
    console.warn(`[migrate] Aviso (local): no se pudo conectar a la DB. Se omite migración. Detalle: ${msg}`);
    process.exit(0);
  }
  console.error('[migrate] Error ejecutando migraciones:', msg);
  process.exit(1);
});
