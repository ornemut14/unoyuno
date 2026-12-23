-- Soporta múltiples imágenes por producto (carrusel). Máximo manejado por app: 4.
-- Seguro de ejecutar múltiples veces.
ALTER TABLE products ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Backfill: si había image_url pero images vacío, lo migra.
UPDATE products
SET images = jsonb_build_array(image_url)
WHERE image_url IS NOT NULL
  AND BTRIM(image_url) <> ''
  AND (images IS NULL OR images = '[]'::jsonb);
