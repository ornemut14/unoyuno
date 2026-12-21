// Rama botánica decorativa (SVG original) para los laterales de la sección de novedades.
// Los colores son parte de la paleta de la marca; la sombra suave se aplica desde el CSS.
import { useId } from 'react';

const LEAF = 'M0 0 C 13 -19 42 -25 78 -3 C 56 19 22 20 0 0 Z';
const VEIN = 'M6 -1 C 27 -4 51 -4 71 -3';

// Hojas ubicadas a lo largo del tallo (base, rotación, escala y tono).
const LEAVES = [
  { x: 162, y: 478, r: -135, s: 0.95, tone: 'a' },
  { x: 153, y: 438, r: -38, s: 1.02, tone: 'b' },
  { x: 145, y: 392, r: -126, s: 1.0, tone: 'a' },
  { x: 146, y: 348, r: -28, s: 0.96, tone: 'b' },
  { x: 160, y: 310, r: -118, s: 0.98, tone: 'a' },
  { x: 172, y: 270, r: -35, s: 0.9, tone: 'b' },
  { x: 172, y: 228, r: -128, s: 0.9, tone: 'a' },
  { x: 160, y: 186, r: -42, s: 0.84, tone: 'b' },
  { x: 141, y: 140, r: -126, s: 0.82, tone: 'a' },
  { x: 124, y: 98, r: -48, s: 0.72, tone: 'b' },
  { x: 122, y: 58, r: -104, s: 0.64, tone: 'a' },
];

export default function LeafSprig({ className }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg
      className={className}
      viewBox="0 0 260 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#927C4C" stopOpacity="0.62" />
          <stop offset="1" stopColor="#504E2F" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#504E2F" stopOpacity="0.55" />
          <stop offset="1" stopColor="#927C4C" stopOpacity="0.36" />
        </linearGradient>
      </defs>

      <path
        d="M168 514 C 152 454, 136 404, 146 350 C 154 304, 186 270, 176 214 C 168 170, 132 140, 120 94 C 113 68, 122 42, 148 12"
        stroke="#927C4C"
        strokeOpacity="0.7"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {LEAVES.map((leaf, i) => (
        <g key={i} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.r}) scale(${leaf.s})`}>
          <path
            d={LEAF}
            fill={`url(#${id}-${leaf.tone})`}
            stroke="#504E2F"
            strokeOpacity="0.26"
            strokeWidth="0.9"
          />
          <path
            d={VEIN}
            stroke="#F8F5EF"
            strokeOpacity="0.55"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
      ))}
    </svg>
  );
}
