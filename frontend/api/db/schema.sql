-- Esquema para Postgres (Neon / Supabase).
-- Pegar y ejecutar en el editor SQL de Neon o Supabase.
-- Después ejecutar seed.sql para cargar los datos de ejemplo de unoyuno.

CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS materials (
  id SERIAL PRIMARY KEY,
  name VARCHAR(80) NOT NULL,
  category_id INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  UNIQUE (category_id, name)
);

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price NUMERIC(12,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  icon VARCHAR(10) DEFAULT '🧉',
  image_url VARCHAR(500) DEFAULT NULL,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  category_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  material_id INT NULL REFERENCES materials(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  username VARCHAR(60) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS store_config (
  id INT PRIMARY KEY,
  whatsapp_number VARCHAR(20)
);

CREATE INDEX IF NOT EXISTS products_category_id_idx ON products (category_id);
CREATE INDEX IF NOT EXISTS products_material_id_idx ON products (material_id);
CREATE INDEX IF NOT EXISTS materials_category_id_idx ON materials (category_id);

-- Categorías base: la tienda arranca con Mates y Yerbas.
-- Las demás categorías se van agregando desde el panel de admin.
INSERT INTO categories (name) VALUES
  ('Mates'), ('Yerbas')
ON CONFLICT (name) DO NOTHING;

-- Materiales base por categoría (pueden renombrarse o borrarse desde el panel).
INSERT INTO materials (name, category_id)
SELECT v.name, c.id
FROM (VALUES
  ('Calabaza'), ('Madera'), ('Acero inoxidable'), ('Alpaca'),
  ('Cuero'), ('Cerámica'), ('Lona')
) AS v(name)
JOIN categories c ON c.name = 'Mates'
ON CONFLICT (category_id, name) DO NOTHING;

INSERT INTO store_config (id, whatsapp_number) VALUES (1, NULL)
ON CONFLICT (id) DO NOTHING;
