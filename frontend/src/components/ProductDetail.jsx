import { useEffect, useMemo, useState } from 'react';
import { useCart } from '../context/CartContext';
import { MateIcon } from './CategoryIcon';

export default function ProductDetail({ product, loading, notFound, onBack }) {
  const { add, items } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [showLightbox, setShowLightbox] = useState(false);
  const [added, setAdded] = useState(false);
  const [shareMsg, setShareMsg] = useState('');

  // Galería/carrousel: soporta múltiples imágenes por producto.
  const images = useMemo(() => {
    if (!product) return [];
    const list = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
    if (list.length > 0) return list;
    if (product.image_url) return [product.image_url];
    return [];
  }, [product]);

  useEffect(() => {
    setQuantity(1);
    setActiveImg(0);
    setAdded(false);
    setShareMsg('');
  }, [product?.id]);

  if (loading) {
    return (
      <main id="product-detail-top" className="detail-main" tabIndex={-1}>
        <div className="empty">
          <div className="empty-icon" aria-hidden="true"><MateIcon /></div>
          <p className="empty-text">Cargando producto…</p>
        </div>
      </main>
    );
  }

  if (!product || notFound) {
    return (
      <main id="product-detail-top" className="detail-main" tabIndex={-1}>
        <div className="empty">
          <span className="section-eyebrow">unoyuno</span>
          <h3 className="empty-title">Producto no encontrado</h3>
          <div className="empty-divider" />
          <p className="empty-text">{typeof notFound === 'string' ? notFound : 'Este enlace no corresponde a un producto disponible.'}</p>
          <button className="btn solid" style={{ marginTop: 12 }} onClick={onBack}>
            ← Volver a productos
          </button>
        </div>
      </main>
    );
  }

  const stock = Number(product.stock);
  const outOfStock = stock <= 0;
  const inCart = items[product.id] || 0;
  const remaining = Math.max(stock - inCart, 0);

  let stockNote;
  let stockClass = '';
  if (outOfStock) {
    stockNote = 'Sin stock';
    stockClass = 'low';
  } else {
    stockNote = 'Disponible';
  }

  function setQuantitySafe(value) {
    const n = Number(value);
    if (Number.isNaN(n) || n < 1) { setQuantity(1); return; }
    const max = outOfStock ? 0 : Math.max(remaining, 1);
    setQuantity(Math.min(Math.floor(n), max));
  }

  function handleAddToCart() {
    if (outOfStock) return;
    // Si ya hay varios en el carrito, agregamos la cantidad restante
    for (let i = 0; i < quantity; i++) {
      add(product.id, stock);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  async function handleShare() {
    const url = window.location.href;
    const title = product.name;
    const text = `Mirá este producto de unoyuno: ${product.name}`;

    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
    } catch (err) {
      // Si el usuario cancela, no mostrar error; si falla, caer a copiar.
      if (err?.name === 'AbortError') return;
    }

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setShareMsg('Enlace copiado');
      setTimeout(() => setShareMsg(''), 2000);
    } catch {
      setShareMsg('No se pudo copiar el enlace');
      setTimeout(() => setShareMsg(''), 2000);
    }
  }

  const currentImg = images[activeImg];

  return (
    <main id="product-detail-top" className="detail-main" tabIndex={-1}>
      <button className="btn back-link" onClick={onBack}>
        ← Volver a productos
      </button>

      <div className="detail-layout">
        <div className="detail-gallery">
          <div className="detail-main-image" onClick={() => images.length > 0 && setShowLightbox(true)}>
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  className="detail-nav prev"
                  aria-label="Imagen anterior"
                  onClick={(e) => { e.stopPropagation(); setActiveImg((i) => (i - 1 + images.length) % images.length); }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="detail-nav next"
                  aria-label="Imagen siguiente"
                  onClick={(e) => { e.stopPropagation(); setActiveImg((i) => (i + 1) % images.length); }}
                >
                  ›
                </button>
              </>
            )}
            {currentImg ? (
              <img src={currentImg} alt={product.name} />
            ) : (
              <span className="icon detail-fallback">{product.icon || '🧉'}</span>
            )}
            {images.length > 1 && (
              <div className="detail-counter">{activeImg + 1} / {images.length}</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="detail-thumbs">
              {images.map((src, i) => (
                <button
                  key={i}
                  className={`detail-thumb${i === activeImg ? ' active' : ''}`}
                  onClick={() => setActiveImg(i)}
                >
                  <img src={src} alt={`${product.name} ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <span className="section-eyebrow">
            {product.category_name || 'unoyuno'}
            {product.material_name ? ` · ${product.material_name}` : ''}
          </span>
          <h2 className="detail-title">{product.name}</h2>
          <div className="detail-price">${Number(product.price).toLocaleString('es-AR')}</div>
          <p className="detail-desc">
            {product.description || 'Pieza de la colección unoyuno — elegida por su calidad artesanal y pensada para acompañarte mate tras mate.'}
          </p>

          <div className={`stock-note ${stockClass}`} style={{ marginTop: 6 }}>
            {outOfStock ? 'Sin stock' : `${stockNote} — ${stock} disponible${stock === 1 ? '' : 's'}`}
          </div>

          <div className="detail-qty">
            <span className="detail-qty-label">Cantidad</span>
            <div className="qty-ctrl">
              <button onClick={() => setQuantitySafe(quantity - 1)} disabled={quantity <= 1 || outOfStock}>−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantitySafe(quantity + 1)} disabled={outOfStock || quantity >= remaining}>+</button>
            </div>
            {inCart > 0 && (
              <div className="detail-in-cart">
                {inCart} en el carrito
              </div>
            )}
          </div>

          <div className="detail-actions">
            <button
              className={`btn solid detail-add${added ? ' added' : ''}`}
              onClick={handleAddToCart}
              disabled={outOfStock}
            >
              {outOfStock ? 'Sin stock' : added ? '✓ Agregado' : 'Agregar al carrito'}
            </button>
            <button className="btn detail-share" onClick={handleShare} type="button">
              Compartir
            </button>
          </div>
          {shareMsg && <div className="detail-share-msg" role="status">{shareMsg}</div>}
          {remaining === 0 && !outOfStock && (
            <div className="error-text" style={{ marginTop: 8 }}>
              Ya alcanzaste el máximo disponible de este producto en el carrito.
            </div>
          )}
          <div className="split-list" style={{ marginTop: 22, paddingTop: 22 }}>
            <li>Envíos a todo el país</li>
            <li>Compra segura por WhatsApp</li>
          </div>
        </div>
      </div>

      {showLightbox && currentImg && (
        <div className="lightbox" onClick={() => setShowLightbox(false)}>
          <img src={currentImg} alt={product.name} />
        </div>
      )}
    </main>
  );
}
