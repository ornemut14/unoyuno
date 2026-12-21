// Mantiene la misma interfaz (categories, active, onSelect, isAdmin, onAddCategory).
// Capa visual: fila minimalista de botones discretos, integrada al catálogo.
// Las categorías siguen siendo dinámicas: se listan las que llegan por props.
export default function CategoryTabs({ categories, active, onSelect, isAdmin, onAddCategory }) {
  return (
    <section className="shop-cats" id="coleccion" aria-label="Categorías">
      <div className="shop-cats-inner">
        <div className="cat-tabs">
          <button
            type="button"
            className={`cat-pill${active === 'Todas' ? ' active' : ''}`}
            aria-pressed={active === 'Todas'}
            onClick={() => onSelect('Todas')}
          >
            Todas
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`cat-pill${active === c.name ? ' active' : ''}`}
              aria-pressed={active === c.name}
              onClick={() => onSelect(c.name)}
            >
              {c.name}
            </button>
          ))}
          {isAdmin && (
            <button type="button" className="cat-pill cat-add" onClick={onAddCategory}>
              + Nueva
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
