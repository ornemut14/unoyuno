// Iconos finos estilo unoyuno, compartidos entre tienda y panel admin.
// Las categorías son dinámicas: se elige icono por palabra clave.

function Base({ children, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function SparkleIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z" />
    </Base>
  );
}

// Hoja de yerba (marca y "Todas").
export function LeafIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M5 19c0-7 4.5-12 14-13-.5 8-4.5 12.5-11 12.5-1 0-2-.2-3-.5z" />
      <path d="M5 19c2.5-4 5.5-6.8 9.5-8.8" />
    </Base>
  );
}

// Mate con bombilla.
export function MateIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M6 9.5h12c0 5-2.2 9-6 9s-6-4-6-9z" />
      <path d="M6 9.5c0-1 .9-1.8 2-1.8h8c1.1 0 2 .8 2 1.8" />
      <path d="M13.2 8.6 16 3.2" />
      <path d="M16 3.2h2.2" />
    </Base>
  );
}

// Bombilla.
export function BombillaIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M5.5 19.5 16 5.5c.8-1 2.2-.2 1.6 1L7.2 20z" />
      <path d="M16.8 6.2c1-.9 2.4-.3 2.8.8" />
      <path d="M7 17.2l2.4 2" />
    </Base>
  );
}

// Termo.
export function TermoIcon({ className }) {
  return (
    <Base className={className}>
      <rect x="8" y="7.5" width="8" height="13.5" rx="2.2" />
      <path d="M8.8 7.5V5.6h6.4v1.9" />
      <path d="M11 5.6V3.8h3.2v1.8" />
      <path d="M10.6 11v7" />
    </Base>
  );
}

// Yerba: ramita con hojas.
export function YerbaIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M12 21V6" />
      <path d="M12 12c-3.2 0-5.5-1.8-6-5 3.2 0 5.5 1.7 6 5z" />
      <path d="M12 15c3.2 0 5.5-1.8 6-5-3.2 0-5.5 1.7-6 5z" />
      <path d="M12 8.2c0-2.8 1.4-4.7 3.6-5.7-.2 2.9-1.4 4.8-3.6 5.7z" />
    </Base>
  );
}

// Matera / bolso.
export function MateraIcon({ className }) {
  return (
    <Base className={className}>
      <path d="M5 9.5h14l-1 10.5H6z" />
      <path d="M9 9.5V8a3 3 0 0 1 6 0v1.5" />
      <path d="M5.7 13.2c4 1.6 8.6 1.6 12.6 0" />
    </Base>
  );
}

// Combo / caja de regalo.
export function ComboIcon({ className }) {
  return (
    <Base className={className}>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v7.5h14V12" />
      <path d="M12 8v11.5" />
      <path d="M12 8c-1.6-3-5.4-3.3-5.4-1.2C6.6 8.8 9.6 8.6 12 8zm0 0c1.6-3 5.4-3.3 5.4-1.2C17.4 8.8 14.4 8.6 12 8z" />
    </Base>
  );
}

// Compatibilidad con los nombres anteriores.
export const GemIcon = MateraIcon;
export const StackIcon = ComboIcon;

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Icono según el tipo de producto (para categorías).
export function CategoryIcon({ name, className }) {
  const n = normalize(name);
  if (n.includes('bombilla') || n.includes('pajilla') || n.includes('cañita')) return <BombillaIcon className={className} />;
  if (n.includes('termo') || n.includes('termico') || n.includes('térmico')) return <TermoIcon className={className} />;
  if (n.includes('yerba') || n.includes('hierba') || n.includes('hoja')) return <YerbaIcon className={className} />;
  if (n.includes('accesorio') || n.includes('matera') || n.includes('bolso') || n.includes('mochila') || n.includes('bolsa') || n.includes('cuero')) return <MateraIcon className={className} />;
  if (n.includes('combo') || n.includes('set') || n.includes('kit') || n.includes('pack') || n.includes('regalo')) return <ComboIcon className={className} />;
  if (n.includes('mate')) return <MateIcon className={className} />;
  return <LeafIcon className={className} />;
}

// Icono para materiales (hoja de la marca).
export function MaterialIcon({ className }) {
  return <LeafIcon className={className} />;
}
