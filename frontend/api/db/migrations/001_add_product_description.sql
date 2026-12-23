-- Agrega descripción editable a los productos.
-- Seguro de ejecutar múltiples veces.
ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT;
