import { useState } from 'react';
import { uploadImageToCloudinary } from '../api/cloudinary';

const MAX_IMAGES = 4;

export default function ProductModal({ categories, materials = [], product, onClose, onSave, onAddMaterial }) {
  const [name, setName] = useState(product?.name || '');
  const [description, setDescription] = useState(product?.description || '');
  const [price, setPrice] = useState(product?.price || '');
  const [stock, setStock] = useState(product?.stock ?? '');
  const [categoryId, setCategoryId] = useState(product?.category_id || categories[0]?.id || '');
  const [materialId, setMaterialId] = useState(product?.material_id || '');
  const [localMaterials, setLocalMaterials] = useState(materials);
  const [newMaterial, setNewMaterial] = useState('');
  const [addingMaterial, setAddingMaterial] = useState(false);
  const initialImages = Array.isArray(product?.images) && product.images.length
    ? product.images.filter(Boolean)
    : (product?.image_url ? [product.image_url] : []);
  const [images, setImages] = useState(initialImages.slice(0, MAX_IMAGES));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectedCategoryId = Number(categoryId);
  const availableMaterials = localMaterials.filter((m) => {
    // Mantener visible el material ya seleccionado (evita ocultarlo en datos viejos/inconsistentes).
    if (String(m.id) === String(materialId)) return true;
    // Compatibilidad: si el material no tiene category_id (schema viejo), mostrarlo.
    if (m.category_id == null) return true;
    return Number(m.category_id) === selectedCategoryId;
  });

  function handleCategoryChange(nextId) {
    setCategoryId(nextId);
    const nextNum = Number(nextId);
    const stillValid = localMaterials.some(
      (m) => String(m.id) === String(materialId) && (m.category_id == null || Number(m.category_id) === nextNum)
    );
    if (!stillValid) setMaterialId('');
  }

  async function handleQuickAddMaterial() {
    const trimmed = newMaterial.trim();
    if (!trimmed) return setError('Escribí el nombre del material.');
    if (!categoryId) return setError('Seleccioná primero una categoría.');
    if (!onAddMaterial) return setError('No se puede agregar el material ahora.');
    setAddingMaterial(true);
    setError('');
    try {
      const created = await onAddMaterial({ name: trimmed, categoryId: Number(categoryId) });
      setLocalMaterials((prev) =>
        [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
      );
      setMaterialId(String(created.id));
      setNewMaterial('');
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingMaterial(false);
    }
  }

  async function handleFileChange(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      setError(`Podés subir hasta ${MAX_IMAGES} fotos por producto.`);
      e.target.value = '';
      return;
    }

    const toUpload = files.slice(0, remaining);
    if (files.length > remaining) {
      setError(`Solo se subirán ${remaining} foto(s) más (máximo ${MAX_IMAGES}).`);
    } else {
      setError('');
    }

    setUploading(true);
    try {
      const uploaded = [];
      for (const file of toUpload) {
        const url = await uploadImageToCloudinary(file);
        uploaded.push(url);
      }
      setImages((prev) => [...prev, ...uploaded].filter(Boolean).slice(0, MAX_IMAGES));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeImage(index) {
    setImages((prev) => prev.filter((_, i) => i !== index));
  }

  function moveImage(index, dir) {
    setImages((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  async function handleSave() {
    const trimmedName = name.trim();
    const priceNum = Number(price);
    const stockNum = Number(stock);

    if (!trimmedName) return setError('El nombre del producto es obligatorio.');
    if (price === '' || price === null || priceNum === '' || Number.isNaN(priceNum)) {
      return setError('El precio es obligatorio y debe ser un número válido.');
    }
    if (priceNum < 0) return setError('El precio no puede ser negativo.');
    if (stock === '' || stock === null || Number.isNaN(stockNum)) {
      return setError('El stock es obligatorio y debe ser un número válido.');
    }
    if (stockNum < 0) return setError('El stock no puede ser negativo.');
    if (!Number.isInteger(stockNum)) return setError('El stock debe ser un número entero.');
    if (!categoryId) return setError('Seleccioná una categoría.');
    if (!Number.isInteger(Number(categoryId))) return setError('La categoría seleccionada no es válida.');
    if (materialId && !Number.isInteger(Number(materialId))) return setError('El material seleccionado no es válido.');

    setSaving(true);
    setError('');
    try {
      await onSave({
        name: trimmedName,
        description: description.trim(),
        price: priceNum,
        stock: stockNum,
        categoryId: Number(categoryId),
        materialId: materialId ? Number(materialId) : null,
        icon: '🧉',
        images,
        imageUrl: images[0] || null,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ width: 420 }}>
        <h2>{product ? 'Editar producto' : 'Nuevo producto'}</h2>
        <label>Nombre del producto</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ej: Mate de calabaza con virola de alpaca" />
        <label>Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ej: Mate de calabaza forrado en cuero, virola de alpaca y base reforzada."
          rows={3}
          style={{ resize: 'vertical', minHeight: 72 }}
        />
        <div className="form-grid">
          <div>
            <label>Precio</label>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
          </div>
          <div>
            <label>Stock</label>
            <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
          </div>
        </div>
        <label>Categoría</label>
        <select value={categoryId} onChange={(e) => handleCategoryChange(e.target.value)}>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <label>Material (opcional)</label>
        <select value={materialId} onChange={(e) => setMaterialId(e.target.value)}>
          <option value="">Sin especificar</option>
          {availableMaterials.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        {onAddMaterial && (
          <div className="inline-add">
            <input
              value={newMaterial}
              onChange={(e) => setNewMaterial(e.target.value)}
              placeholder="Nuevo material para esta categoría"
              aria-label="Nuevo material"
            />
            <button
              type="button"
              className="btn small"
              disabled={addingMaterial}
              onClick={handleQuickAddMaterial}
            >
              {addingMaterial ? '...' : '+ Agregar'}
            </button>
          </div>
        )}

        <label>Fotos del producto (máx. {MAX_IMAGES})</label>
        <input type="file" accept="image/*" multiple onChange={handleFileChange} />
        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 6 }}>
          Podés subir hasta {MAX_IMAGES} fotos. La primera será la portada.
        </div>
        {uploading && <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 6 }}>Subiendo imagen...</div>}
        {images.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10, marginTop: 10 }}>
            {images.map((url, index) => (
              <div key={`${url}-${index}`} style={{ border: '1px solid var(--line)', borderRadius: 6, padding: 6, background: '#fff' }}>
                <img
                  src={url}
                  alt={`Foto ${index + 1}`}
                  style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 4, display: 'block' }}
                />
                <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="btn small" onClick={() => moveImage(index, -1)} disabled={index === 0 || uploading || saving}>←</button>
                  <button type="button" className="btn small" onClick={() => moveImage(index, 1)} disabled={index === images.length - 1 || uploading || saving}>→</button>
                  <button type="button" className="btn small danger" onClick={() => removeImage(index)} disabled={uploading || saving}>Quitar</button>
                </div>
                {index === 0 && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>Portada</div>}
              </div>
            ))}
          </div>
        )}

        {error && <div className="error-text">{error}</div>}
        <div className="modal-actions">
          <button className="btn" disabled={saving} onClick={onClose}>Cancelar</button>
          <button className="btn gold" disabled={uploading || saving} onClick={handleSave}>
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </div>
    </div>
  );
}
