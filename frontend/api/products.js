import { query } from './_lib/db.js';
import { cors, id, readBody, requireAdmin, sendError, sendJson } from './_lib/http.js';

const SELECT = `
  SELECT p.id, p.name, p.description, p.images, p.price, p.stock, p.icon, p.image_url, p.created_at,
         c.id AS category_id, c.name AS category_name,
         m.id AS material_id, m.name AS material_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN materials m ON m.id = p.material_id
`;

// Resguardos por si faltan migraciones (description/images/materials).
const SELECT_NO_IMAGES = `
  SELECT p.id, p.name, p.description, NULL AS images, p.price, p.stock, p.icon, p.image_url, p.created_at,
         c.id AS category_id, c.name AS category_name,
         m.id AS material_id, m.name AS material_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN materials m ON m.id = p.material_id
`;

const SELECT_NO_DESCRIPTION = `
  SELECT p.id, p.name, NULL AS description, NULL AS images, p.price, p.stock, p.icon, p.image_url, p.created_at,
         c.id AS category_id, c.name AS category_name,
         m.id AS material_id, m.name AS material_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN materials m ON m.id = p.material_id
`;

const SELECT_LEGACY = `
  SELECT p.id, p.name, NULL AS description, NULL AS images, p.price, p.stock, p.icon, p.image_url, p.created_at,
         c.id AS category_id, c.name AS category_name,
         NULL AS material_id, NULL AS material_name
  FROM products p
  JOIN categories c ON c.id = p.category_id
`;

function normalizeProduct(row) {
  if (!row) return row;
  let images = row.images;
  if (typeof images === 'string') {
    try { images = JSON.parse(images); } catch { images = null; }
  }
  if (!Array.isArray(images)) images = [];
  images = images.filter((u) => typeof u === 'string' && u.trim()).slice(0, 4);
  if (images.length === 0 && row.image_url) images = [row.image_url];
  return {
    ...row,
    images,
    image_url: images[0] || row.image_url || null,
  };
}

async function selectProducts(suffix, params) {
  const attempts = [SELECT, SELECT_NO_IMAGES, SELECT_NO_DESCRIPTION, SELECT_LEGACY];
  let lastError;
  for (const sql of attempts) {
    try {
      const result = await query(`${sql} ${suffix}`, params);
      return { ...result, rows: result.rows.map(normalizeProduct) };
    } catch (error) {
      // 42703 = columna inexistente, 42P01 = tabla inexistente (migración pendiente)
      if (error?.code === '42703' || error?.code === '42P01') {
        lastError = error;
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export default async function handler(req, res) {
  if (cors(req, res)) return;

  const productId = id(req);

  try {
    // ---------- GET: catalogo publico, producto por id, o listado completo para admin ----------
    if (req.method === 'GET') {
      if (req.query?.all) {
        if (!requireAdmin(req, res)) return;
        const { rows } = await selectProducts('ORDER BY p.created_at DESC, p.id DESC');
        return sendJson(res, 200, rows);
      }
      if (productId) {
        const product = await findOne(productId);
        if (!product) {
          return sendError(res, 404, 'Producto no encontrado.');
        }
        return sendJson(res, 200, product);
      }
      const { rows } = await selectProducts('WHERE p.stock > 0 ORDER BY p.created_at DESC, p.id DESC');
      return sendJson(res, 200, rows);
    }

    // ---------- POST: crear producto (admin) ----------
    if (req.method === 'POST') {
      if (!requireAdmin(req, res)) return;

      const data = readBody(req);
      const name = String(data.name || '').trim();
      const description = String(data.description || '').trim() || null;
      const price = data.price;
      const stock = data.stock;
      const categoryId = data.categoryId;
      const materialId = data.materialId ?? null;
      const icon = data.icon || '🧉';
      const images = normalizeImages(data.images, data.imageUrl);
      const imageUrl = images[0] || null;

      if (!name || price === undefined || stock === undefined || !categoryId) {
        return sendError(res, 400, 'Faltan campos requeridos.');
      }

      const { rows } = await insertProduct(name, description, images, price, stock, categoryId, materialId, icon, imageUrl);

      return sendJson(res, 201, await findOne(rows[0].id));
    }

    // ---------- PUT: editar producto (admin) ----------
    if (req.method === 'PUT') {
      if (!requireAdmin(req, res)) return;
      if (!productId) {
        return sendError(res, 400, 'Falta el id del producto.');
      }

      const data = readBody(req);
      const images = normalizeImages(data.images, data.imageUrl);
      await updateProduct(
        productId,
        data.name || '',
        String(data.description || '').trim() || null,
        images,
        data.price ?? 0,
        data.stock ?? 0,
        data.categoryId ?? null,
        data.materialId ?? null,
        data.icon || '🧉',
        images[0] || null,
      );

      const product = await findOne(productId);
      if (!product) {
        return sendError(res, 404, 'Producto no encontrado.');
      }
      return sendJson(res, 200, product);
    }

    // ---------- DELETE: eliminar producto (admin) ----------
    if (req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      if (!productId) {
        return sendError(res, 400, 'Falta el id del producto.');
      }
      await query('DELETE FROM products WHERE id = $1', [productId]);
      return res.status(204).end();
    }

    // ---------- PATCH: descontar stock tras confirmar una venta (admin) ----------
    if (req.method === 'PATCH' && req.query?.action === 'stock') {
      if (!requireAdmin(req, res)) return;
      if (!productId) {
        return sendError(res, 400, 'Falta el id del producto.');
      }

      const quantity = Number.parseInt(readBody(req).quantity, 10);
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return sendError(res, 400, 'La cantidad debe ser mayor a 0.');
      }

      await query(
        'UPDATE products SET stock = GREATEST(stock - $1, 0) WHERE id = $2',
        [quantity, productId],
      );

      const product = await findOne(productId);
      if (!product) {
        return sendError(res, 404, 'Producto no encontrado.');
      }
      return sendJson(res, 200, product);
    }

    return sendError(res, 405, 'Método no permitido.');
  } catch (error) {
    console.error('products error', error);
    return sendError(res, 500, 'Error del servidor.');
  }
}

async function findOne(productId) {
  const { rows } = await selectProducts('WHERE p.id = $1', [productId]);
  return rows[0] || null;
}

function normalizeImages(images, imageUrl) {
  let list = images;
  if (typeof list === 'string') {
    try { list = JSON.parse(list); } catch { list = null; }
  }
  if (!Array.isArray(list)) list = [];
  list = list.filter((u) => typeof u === 'string' && u.trim()).map((u) => u.trim());
  if (list.length === 0 && typeof imageUrl === 'string' && imageUrl.trim()) {
    list = [imageUrl.trim()];
  }
  // dedupe preservando orden
  list = [...new Set(list)].slice(0, 4);
  return list;
}

// Si la migración aún no se ejecutó, guarda sin material/description en vez de fallar.
function isMissingColumn(error) {
  return error?.code === '42P01' || error?.code === '42703';
}

async function insertProduct(name, description, images, price, stock, categoryId, materialId, icon, imageUrl) {
  const imagesJson = JSON.stringify(images || []);
  const attempts = [
    {
      sql: `INSERT INTO products (name, description, images, price, stock, category_id, material_id, icon, image_url)
            VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7, $8, $9) RETURNING id`,
      params: [name, description, imagesJson, price, stock, categoryId, materialId, icon, imageUrl],
    },
    {
      // falta images
      sql: `INSERT INTO products (name, description, price, stock, category_id, material_id, icon, image_url)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      params: [name, description, price, stock, categoryId, materialId, icon, imageUrl],
    },
    {
      // falta description
      sql: `INSERT INTO products (name, images, price, stock, category_id, material_id, icon, image_url)
            VALUES ($1, $2::jsonb, $3, $4, $5, $6, $7, $8) RETURNING id`,
      params: [name, imagesJson, price, stock, categoryId, materialId, icon, imageUrl],
    },
    {
      // falta material_id
      sql: `INSERT INTO products (name, description, images, price, stock, category_id, icon, image_url)
            VALUES ($1, $2, $3::jsonb, $4, $5, $6, $7, $8) RETURNING id`,
      params: [name, description, imagesJson, price, stock, categoryId, icon, imageUrl],
    },
    {
      // faltan description + material_id
      sql: `INSERT INTO products (name, images, price, stock, category_id, icon, image_url)
            VALUES ($1, $2::jsonb, $3, $4, $5, $6, $7) RETURNING id`,
      params: [name, imagesJson, price, stock, categoryId, icon, imageUrl],
    },
    {
      // faltan images + description + material_id (legacy total)
      sql: `INSERT INTO products (name, price, stock, category_id, icon, image_url)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      params: [name, price, stock, categoryId, icon, imageUrl],
    },
  ];

  let lastError;
  for (const attempt of attempts) {
    try {
      return await query(attempt.sql, attempt.params);
    } catch (error) {
      if (!isMissingColumn(error)) throw error;
      lastError = error;
    }
  }
  throw lastError;
}

async function updateProduct(productId, name, description, images, price, stock, categoryId, materialId, icon, imageUrl) {
  const imagesJson = JSON.stringify(images || []);
  const attempts = [
    {
      sql: `UPDATE products
            SET name = $1, description = $2, images = $3::jsonb, price = $4, stock = $5, category_id = $6, material_id = $7, icon = $8, image_url = $9
            WHERE id = $10`,
      params: [name, description, imagesJson, price, stock, categoryId, materialId, icon, imageUrl, productId],
    },
    {
      // falta images
      sql: `UPDATE products
            SET name = $1, description = $2, price = $3, stock = $4, category_id = $5, material_id = $6, icon = $7, image_url = $8
            WHERE id = $9`,
      params: [name, description, price, stock, categoryId, materialId, icon, imageUrl, productId],
    },
    {
      // falta description
      sql: `UPDATE products
            SET name = $1, images = $2::jsonb, price = $3, stock = $4, category_id = $5, material_id = $6, icon = $7, image_url = $8
            WHERE id = $9`,
      params: [name, imagesJson, price, stock, categoryId, materialId, icon, imageUrl, productId],
    },
    {
      // falta material_id
      sql: `UPDATE products
            SET name = $1, description = $2, images = $3::jsonb, price = $4, stock = $5, category_id = $6, icon = $7, image_url = $8
            WHERE id = $9`,
      params: [name, description, imagesJson, price, stock, categoryId, icon, imageUrl, productId],
    },
    {
      // faltan images + description + material_id (legacy total)
      sql: `UPDATE products
            SET name = $1, price = $2, stock = $3, category_id = $4, icon = $5, image_url = $6
            WHERE id = $7`,
      params: [name, price, stock, categoryId, icon, imageUrl, productId],
    },
  ];

  let lastError;
  for (const attempt of attempts) {
    try {
      return await query(attempt.sql, attempt.params);
    } catch (error) {
      if (!isMissingColumn(error)) throw error;
      lastError = error;
    }
  }
  throw lastError;
}