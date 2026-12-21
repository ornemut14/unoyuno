import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import StorePage from './pages/StorePage';
import AdminPage from './pages/AdminPage';
import LoginModal from './components/LoginModal';
import ContactModal from './components/ContactModal';
import logoImg from './assets/logo-unoyuno.png';

function AppInner() {
  const { isAdmin, logout } = useAuth();
  const [view, setView] = useState('store'); // 'store' | 'admin'
  const [showLogin, setShowLogin] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [storeHomeSignal, setStoreHomeSignal] = useState(0);

  // El admin entra directo al panel (la landing es solo para clientes).
  // El cambio manual con el botón se respeta hasta el próximo login/logout.
  useEffect(() => {
    setView(isAdmin ? 'admin' : 'store');
  }, [isAdmin]);

  function goToId(id) {
    setView('store');
    setMenuOpen(false);
    // Si estamos en catálogo completo o detalle, StorePage debe cerrarlos
    // para que los anchors vuelvan a existir. Se avisa por señal.
    setStoreHomeSignal((n) => n + 1);
    // 'inicio' es el header con position:sticky -> scrollIntoView lo ve como
    // ya visible y no scrollea. Por eso vamos directo arriba del todo.
    if (id === 'inicio') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Reintentar tras el re-render (cierre de catálogo/detalle).
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 120);
      return;
    }
    // Esperar al re-render antes de scrollear (el catálogo/detalle tarda
    // en cerrarse). Reintentar hasta 6 veces para que funcione también
    // cuando se navega desde el catálogo completo o el detalle.
    let attempts = 0;
    function tryScroll() {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else if (attempts < 6) {
        attempts += 1;
        setTimeout(tryScroll, 120);
      }
    }
    setTimeout(tryScroll, 80);
  }

  function openContact() {
    setMenuOpen(false);
    setShowContact(true);
  }

  return (
    <>
      <div className="topbar">
        <span>Envíos a todo el país<em>·</em>Compra segura<em>·</em>unoyuno</span>
      </div>

      <header className="site-header" id="inicio">
        <div className="site-header-inner">
          <div className="site-header-left">
            <button
              className="icon-btn mobile-nav-row"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Abrir menú"
              style={{ fontSize: 20 }}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
            <h1 className="brand-logo" onClick={() => goToId('inicio')} title="Uno y Uno — Mates &amp; accesorios">
              <img src={logoImg} alt="Uno y Uno — Mates & accesorios" />
            </h1>
          </div>

          <nav className={`site-nav${menuOpen ? ' mobile-open' : ''}`}>
            <button className="nav-link" onClick={() => goToId('inicio')}>Inicio</button>
            <button className="nav-link" onClick={() => goToId('coleccion')}>Colección</button>
            <button className="nav-link" onClick={() => goToId('productos')}>Productos</button>
            <button className="nav-link" onClick={() => goToId('curado')}>Curar tu mate</button>
            <button className="nav-link" onClick={openContact}>Contacto</button>
          </nav>

          <div className="site-header-right">
            {isAdmin ? (
              <>
                <button
                  className="header-logout-btn"
                  onClick={() => setView(view === 'store' ? 'admin' : 'store')}
                  title={view === 'store' ? 'Ir al panel de administrador' : 'Volver a la tienda'}
                >
                  {view === 'store' ? 'Panel' : 'Tienda'}
                </button>
                <button
                  className="header-logout-btn"
                  onClick={() => { if (confirm('¿Cerrar sesión de administrador?')) logout(); }}
                  title="Cerrar sesión y volver a la tienda"
                >
                  Cerrar sesión
                </button>
                <button
                  className="icon-btn"
                  onClick={() => { if (confirm('¿Cerrar sesión de administrador?')) logout(); }}
                  title="Cerrar sesión"
                  aria-label="Cerrar sesión"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                </button>
              </>
            ) : (
              <button className="icon-btn" onClick={() => setShowLogin(true)} title="Iniciar sesión" aria-label="Iniciar sesión">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 3.5-6.5 8-6.5s8 2.5 8 6.5" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {view === 'admin' && isAdmin ? <AdminPage onViewStore={() => setView('store')} /> : <StorePage onContact={openContact} homeSignal={storeHomeSignal} />}

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <h3>UNOYUNO</h3>
            <p>Mates y accesorios para el ritual de todos los días. Piezas elegidas para cebar, compartir y disfrutar sin apuro.</p>
            <button className="btn small" onClick={openContact}>Contactanos</button>
          </div>
          <div>
            <h4>Navegación</h4>
            <ul>
              <li><button onClick={() => goToId('inicio')}>Inicio</button></li>
              <li><button onClick={() => goToId('productos')}>Productos</button></li>
            </ul>
          </div>
          <div>
            <h4>Seguinos</h4>
            <ul>
              <li>
                <a href="https://www.instagram.com/unoyuno.mates/" target="_blank" rel="noopener noreferrer">
                  @unoyuno.mates
                </a>
              </li>
              <li><button onClick={openContact}>WhatsApp</button></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} unoyuno — Todos los derechos reservados.</span>
          <span>
            Desarrollado por{' '}
            <a
              href="https://www.linkedin.com/in/ornella-mut-04757a274"
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn"
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              Ornella Mut
            </a>
          </span>
        </div>
      </footer>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
      {showContact && <ContactModal onClose={() => setShowContact(false)} />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppInner />
      </CartProvider>
    </AuthProvider>
  );
}
