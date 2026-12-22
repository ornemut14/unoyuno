import heroPoster from '../assets/hero.jpg';
import heroVideo from '../assets/hero-nuevo.mp4';

export default function Hero({ onVerProductos, onVerNovedades }) {
  const reiniciar = (e) => {
    e.currentTarget.currentTime = 0;
    e.currentTarget.play().catch(() => {});
  };

  return (
    <section className="hero">
      <div className="hero-text">
        <span className="hero-eyebrow">Mates &amp; accesorios — unoyuno</span>
        <h2 className="hero-title">
          El ritual de <em>compartir.</em>
        </h2>
        <p className="hero-sub">
          Mates, bombillas, termos y yerbas elegidos para acompañarte todos los días.
          Piezas artesanales para cebar sin apuro y disfrutar de verdad.
        </p>
        <div className="hero-actions">
          <button className="btn solid hero-btn" onClick={onVerProductos}>
            Ver catálogo
          </button>
          <button className="link-arrow" onClick={onVerNovedades || onVerProductos}>
            Novedades →
          </button>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-card">
          <video
            className="hero-video-bg"
            src={heroVideo}
            poster={heroPoster}
            autoPlay
            muted
            loop
            onEnded={reiniciar}
            playsInline
            preload="metadata"
            aria-hidden="true"
            tabIndex={-1}
          />
          <video
            className="hero-img hero-video-main"
            src={heroVideo}
            poster={heroPoster}
            autoPlay
            muted
            loop
            onEnded={reiniciar}
            playsInline
            preload="metadata"
            aria-label="Mate con agua caliente, ritual de cebar"
          />
        </div>
      </div>
    </section>
  );
}
