-- Datos de ejemplo de unoyuno — Mates & accesorios.
-- Ejecutar UNA sola vez después de schema.sql, en el editor SQL de Neon o Supabase.
-- Es seguro repetirlo: usa ON CONFLICT DO NOTHING.
--
-- Usuario administrador inicial:  admin
-- Contraseña inicial:             unoyuno2026  (cambiala generando un hash nuevo, ver README)

INSERT INTO "admins" ("id", "username", "password_hash") VALUES
  (1, 'admin', '$2a$10$u0eJFtYVvMbngMBlq0vmc.fWUPMbFZGa2oKYlQdLwbtdWLFqVxg8i') ON CONFLICT DO NOTHING;

-- La tienda arranca con Mates y Yerbas; las demás categorías se crean desde el admin.
INSERT INTO "categories" ("id", "name") VALUES
  (1, 'Mates'),
  (2, 'Yerbas') ON CONFLICT DO NOTHING;

INSERT INTO "materials" ("id", "name", "category_id") VALUES
  (1, 'Calabaza', 1),
  (2, 'Madera', 1),
  (3, 'Acero inoxidable', 1),
  (4, 'Alpaca', 1),
  (5, 'Cuero', 1),
  (6, 'Cerámica', 1),
  (7, 'Lona', 1) ON CONFLICT DO NOTHING;

INSERT INTO "products" ("id", "name", "price", "stock", "icon", "image_url", "category_id", "material_id", "created_at") VALUES
  (1,  'Mate de calabaza con virola de alpaca',                              '28900.00',  6, '🧉', '/productos/mate-calabaza-alpaca.svg',       1, 1, '2026-11-02 10:00:00-03'),
  (2,  'Mate de algarrobo tallado a mano',                                   '24500.00',  4, '🧉', '/productos/mate-algarrobo-tallado.svg',     1, 2, '2026-11-03 10:00:00-03'),
  (4,  'Mate de acero inoxidable doble pared',                               '19900.00', 10, '🧉', '/productos/mate-acero-doble-pared.svg',     1, 3, '2026-11-05 10:00:00-03'),
  (5,  'Mate camionero de madera con base de cuero',                         '21500.00',  5, '🧉', '/productos/mate-camionero-cuero.svg',       1, 2, '2026-11-06 10:00:00-03'),
  (6,  'Mate de cerámica esmaltada verde oliva',                             '16900.00',  7, '🧉', '/productos/mate-ceramica-oliva.svg',        1, 6, '2026-11-07 10:00:00-03'),
  (7,  'Yerba mate con palo — suave · 1 kg',                                 '4200.00',  20, '🌿', '/productos/yerba-con-palo.svg',             2, NULL, '2026-11-13 10:00:00-03'),
  (8,  'Yerba mate despalillada — intensa · 1 kg',                           '5600.00',  18, '🌿', '/productos/yerba-despalillada.svg',         2, NULL, '2026-11-14 10:00:00-03')
ON CONFLICT DO NOTHING;

INSERT INTO "store_config" ("id", "whatsapp_number") VALUES
  (1, NULL) ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('categories', 'id'), (SELECT MAX(id) FROM categories));
SELECT setval(pg_get_serial_sequence('materials', 'id'), (SELECT MAX(id) FROM materials));
SELECT setval(pg_get_serial_sequence('products', 'id'), (SELECT MAX(id) FROM products));
SELECT setval(pg_get_serial_sequence('admins', 'id'), (SELECT MAX(id) FROM admins));
