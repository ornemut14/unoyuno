import { query } from './_lib/db.js';
import {
  cors,
  id,
  isForeignKeyViolation,
  isUniqueViolation,
  readBody,
  requireAdmin,
  sendError,
  sendJson,
} from './_lib/http.js';

function parseCategoryId(raw) {
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export default async function handler(req, res) {
  if (cors(req, res)) return;

  const materialId = id(req);

  try {
    // ---------- GET: materiales (opcionalmente filtrados por categoria) ----------
    if (req.method === 'GET') {
      const categoryId = parseCategoryId(req.query?.categoryId);
      try {
        const { rows } = categoryId
          ? await query(
              `SELECT m.*, c.name AS category_name
               FROM materials m
               JOIN categories c ON c.id = m.category_id
               WHERE m.category_id = $1
               ORDER BY m.name ASC`,
              [categoryId],
            )
          : await query(
              `SELECT m.*, c.name AS category_name
               FROM materials m
               LEFT JOIN categories c ON c.id = m.category_id
               ORDER BY c.name ASC NULLS LAST, m.name ASC`,
            );
        return sendJson(res, 200, rows);
      } catch (error) {
        // Compatibilidad si la migracion de category_id en materials aun no corrio.
        if (error?.code === '42703' || error?.code === '42P01') {
          const { rows } = await query('SELECT *, NULL AS category_id, NULL AS category_name FROM materials ORDER BY name ASC');
          return sendJson(res, 200, rows);
        }
        throw error;
      }
    }

    // ---------- POST: crear material (admin) ----------
    if (req.method === 'POST') {
      if (!requireAdmin(req, res)) return;

      const body = readBody(req);
      const name = String(body.name || '').trim();
      const categoryId = parseCategoryId(body.categoryId);
      if (!name) {
        return sendError(res, 400, 'El nombre del material es requerido.');
      }
      if (!categoryId) {
        return sendError(res, 400, 'Seleccioná una categoría para el material.');
      }

      try {
        const { rows } = await query(
          `INSERT INTO materials (name, category_id)
           VALUES ($1, $2)
           RETURNING id, name, category_id,
             (SELECT name FROM categories WHERE id = $2) AS category_name`,
          [name, categoryId],
        );
        return sendJson(res, 201, rows[0]);
      } catch (error) {
        if (isUniqueViolation(error)) {
          return sendError(res, 409, 'Ese material ya existe en esta categoría.');
        }
        if (isForeignKeyViolation(error)) {
          return sendError(res, 400, 'La categoría seleccionada no existe.');
        }
        if (error?.code === '42703') {
          // Fallback viejo esquema (sin category_id)
          try {
            const { rows } = await query(
              'INSERT INTO materials (name) VALUES ($1) RETURNING id, name',
              [name],
            );
            return sendJson(res, 201, { ...rows[0], category_id: null, category_name: null });
          } catch (e) {
            if (isUniqueViolation(e)) return sendError(res, 409, 'Ese material ya existe.');
            throw e;
          }
        }
        console.error('materials POST error', error);
        return sendError(res, 500, 'Error del servidor.');
      }
    }

    // ---------- PUT: editar material (admin) ----------
    if (req.method === 'PUT') {
      if (!requireAdmin(req, res)) return;
      if (!materialId) {
        return sendError(res, 400, 'Falta el id del material.');
      }

      const body = readBody(req);
      const name = String(body.name || '').trim();
      const categoryId = parseCategoryId(body.categoryId);
      if (!name) {
        return sendError(res, 400, 'El nombre del material es requerido.');
      }
      if (!categoryId) {
        return sendError(res, 400, 'Seleccioná una categoría para el material.');
      }

      try {
        const { rows } = await query(
          `UPDATE materials
           SET name = $1, category_id = $2
           WHERE id = $3
           RETURNING id, name, category_id,
             (SELECT name FROM categories WHERE id = $2) AS category_name`,
          [name, categoryId, materialId],
        );
        if (!rows[0]) {
          return sendError(res, 404, 'Material no encontrado.');
        }
        return sendJson(res, 200, rows[0]);
      } catch (error) {
        if (isUniqueViolation(error)) {
          return sendError(res, 409, 'Ese material ya existe en esta categoría.');
        }
        if (isForeignKeyViolation(error)) {
          return sendError(res, 400, 'La categoría seleccionada no existe.');
        }
        if (error?.code === '42703') {
          const { rows } = await query(
            'UPDATE materials SET name = $1 WHERE id = $2 RETURNING id, name',
            [name, materialId],
          );
          if (!rows[0]) return sendError(res, 404, 'Material no encontrado.');
          return sendJson(res, 200, { ...rows[0], category_id: null, category_name: null });
        }
        console.error('materials PUT error', error);
        return sendError(res, 500, 'Error del servidor.');
      }
    }

    // ---------- DELETE: eliminar material (admin) ----------
    if (req.method === 'DELETE') {
      if (!requireAdmin(req, res)) return;
      if (!materialId) {
        return sendError(res, 400, 'Falta el id del material.');
      }

      try {
        const { rowCount } = await query('DELETE FROM materials WHERE id = $1', [materialId]);
        if (!rowCount) {
          return sendError(res, 404, 'Material no encontrado.');
        }
        return res.status(204).end();
      } catch (error) {
        if (isForeignKeyViolation(error)) {
          return sendError(
            res,
            409,
            'No se puede eliminar: el material tiene productos asociados.',
          );
        }
        console.error('materials DELETE error', error);
        return sendError(res, 500, 'Error del servidor.');
      }
    }

    return sendError(res, 405, 'Método no permitido.');
  } catch (error) {
    console.error('materials error', error);
    return sendError(res, 500, 'Error del servidor.');
  }
}

