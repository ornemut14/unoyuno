import { useEffect, useRef, useState } from 'react';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import CategoryTabs from '../components/CategoryTabs';
import ProductCard from '../components/ProductCard';
import CartPanel from '../components/CartPanel';
import CategoryModal from '../components/CategoryModal';
import ProductDetail from '../components/ProductDetail';
import Hero from '../components/Hero';
import GuiaCurado from '../components/GuiaCurado';
import { useAuth } from '../context/AuthContext';
import CartIcon from '../icons/cart.svg?react';
import LeafSprig from '../components/BotanicalSprig';
import { MateIcon } from '../components/CategoryIcon';

function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function productPath(product) {
  const slug = slugify(product?.name) || 'producto';
  return `/producto/${slug}-${product.id}`;
}

function productIdFromPath(pathname) {
  const match = /^\/producto\/.+-(\d+)\/?$/.exec(pathname || '');
  return match ? Number(match[1]) : null;
}

// Ornamento decorativo del encabezado del catálogo: líneas finas y una ramita.
function CatalogOrnament() {
  return (
    <div className="catalog-ornament" aria-hidden="true">
      <span className="catalog-ornament-line" />
      <svg viewBox="0 0 52 22" fill="none">
        <path d="M4 16.5c8 1.2 15.5-.4 22.5-6.6 2.7-2.4 5.5-5.3 9.5-6.7" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <path d="M17 14.3c-2.1-2.4-2-4.9.3-7 2.1 2.3 2 4.8-.3 7z" fill="currentColor" fillOpacity=".24" stroke="currentColor" strokeWidth=".7" strokeLinejoin="round" />
        <path d="M25.5 10.1c.2-3.1 2-5 5-5.6-.2 3.1-1.9 5-5 5.6z" fill="currentColor" fillOpacity=".2" stroke="currentColor" strokeWidth=".7" strokeLinejoin="round" />
        <path d="M22.3 9.3c-2.8.6-5.1-.3-6.7-3 3-.5 5.3.5 6.7 3z" fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth=".7" strokeLinejoin="round" />
        <path d="M35.4 4.1c2-1.7 4.2-1.9 6.6-.6-2 1.8-4.2 2-6.6.6z" fill="currentColor" fillOpacity=".22" stroke="currentColor" strokeWidth=".7" strokeLinejoin="round" />
      </svg>
      <span className="catalog-ornament-line catalog-ornament-line--right" />
    </div>
  );
}

export default function StorePage({ onContact, homeSignal }) {
  const { isAdmin } = useAuth();
  const { add, count } = useCart();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [active, setActive] = useState('Todas');
  const [activeMaterial, setActiveMaterial] = useState('Todos');
  const [productSearch, setProductSearch] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState(null);
  const [showCart, setShowCart] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productNotFound, setProductNotFound] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const savedScrollY = useRef(0);
  const skipPopStateRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const PAGE_SIZE = 8;
  const NOVEDADES_COUNT = 4;
  const [shownCount, setShownCount] = useState(PAGE_SIZE);

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const [cats, prods, cfg] = await Promise.all([
        api.getCategories(),
        api.getProducts(),
        api.getConfig(),
      ]);
      setCategories(cats);
      setProducts(prods);
      setWhatsappNumber(cfg.whatsapp_number);
      // Materiales en llamada separada y tolerante: si el backend aún no
      // tiene el endpoint, la tienda sigue funcionando sin filtro.
      try {
        setMaterials(await api.getMaterials());
      } catch {
        setMaterials([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadAll(); }, []);

  function openProductFromPath(pathname, options = {}) {
    const id = productIdFromPath(pathname);
    if (!id) {
      setSelectedProduct(null);
      setProductNotFound(false);
      return;
    }
    setShowCatalog(false);
    setSelectedProduct({ id });
    setProductNotFound(false);
    if (options.scrollTop) window.scrollTo({ top: 0, behavior: 'auto' });

    api.getProduct(id)
      .then((product) => {
        setSelectedProduct(product);
        const canonical = productPath(product);
        if (pathname !== canonical) {
          window.history.replaceState({ productId: product.id }, '', canonical);
        }
      })
      .catch((err) => {
        setSelectedProduct({ id });
        setProductNotFound(err?.message || 'Producto no encontrado.');
      });
  }

  useEffect(() => {
    if (productIdFromPath(window.location.pathname)) {
      openProductFromPath(window.location.pathname, { scrollTop: true });
    }

    function onPopState() {
      if (skipPopStateRef.current) {
        skipPopStateRef.current = false;
        return;
      }
      if (productIdFromPath(window.location.pathname)) {
        openProductFromPath(window.location.pathname, { scrollTop: true });
      } else {
        setSelectedProduct(null);
        setProductNotFound(false);
      }
    }

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // El header/footer (App) pide volver al inicio: cerrar catálogo y detalle
  // para que los anchors (inicio, coleccion, productos) existan de nuevo.
  useEffect(() => {
    if (!homeSignal) return;
    if (productIdFromPath(window.location.pathname)) {
      skipPopStateRef.current = true;
      window.history.pushState({}, '', '/');
    }
    setSelectedProduct(null);
    setProductNotFound(false);
    setShowCatalog(false);
    setOnlyNew(false);
  }, [homeSignal]);

  // Al cambiar filtros, búsqueda o modo novedades, volver a mostrar solo la primera tanda
  useEffect(() => { setShownCount(PAGE_SIZE); }, [active, activeMaterial, productSearch, onlyNew]);

  // Productos cargados últimamente: los más recientes según created_at
  // (la API ya los devuelve ordenados así; se reordena por las dudas).
  const newest = [...products].sort((a, b) => {
    const da = a.created_at ? Date.parse(a.created_at) : 0;
    const db = b.created_at ? Date.parse(b.created_at) : 0;
    if (db !== da) return db - da;
    return Number(b.id) - Number(a.id);
  }).slice(0, NOVEDADES_COUNT);

  const visible = (onlyNew ? newest : products).filter((p) => {
    const byCat = active === 'Todas' || p.category_name === active;
    const byMat = activeMaterial === 'Todos' || p.material_name === activeMaterial;
    const q = productSearch.trim().toLowerCase();
    const byText = !q || p.name.toLowerCase().includes(q);
    return byCat && byMat && byText;
  });

  // Filtro por material: solo se muestra cuando hay una categoría elegida
  // donde el material es un criterio útil (Mates, Bombillas, Termos).
  // En "Todas", Novedades, Yerbas, Accesorios y Combos no aparece.
  const MATERIAL_FILTER_CATEGORIES = ['Mates', 'Bombillas', 'Termos'];
  const showMaterialFilter = !onlyNew && MATERIAL_FILTER_CATEGORIES.includes(active);
  const poolForMaterials = showMaterialFilter
    ? products.filter((p) => p.category_name === active)
    : [];
  const materialNamesInPool = new Set(poolForMaterials.map((p) => p.material_name).filter(Boolean));
  const availableMaterials = materials.filter((m) => materialNamesInPool.has(m.name));

  // Si la categoría elegida no tiene filtro por material (o el material
  // elegido ya no existe en ella), se limpia para no filtrar en las sombras.
  useEffect(() => {
    if (activeMaterial !== 'Todos' && !availableMaterials.some((m) => m.name === activeMaterial)) {
      setActiveMaterial('Todos');
    }
  }, [active, onlyNew, products, materials, activeMaterial]);

  const shown = visible.slice(0, shownCount);
  const remaining = visible.length - shown.length;

  function clearFilters() {
    setOnlyNew(false);
    setActive('Todas');
    setActiveMaterial('Todos');
    setProductSearch('');
  }

  // Al tocar cualquier filtro se sale del modo novedades.
  function selectCategory(name) {
    setOnlyNew(false);
    setActive(name);
  }

  function selectMaterial(name) {
    setOnlyNew(false);
    setActiveMaterial(name);
  }

  function renderFilters() {
    // Con la tienda vacía no hay nada que buscar ni filtrar (el admin sí ve
    // las categorías, para poder crear una nueva).
    if (!loading && !error && products.length === 0 && !isAdmin) return null;
    const hasActiveFilters = active !== 'Todas' || activeMaterial !== 'Todos' || productSearch;
    return (
      <>
        <div className="store-filter">
          <input
            className="store-search"
            type="text"
            value={productSearch}
            onChange={(e) => { setOnlyNew(false); setProductSearch(e.target.value); }}
            placeholder="Buscar mate, bombilla, termo..."
            aria-label="Buscar producto"
          />
        </div>
        <div className="filter-bar">
          {/* En la tienda la categoría se elige en las pestañas de arriba;
              en el catálogo completo se mantiene esta fila. */}
          {showCatalog && (
            <div className="mat-row">
              <span className="mat-label">Categoría</span>
              <div className="mat-pills">
                <button
                  className={`cat-pill${active === 'Todas' ? ' active' : ''}`}
                  onClick={() => selectCategory('Todas')}
                >
                  Todas
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    className={`cat-pill${active === c.name ? ' active' : ''}`}
                    onClick={() => selectCategory(c.name)}
                  >
                    {c.name}
                  </button>
                ))}
                {isAdmin && (
                  <button className="cat-pill cat-add" onClick={() => setShowCategoryModal(true)}>
                    + Nueva
                  </button>
                )}
              </div>
            </div>
          )}
          {availableMaterials.length > 0 && (
            <div className="mat-row">
              <span className="mat-label">Material</span>
              <div className="mat-pills">
                <button
                  className={`cat-pill${activeMaterial === 'Todos' ? ' active' : ''}`}
                  onClick={() => selectMaterial('Todos')}
                >
                  Todos
                </button>
                {availableMaterials.map((m) => (
                  <button
                    key={m.id}
                    className={`cat-pill${activeMaterial === m.name ? ' active' : ''}`}
                    onClick={() => selectMaterial(m.name)}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          {hasActiveFilters && (
            <button className="filter-clear" onClick={clearFilters} title="Borrar filtros">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <line x1="9" y1="9" x2="15" y2="15" />
                <line x1="15" y1="9" x2="9" y2="15" />
              </svg>
              Limpiar filtros
            </button>
          )}
        </div>
      </>
    );
  }

  function renderResults() {
    if (loading) return (
      <div className="empty">
        <div className="empty-icon" aria-hidden="true"><MateIcon /></div>
        <p className="empty-text">Cargando productos…</p>
      </div>
    );
    if (error) {
      return (
        <div className="empty">
          <span className="empty-eyebrow">unoyuno</span>
          <div className="empty-icon" aria-hidden="true">—</div>
          <h3 className="empty-title">Algo no salió bien</h3>
          <div className="empty-divider" />
          <p className="empty-text">{error}</p>
          <button className="btn solid" onClick={loadAll}>
            Reintentar
          </button>
        </div>
      );
    }
    // Tienda vacía: todavía no se cargó ningún producto.
    if (products.length === 0) {
      return (
        <div className="empty">
          <span className="empty-eyebrow">Catálogo</span>
          <div className="empty-icon" aria-hidden="true"><MateIcon /></div>
          <h3 className="empty-title">Sin productos para mostrar</h3>
          <div className="empty-divider" />
          <p className="empty-text">
            {isAdmin
              ? 'Todavía no cargaste productos. Agregalos desde el panel de administración y van a aparecer acá.'
              : 'Estamos preparando el catálogo. Volvé pronto para ver mates, bombillas, termos y yerbas.'}
          </p>
        </div>
      );
    }
    if (visible.length === 0) {
      // Categoría sin productos (sin búsqueda ni material elegidos).
      if (!onlyNew && active !== 'Todas' && activeMaterial === 'Todos' && !productSearch.trim()) {
        return (
          <div className="empty">
            <span className="empty-eyebrow">{active}</span>
            <div className="empty-icon" aria-hidden="true"><MateIcon /></div>
            <h3 className="empty-title">Todavía no hay productos en {active}</h3>
            <div className="empty-divider" />
            <p className="empty-text">Pronto vamos a sumar productos en esta categoría. Mientras tanto, mirá el resto del catálogo.</p>
            <button className="btn" onClick={clearFilters}>
              Ver todo el catálogo
            </button>
          </div>
        );
      }
      if (onlyNew) {
        return (
          <div className="empty">
            <span className="empty-eyebrow">Novedades</span>
            <div className="empty-icon" aria-hidden="true"><MateIcon /></div>
            <h3 className="empty-title">Todavía no hay novedades</h3>
            <div className="empty-divider" />
            <p className="empty-text">Cuando sumemos productos nuevos los vas a encontrar acá.</p>
            <button className="btn" onClick={clearFilters}>
              Ver todo el catálogo
            </button>
          </div>
        );
      }
      return (
        <div className="empty">
          <span className="empty-eyebrow">Sin resultados</span>
          <div className="empty-icon" aria-hidden="true"><MateIcon /></div>
          <h3 className="empty-title">No hay productos con esos filtros</h3>
          <div className="empty-divider" />
          <p className="empty-text">Probá con otra búsqueda o limpiá los filtros para ver todo el catálogo.</p>
          <button className="btn" onClick={clearFilters}>
            Limpiar filtros
          </button>
        </div>
      );
    }
    return (
      <>
        <div className="grid">
          {shown.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onAdd={handleAdd}
              onSelect={openDetail}
            />
          ))}
        </div>
        {remaining > 0 && (
          <div className="explore-more">
            <button
              className="btn"
              onClick={() => setShownCount((n) => n + PAGE_SIZE)}
            >
              Ver más ({remaining} {remaining === 1 ? 'producto' : 'productos'})
            </button>
          </div>
        )}
      </>
    );
  }

  function handleAdd(product) {
    add(product.id, Number(product.stock));
  }

  function goToCatalog() {
    setOnlyNew(false);
    setActive('Todas');
    requestAnimationFrame(() => {
      document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // "Novedades": muestra solo los productos cargados últimamente.
  function goToNovedades() {
    clearFilters();
    setOnlyNew(true);
    requestAnimationFrame(() => {
      document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' });
    });
  }

  function openDetail(product) {
    savedScrollY.current = window.scrollY;
    setSelectedProduct(product);
    setProductNotFound(false);
    const path = productPath(product);
    if (window.location.pathname !== path) {
      window.history.pushState({ productId: product.id }, '', path);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function closeDetail() {
    setSelectedProduct(null);
    setProductNotFound(false);
    if (productIdFromPath(window.location.pathname)) {
      if (window.history.length > 1) {
        skipPopStateRef.current = true;
        window.history.back();
      } else {
        window.history.replaceState({}, '', '/');
      }
    }
    requestAnimationFrame(() => {
      window.scrollTo(0, savedScrollY.current);
    });
  }

  // Catálogo completo: vista propia con todo, reutilizando los filtros.
  function openCatalog() {
    savedScrollY.current = window.scrollY;
    clearFilters();
    setShowCatalog(true);
    window.scrollTo(0, 0);
  }

  function closeCatalog() {
    setShowCatalog(false);
    requestAnimationFrame(() => {
      window.scrollTo(0, savedScrollY.current);
    });
  }

  const detailProduct = selectedProduct
    ? products.find((p) => String(p.id) === String(selectedProduct.id)) || (selectedProduct.name ? selectedProduct : null)
    : null;
  const detailLoading = Boolean(selectedProduct && !detailProduct && !productNotFound);

  useEffect(() => {
    if (!selectedProduct) return;
    // En móvil el navegador puede restaurar scroll previo/footer; forzar inicio del detalle.
    const scrollToDetailTop = () => {
      const el = document.getElementById('product-detail-top');
      if (el) {
        const headerH = document.querySelector('.site-header')?.getBoundingClientRect().height || 0;
        const top = Math.max(window.scrollY + el.getBoundingClientRect().top - headerH - 8, 0);
        window.scrollTo({ top, behavior: 'auto' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };

    scrollToDetailTop();
    const raf = requestAnimationFrame(scrollToDetailTop);
    const t1 = setTimeout(scrollToDetailTop, 60);
    const t2 = setTimeout(scrollToDetailTop, 220);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [selectedProduct?.id, detailLoading, productNotFound, detailProduct?.image_url]);

  return (
    <>
      {selectedProduct ? (
        <ProductDetail
          product={detailProduct}
          loading={detailLoading}
          notFound={productNotFound}
          onBack={closeDetail}
        />
      ) : showCatalog ? (
        <main id="productos" className="catalog catalog--full">
          <div className="catalog-inner">
            <button className="btn back-link" onClick={closeCatalog}>
              ← Volver a la tienda
            </button>
            <div className="catalog-head">
              <CatalogOrnament />
              <span className="catalog-eyebrow">unoyuno</span>
              <h2 className="catalog-title">
                Catálogo <em>completo</em>
              </h2>
            </div>
            {renderFilters()}
            {renderResults()}
          </div>
        </main>
      ) : (
        <>
          <Hero onVerProductos={goToCatalog} onVerNovedades={goToNovedades} />

          <main id="productos" className="catalog">
            <div className="catalog-inner">
              <div className="catalog-head">
                <CatalogOrnament />
                <h2 className="catalog-title">
                  {onlyNew ? (
                    <>Recién <em>llegados</em></>
                  ) : (
                    <>Nuestro <em>catálogo</em></>
                  )}
                </h2>
                <p className="catalog-sub">
                  {onlyNew
                    ? 'Las últimas piezas en sumarse, listas para estrenar.'
                    : 'Encontrá piezas pensadas para acompañarte.'}
                </p>
              </div>

              <CategoryTabs
                categories={categories}
                active={onlyNew ? '' : active}
                onSelect={selectCategory}
                isAdmin={isAdmin}
                onAddCategory={() => setShowCategoryModal(true)}
              />

              {renderFilters()}

              {(loading || error || products.length > 0) && (
                <div className="catalog-bar">
                  <button className="link-arrow" onClick={openCatalog}>Ver todos →</button>
                </div>
              )}

              {renderResults()}
            </div>
          </main>

          <section className="perks" aria-label="Beneficios de compra">
            <div className="perks-inner">
              <div className="perk">
                <span className="perk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2.8 6.8h9.7v8.6H2.8z" />
                    <path d="M12.5 9.8h4.2l3.3 3.4v2.2h-7.5" />
                    <circle cx="6.6" cy="17.2" r="1.6" />
                    <circle cx="16.4" cy="17.2" r="1.6" />
                  </svg>
                </span>
                <div className="perk-copy">
                  <strong>Envíos a todo el país</strong>
                  <span className="perk-text">Despacho rápido y seguro</span>
                </div>
              </div>

              <div className="perk">
                <span className="perk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3.2 5.4 5.9v5.3c0 4.1 2.7 7.4 6.6 9.2 3.9-1.8 6.6-5.1 6.6-9.2V5.9z" />
                    <path d="m8.9 11.9 2.2 2.2 4.1-4.4" />
                  </svg>
                </span>
                <div className="perk-copy">
                  <strong>Compra segura</strong>
                  <span className="perk-text">Atención directa por WhatsApp</span>
                </div>
              </div>

              <div className="perk">
                <span className="perk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21V9.4" />
                    <path d="M12 15.4c-3.1 0-5.3-1.7-5.9-4.8 3.2 0 5.4 1.7 5.9 4.8z" />
                    <path d="M12 15.4c3.1 0 5.3-1.7 5.9-4.8-3.2 0-5.4 1.7-5.9 4.8z" />
                    <path d="M12 9.8c-2.1-.9-3.1-2.8-2.9-5.3 2.2 1 3.2 2.9 2.9 5.3z" />
                    <path d="M12 9.8c2.1-.9 3.1-2.8 2.9-5.3-2.2 1-3.2 2.9-2.9 5.3z" />
                  </svg>
                </span>
                <div className="perk-copy">
                  <strong>Calidad artesanal</strong>
                  <span className="perk-text">Piezas elegidas una por una</span>
                </div>
              </div>
            </div>
          </section>

          <GuiaCurado />

          <section className="newsletter">
            <div className="newsletter-decor newsletter-decor--left" aria-hidden="true">
              <LeafSprig />
            </div>
            <div className="newsletter-decor newsletter-decor--right" aria-hidden="true">
              <LeafSprig />
            </div>

            <div className="newsletter-inner">
              <span className="newsletter-eyebrow">Quedate cerca</span>
              <h2 className="newsletter-title">
                Novedades y piezas <em>nuevas</em>
              </h2>

              <div className="newsletter-ornament" aria-hidden="true">
                <span className="orn-line" />
                <svg viewBox="0 0 44 20" fill="none">
                  <path d="M3 15c7 1.3 14-.1 20-6.2 2.3-2.4 4.6-5.1 8.4-6.8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                  <path d="M15.5 13.2c-2-2.3-2-4.6.2-6.6 2 2.2 2 4.5-.2 6.6z" fill="currentColor" fillOpacity="0.26" stroke="currentColor" strokeWidth="0.7" strokeLinejoin="round" />
                  <path d="M23.4 9.4c.2-3 1.9-4.8 4.8-5.4-.2 3-1.8 4.8-4.8 5.4z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="0.7" strokeLinejoin="round" />
                  <path d="M20.5 8.6c-2.7.6-4.9-.3-6.4-2.8 2.9-.5 5 .4 6.4 2.8z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="0.7" strokeLinejoin="round" />
                  <path d="M32.6 3.8c1.9-1.6 4-1.8 6.3-.6-1.9 1.7-4 1.9-6.3.6z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="0.7" strokeLinejoin="round" />
                </svg>
                <span className="orn-line orn-line--right" />
              </div>

              <p className="newsletter-text">
                Seguinos para enterarte de nuevos ingresos, mates de edición limitada y combos para regalar.
              </p>

              <div className="newsletter-actions">
                <a
                  className="newsletter-btn newsletter-btn--ig"
                  href="https://www.instagram.com/unoyuno.mates/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                    <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
                    <circle cx="12" cy="12" r="4.1" />
                    <circle cx="17.3" cy="6.8" r="1" fill="currentColor" stroke="none" />
                  </svg>
                  Instagram
                </a>
                <button
                  className="newsletter-btn newsletter-btn--wa"
                  onClick={() => (onContact ? onContact() : goToCatalog())}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.1-.7l.4-.5c.1-.2.1-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.2-.7.3-.9.9-1.1 2.2-.2 3.9a12 12 0 0 0 4.5 4.2c1.7.8 2.4.9 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2l-.5-.1z" />
                  </svg>
                  WhatsApp
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      <button className="fab" onClick={() => setShowCart(true)} aria-label="Abrir carrito">
        <CartIcon className="cart-icon" />
        {count > 0 && <div className="count">{count}</div>}
      </button>

      {showCart && (
        <CartPanel
          products={products}
          whatsappNumber={whatsappNumber}
          onClose={() => setShowCart(false)}
          onCheckoutSuccess={() => setShowCart(false)}
        />
      )}

      {showCategoryModal && (
        <CategoryModal
          onClose={() => setShowCategoryModal(false)}
          onSave={async (name) => {
            await api.createCategory(name);
            await loadAll();
          }}
        />
      )}
    </>
  );
}
