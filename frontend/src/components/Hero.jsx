import heroVideo from '../assets/hero-mate.mp4';
import heroPoster from '../assets/hero-mate-poster.jpg';

export default function Hero({ onVerProductos, onVerNovedades }) {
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
          {/* Video sin sonido (el archivo no tiene pista de audio) y a 75 % de la velocidad original. */}
          <video
            className="hero-img"
            src={heroVideo}
            poster={heroPoster}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Cebando un mate con agua caliente del termo, al atardecer en el campo"
          />
        </div>
      </div>
    </section>
  );
}
