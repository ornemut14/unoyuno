import { useState } from 'react';

export default function CategoryModal({
  category,
  onClose,
  onSave,
  createTitle = 'Nueva categoría',
  editTitle = 'Editar categoría',
  placeholder = 'Ej: Mates',
  categories = null, // si se pasa, muestra selector de categoría (para materiales)
  categoryLabel = 'Categoría',
  defaultCategoryId = '',
}) {
  const [name, setName] = useState(category?.name || '');
  const [categoryId, setCategoryId] = useState(
    category?.category_id
      ? String(category.category_id)
      : (defaultCategoryId ? String(defaultCategoryId) : (categories?.[0]?.id ? String(categories[0].id) : ''))
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const isEdit = !!category?.id;
  const needsCategory = Array.isArray(categories);

  async function handleSave() {
    if (!name.trim()) return setError('Escribí un nombre.');
    if (needsCategory && !categoryId) return setError('Seleccioná una categoría.');
    setSaving(true);
    setError('');
    try {
      const payload = needsCategory ? { name: name.trim(), categoryId: Number(categoryId) } : name.trim();
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2>{isEdit ? editTitle : createTitle}</h2>
        {needsCategory && (
          <>
            <label>{categoryLabel}</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Seleccionar...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </>
        )}
        <label>Nombre</label>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} />
        {error && <div className="error-text">{error}</div>}
        <div className="modal-actions">
          <button className="btn" disabled={saving} onClick={onClose}>Cancelar</button>
          <button className="btn gold" disabled={saving} onClick={handleSave}>
            {saving ? 'Guardando...' : isEdit ? 'Guardar' : 'Agregar'}
          </button>
        </div>
      </div>
    </div>
  );
}
