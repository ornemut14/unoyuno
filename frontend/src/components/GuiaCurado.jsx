import LeafSprig from './BotanicalSprig';
import { guias } from './guiaCuradoTextos';
import './GuiaCurado.css';

function Reloj() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <path d="M8 4.8V8l2.2 1.4" />
    </svg>
  );
}

export default function GuiaCurado() {
  return (
    <section className="curado" id="curado" aria-labelledby="curado-titulo">
      <div className="curado-inner">
        <div className="curado-head">
          <div className="curado-decor curado-decor--left" aria-hidden="true"><LeafSprig /></div>
          <div className="curado-decor curado-decor--right" aria-hidden="true"><LeafSprig /></div>
          <span className="curado-eyebrow">Guía para curar tu mate</span>
          <h2 className="curado-title" id="curado-titulo">
            El arte de <em>curar tu mate</em>
          </h2>
          <div className="curado-ornament" aria-hidden="true">
            <span />
            <svg viewBox="0 0 24 24" fill="currentColor" fillOpacity=".25" stroke="currentColor" strokeWidth=".9" strokeLinejoin="round">
              <path d="M12 21C7 16.5 7 9 12 3c5 6 5 13.5 0 18z" />
              <path d="M12 21V8" fill="none" strokeLinecap="round" />
            </svg>
            <span />
          </div>
          <p className="curado-sub">
            Cada material tiene su propio ritual. Aprendé a prepararlo para disfrutarlo por mucho más tiempo.
          </p>
        </div>

        <div className="curado-grid">
          {guias.map((guia) => (
            <article className="curado-card" key={guia.id} aria-labelledby={`curado-${guia.id}`}>
              <div className="curado-foto">
                <img src={guia.imagen} alt={guia.nombre} loading="lazy" style={{ objectPosition: guia.encuadre }} />
              </div>
              <div className="curado-body">
                <h3 className="curado-nombre" id={`curado-${guia.id}`}>{guia.nombre}</h3>
                {guia.descripcion && <p className="curado-desc">{guia.descripcion}</p>}
                <ol className="curado-pasos">
                  {guia.pasos.map((paso, i) => (
                    <li className="curado-paso" key={i}>
                      <span className="curado-num" aria-hidden="true">{i + 1}</span>
                      <div className="curado-paso-copy">
                        <p>{paso.texto}</p>
                        {paso.tiempo && (
                          <span className="curado-tiempo"><Reloj />{paso.tiempo}</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
