// Genera las ilustraciones vectoriales (SVG) de marca y de los productos de ejemplo.
// Uso: node scripts/generate-art.mjs
// Los archivos se escriben en public/productos/ y src/assets/.
// Cuando cargues fotos reales desde el panel, estas ilustraciones dejan de usarse
// (los productos nuevos guardan la URL de Cloudinary en image_url).

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const prodDir = resolve(root, 'public/productos');
const assetsDir = resolve(root, 'src/assets');
mkdirSync(prodDir, { recursive: true });
mkdirSync(assetsDir, { recursive: true });

/* ============================================================
   PALETA DE MARCA
   Marrón terracota #69462E · Verde oliva #504E2F · Beige arena #C9B9AA
   Taupe #9B816A · Olive suave #927C4C · Beige claro #F0D3AA · Walnut cálido #643A1E
   Las ilustraciones se dibujan con la paleta anterior y, al escribirlas,
   cada color se reasigna a estas rampas (mismo contraste, otra familia tonal).
   ============================================================ */

const WARM_BROWN = [ // terracota -> walnut -> beige claro
  [0.20, '#452813'], [0.26, '#643A1E'], [0.34, '#69462E'], [0.44, '#7E5334'],
  [0.56, '#9C6B45'], [0.68, '#BF9168'], [0.78, '#DDBA95'], [0.86, '#F0D3AA'],
  [0.93, '#F6E9D7'], [1, '#FBF5EB'],
];
const WARM_NEUTRAL = [ // arena / taupe / papel
  [0.26, '#4E4036'], [0.36, '#6E5C4D'], [0.48, '#8A7663'], [0.58, '#9B816A'],
  [0.70, '#BBA794'], [0.80, '#C9B9AA'], [0.90, '#E2D4C4'], [1, '#F4ECE1'],
];
const COOL_NEUTRAL = [ // acero / plata -> peltre cálido
  [0.24, '#3F362F'], [0.32, '#5C4F44'], [0.44, '#7E6E60'], [0.56, '#9B816A'],
  [0.68, '#B9A897'], [0.80, '#D2C4B5'], [0.90, '#E6DBCF'], [1, '#F6EFE6'],
];
const GREEN = [ // verde oliva -> olive suave
  [0.18, '#252416'], [0.27, '#3A3923'], [0.36, '#504E2F'], [0.48, '#69663E'],
  [0.60, '#847F52'], [0.72, '#A29C6D'], [0.84, '#C0B98C'], [1, '#DCD5AE'],
];

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, s, l };
}

function pickRamp(ramp, l) {
  for (const [maxL, hex] of ramp) if (l <= maxL) return hex;
  return ramp[ramp.length - 1][1];
}

function remapColor(hex) {
  const up = hex.toUpperCase();
  if (up === '#FFFFFF' || up === '#000000') return hex;
  const r = parseInt(up.slice(1, 3), 16);
  const g = parseInt(up.slice(3, 5), 16);
  const b = parseInt(up.slice(5, 7), 16);
  const { h, s, l } = rgbToHsl(r, g, b);
  if (l >= 0.94 && s < 0.55) return '#FBF5EB'; // papel / brillos
  if (s < 0.16) {
    if (h >= 130 && h <= 320) return pickRamp(COOL_NEUTRAL, l);
    if (h > 62 && h < 130) return pickRamp(GREEN, l);
    return pickRamp(WARM_NEUTRAL, l);
  }
  if (h >= 62 && h <= 170) return pickRamp(GREEN, l);
  if (h > 170 && h <= 330) return pickRamp(COOL_NEUTRAL, l);
  return pickRamp(WARM_BROWN, l);
}

function remapSvg(svg) {
  return svg.replace(/#[0-9A-Fa-f]{6}\b/g, remapColor);
}

const DEFS = `
  <linearGradient id="gSilver" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#F6F1E7"/><stop offset=".4" stop-color="#D2C9B8"/>
    <stop offset=".7" stop-color="#EFE9DC"/><stop offset="1" stop-color="#9D9484"/>
  </linearGradient>
  <linearGradient id="gSilverH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#8C8475"/><stop offset=".25" stop-color="#E4DDCE"/>
    <stop offset=".42" stop-color="#FBF8F1"/><stop offset=".72" stop-color="#BDB4A3"/>
    <stop offset="1" stop-color="#857D6E"/>
  </linearGradient>
  <linearGradient id="gSilverV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F3EEE4"/><stop offset=".5" stop-color="#CDC4B3"/><stop offset="1" stop-color="#918876"/>
  </linearGradient>
  <linearGradient id="gSteel" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#6F7673"/><stop offset=".24" stop-color="#C2C8C5"/>
    <stop offset=".44" stop-color="#F0F3F1"/><stop offset=".72" stop-color="#A3AAA7"/>
    <stop offset="1" stop-color="#666D6A"/>
  </linearGradient>
  <linearGradient id="gSteelV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#E6EAE8"/><stop offset=".5" stop-color="#B4BBB8"/><stop offset="1" stop-color="#7C8380"/>
  </linearGradient>
  <linearGradient id="gWood" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#7B522C"/><stop offset=".28" stop-color="#BD8852"/>
    <stop offset=".5" stop-color="#CE9C66"/><stop offset=".8" stop-color="#8F6135"/>
    <stop offset="1" stop-color="#6A4524"/>
  </linearGradient>
  <linearGradient id="gWoodV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#CE9C66"/><stop offset="1" stop-color="#855A30"/>
  </linearGradient>
  <linearGradient id="gLeather" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#9E6738"/><stop offset=".45" stop-color="#7A4A22"/>
    <stop offset="1" stop-color="#4A2911"/>
  </linearGradient>
  <linearGradient id="gLeatherV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#96602F"/><stop offset="1" stop-color="#55311A"/>
  </linearGradient>
  <linearGradient id="gLeatherH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#55311A"/><stop offset=".35" stop-color="#9A6434"/>
    <stop offset=".6" stop-color="#7E4E25"/><stop offset="1" stop-color="#4A2911"/>
  </linearGradient>
  <radialGradient id="gCalabaza" cx=".34" cy=".28" r=".95">
    <stop offset="0" stop-color="#BE824A"/><stop offset=".45" stop-color="#8E5C30"/>
    <stop offset="1" stop-color="#543216"/>
  </radialGradient>
  <linearGradient id="gYerba" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9BB05C"/><stop offset=".6" stop-color="#758E3F"/><stop offset="1" stop-color="#566C2E"/>
  </linearGradient>
  <linearGradient id="gBurlap" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#D6BC8C"/><stop offset=".5" stop-color="#C0A270"/><stop offset="1" stop-color="#927546"/>
  </linearGradient>
  <linearGradient id="gLinen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#F5EEE0"/><stop offset="1" stop-color="#DCCFB6"/>
  </linearGradient>
  <linearGradient id="gLinenH" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#D8CAB0"/><stop offset=".3" stop-color="#F6F0E3"/>
    <stop offset=".7" stop-color="#EDE4D1"/><stop offset="1" stop-color="#CFC0A4"/>
  </linearGradient>
  <linearGradient id="gClay" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#DFBD90"/><stop offset="1" stop-color="#B0885A"/>
  </linearGradient>
  <linearGradient id="gOlive" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#36452C"/><stop offset=".26" stop-color="#6B7F50"/>
    <stop offset=".42" stop-color="#83976A"/><stop offset=".74" stop-color="#4B5E3C"/>
    <stop offset="1" stop-color="#2E3B26"/>
  </linearGradient>
  <linearGradient id="gKraft" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#D8B47F"/><stop offset=".5" stop-color="#C29963"/><stop offset="1" stop-color="#97703F"/>
  </linearGradient>
  <linearGradient id="gGreen" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#1F2B1B"/><stop offset=".26" stop-color="#4A6042"/>
    <stop offset=".42" stop-color="#667E5D"/><stop offset=".74" stop-color="#34452F"/>
    <stop offset="1" stop-color="#1B2517"/>
  </linearGradient>
  <linearGradient id="gBlack" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#121413"/><stop offset=".28" stop-color="#454845"/>
    <stop offset=".44" stop-color="#636662"/><stop offset=".76" stop-color="#282A28"/>
    <stop offset="1" stop-color="#101210"/>
  </linearGradient>
  <linearGradient id="gBlackV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3E403D"/><stop offset="1" stop-color="#141614"/>
  </linearGradient>
  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#EBCB8A"/><stop offset=".5" stop-color="#C99A4B"/><stop offset="1" stop-color="#8C672A"/>
  </linearGradient>
  <linearGradient id="gTable" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#9C7A52"/><stop offset="1" stop-color="#674A2D"/>
  </linearGradient>
  <linearGradient id="gSun" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#EDC497"/><stop offset="1" stop-color="#C97A49"/>
  </linearGradient>
  <radialGradient id="gBg" cx="32%" cy="24%" r="95%">
    <stop offset="0" stop-color="#FCF8F0"/><stop offset=".55" stop-color="#F0E7D5"/><stop offset="1" stop-color="#DED0B4"/>
  </radialGradient>
`;

/* ---------- helpers ---------- */
function leaf(x, y, rx, rot, fill, opacity = 1, ry) {
  const r = ry ?? rx * 0.36;
  return `<ellipse cx="0" cy="0" rx="${rx}" ry="${r.toFixed(1)}" transform="translate(${x},${y}) rotate(${rot})" fill="${fill}" fill-opacity="${opacity}"/>`;
}

function sprig(x, y, rot, scale, color, opacity) {
  let out = `<g transform="translate(${x},${y}) rotate(${rot}) scale(${scale})">`;
  out += `<path d="M0 0 C 32 -10, 64 -10, 100 0" fill="none" stroke="${color}" stroke-opacity="${opacity}" stroke-width="2.4" stroke-linecap="round"/>`;
  const pts = [[18, -6, -40], [36, -9, 38], [54, -8, -38], [72, -5, 36], [90, -2, -36]];
  pts.forEach(([px, py, r], i) => {
    out += leaf(px, py, 18 - i * 1.4, r, color, opacity, 6.4);
  });
  return out + '</g>';
}

function straw(x1, y1, x2, y2, stroke, width = 11, hook = 26, hookDir = 1) {
  const d = `M ${x1} ${y1} L ${x2} ${y2} Q ${x2 + hookDir * hook * 0.35} ${y2 - hook * 0.8} ${x2 + hookDir * hook} ${y2 - hook * 0.25}`;
  return `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>` +
    `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="${Math.max(2, width * 0.2).toFixed(1)}" stroke-linecap="round" transform="translate(-1.5,-1.5)"/>`;
}

function shadow(cx = 300, cy = 470, rx = 128, ry = 15, op = 0.22) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#2A1B0D" fill-opacity="${op}"/>`;
}

function productFrame(accent, inner, opts = {}) {
  const shadowEl = opts.shadow === false ? '' : shadow(300, 474, opts.shadowRx || 128, opts.shadowRy || 15);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600" role="img">
  <defs>${DEFS}</defs>
  <rect width="600" height="600" fill="url(#gBg)"/>
  <circle cx="300" cy="268" r="212" fill="${accent}" fill-opacity=".15"/>
  <circle cx="300" cy="268" r="212" fill="none" stroke="#2E3A2C" stroke-opacity=".1" stroke-width="1.5"/>
  <circle cx="300" cy="268" r="236" fill="none" stroke="#2E3A2C" stroke-opacity=".05" stroke-width="1"/>
  ${sprig(64, 92, 20, 1.05, '#2E3A2C', 0.3)}
  ${sprig(536, 92, 160, 1.05, '#2E3A2C', 0.3)}
  <rect x="0" y="470" width="600" height="130" fill="url(#gTable)"/>
  <rect x="0" y="470" width="600" height="5" fill="#3A2916" fill-opacity=".3"/>
  <path d="M 62 462 Q 300 448 538 462 L 552 528 Q 520 540 490 532 Q 450 546 410 536 Q 360 550 300 540 Q 250 552 200 538 Q 150 548 110 534 Q 82 540 52 526 Z" fill="url(#gLinen)" stroke="#C7B89E" stroke-width="1.5"/>
  <path d="M 84 500 Q 300 486 516 500" fill="none" stroke="#C9BBA1" stroke-width="1.2" stroke-opacity=".7"/>
  ${shadowEl}
  ${inner}
  ${leaf(72, 556, 13, -24, '#7C9444', 0.9, 5)}
  ${leaf(96, 570, 10, 18, '#5C7230', 0.85, 4)}
  ${leaf(528, 560, 12, 22, '#8AA052', 0.9, 5)}
  ${leaf(504, 574, 9, -16, '#6E8A44', 0.8, 3.6)}
  </svg>`;
}

/* ============================================================
   PRODUCTOS
   ============================================================ */

function mateCalabazaAlpaca() {
  return productFrame('#C0643A', `
    ${straw(292, 250, 344, 140, 'url(#gSilverH)', 11, 30, 1)}
    <path d="M 214 262 C 190 318, 196 392, 228 432 C 252 460, 348 460, 372 432 C 404 392, 410 318, 386 262 Z" fill="url(#gCalabaza)"/>
    <path d="M 232 300 C 222 345, 226 392, 248 420" fill="none" stroke="#F4D9B4" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>
    <path d="M 366 300 C 376 342, 372 388, 354 414" fill="none" stroke="#2A1608" stroke-opacity=".35" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="258" cy="454" rx="15" ry="11" fill="url(#gSilver)"/>
    <ellipse cx="342" cy="454" rx="15" ry="11" fill="url(#gSilver)"/>
    <ellipse cx="300" cy="460" rx="16" ry="11" fill="url(#gSilver)"/>
    <rect x="206" y="244" width="188" height="32" rx="15" fill="url(#gSilverH)"/>
    <rect x="206" y="244" width="188" height="32" rx="15" fill="none" stroke="#8A8272" stroke-opacity=".5" stroke-width="1.2"/>
    <ellipse cx="300" cy="246" rx="88" ry="15" fill="url(#gSilverH)"/>
    <ellipse cx="300" cy="247" rx="70" ry="9.5" fill="#34230F"/>
    <path d="M 216 260 H 384" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="2"/>
  `, { shadowRx: 112 });
}

function mateAlgarrobo() {
  return productFrame('#6E8152', `
    ${straw(304, 240, 352, 136, 'url(#gSilverH)', 10, 26, 1)}
    <path d="M 224 250 C 210 310, 214 388, 238 430 C 262 458, 338 458, 362 430 C 386 388, 390 310, 376 250 Z" fill="url(#gWood)"/>
    <path d="M 246 268 C 238 312, 240 360, 254 398" fill="none" stroke="#5E3D1E" stroke-opacity=".4" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M 276 262 C 270 300, 274 350, 282 392" fill="none" stroke="#5E3D1E" stroke-opacity=".32" stroke-width="2" stroke-linecap="round"/>
    <path d="M 328 266 C 334 308, 330 356, 322 398" fill="none" stroke="#5E3D1E" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M 352 276 C 362 316, 358 366, 344 406" fill="none" stroke="#F1D3A6" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/>
    <path d="M 218 330 L 382 330 L 378 372 L 222 372 Z" fill="#7A5229" fill-opacity=".55"/>
    <path d="M 222 350 L 234 336 L 246 350 L 258 336 L 270 350 L 282 336 L 294 350 L 306 336 L 318 350 L 330 336 L 342 350 L 354 336 L 366 350 L 378 336" fill="none" stroke="#F3DFC0" stroke-opacity=".8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="216" y="234" width="168" height="28" rx="13" fill="url(#gWoodV)"/>
    <ellipse cx="300" cy="236" rx="84" ry="14" fill="url(#gWoodV)"/>
    <ellipse cx="300" cy="237" rx="66" ry="8.5" fill="#3A2512"/>
    <path d="M 224 250 H 376" stroke="#F6E3C4" stroke-opacity=".35" stroke-width="2"/>
    <ellipse cx="300" cy="454" rx="72" ry="9" fill="#3A2512" fill-opacity=".25"/>
  `, { shadowRx: 112 });
}

function mateImperialPlata() {
  return productFrame('#2E3A2C', `
    ${straw(292, 252, 348, 128, 'url(#gSilverH)', 11, 30, 1)}
    <path d="M 348 132 L 356 150 M 352 128 L 360 146 M 344 138 L 352 156 M 340 146 L 348 164" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="2.4"/>
    <path d="M 212 262 C 188 318, 194 394, 228 434 C 252 462, 348 462, 372 434 C 406 394, 412 318, 388 262 Z" fill="url(#gLeather)"/>
    <path d="M 300 380 V 446" stroke="#2E1A0A" stroke-opacity=".5" stroke-width="2" stroke-dasharray="5 6"/>
    <rect x="214" y="296" width="172" height="24" rx="9" fill="url(#gSilverH)"/>
    <rect x="202" y="386" width="196" height="30" rx="12" fill="url(#gSilverH)"/>
    <path d="M 214 399 H 386 M 214 404 H 386" stroke="#7C7464" stroke-opacity=".55" stroke-width="1.6"/>
    <circle cx="244" cy="401" r="5" fill="#8E8675" fill-opacity=".7"/>
    <circle cx="272" cy="401" r="5" fill="#8E8675" fill-opacity=".7"/>
    <circle cx="328" cy="401" r="5" fill="#8E8675" fill-opacity=".7"/>
    <circle cx="356" cy="401" r="5" fill="#8E8675" fill-opacity=".7"/>
    <path d="M 250 456 C 250 444 268 444 268 456 Z" fill="url(#gSilver)"/>
    <path d="M 332 456 C 332 444 350 444 350 456 Z" fill="url(#gSilver)"/>
    <path d="M 291 462 C 291 450 309 450 309 462 Z" fill="url(#gSilver)"/>
    <rect x="204" y="242" width="192" height="34" rx="16" fill="url(#gSilverH)"/>
    <ellipse cx="300" cy="245" rx="90" ry="16" fill="url(#gSilverH)"/>
    <ellipse cx="300" cy="246" rx="71" ry="10" fill="#2C1B0C"/>
    <path d="M 214 258 H 386" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2"/>
    <path d="M 230 282 C 222 320, 224 360, 238 392" fill="none" stroke="#F2D5AE" stroke-opacity=".28" stroke-width="6" stroke-linecap="round"/>
  `, { shadowRx: 118 });
}

function mateAcero() {
  return productFrame('#7C8B86', `
    ${straw(294, 236, 346, 134, 'url(#gSteel)', 10, 28, 1)}
    <path d="M 232 240 L 232 428 Q 232 462 300 462 Q 368 462 368 428 L 368 240 Z" fill="url(#gSteel)"/>
    <path d="M 232 326 H 368 V 366 H 232 Z" fill="url(#gWood)" fill-opacity=".92"/>
    <path d="M 244 334 C 250 344, 246 356, 252 364 M 270 330 C 276 342, 272 354, 278 364 M 300 332 C 306 344, 300 356, 306 364 M 330 330 C 336 342, 332 354, 338 364 M 354 334 C 358 344, 356 356, 360 364" fill="none" stroke="#5E3D1E" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>
    <path d="M 246 252 V 318" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="300" cy="240" rx="70" ry="15" fill="url(#gSteelV)"/>
    <ellipse cx="300" cy="241" rx="68" ry="14" fill="none" stroke="#1E2220" stroke-width="7"/>
    <ellipse cx="300" cy="242" rx="58" ry="9" fill="#2A2E2C"/>
    <path d="M 240 440 Q 300 466 360 440" fill="none" stroke="#FFFFFF" stroke-opacity=".25" stroke-width="3"/>
  `, { shadowRx: 96 });
}

function mateCamionero() {
  return productFrame('#B4552D', `
    ${straw(296, 236, 356, 120, 'url(#gSilverH)', 12, 32, 1)}
    <path d="M 210 244 C 196 310, 202 396, 234 438 C 258 462, 342 462, 366 438 C 398 396, 404 310, 390 244 Z" fill="url(#gWood)"/>
    <path d="M 240 262 C 232 306, 234 352, 248 388 M 272 258 C 266 300, 268 346, 276 384 M 326 262 C 332 304, 328 350, 320 386 M 358 272 C 366 312, 362 352, 350 386" fill="none" stroke="#5E3D1E" stroke-opacity=".38" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M 222 392 C 262 420, 338 420, 378 392 L 368 432 C 346 458, 254 458, 232 432 Z" fill="url(#gLeather)"/>
    <path d="M 226 400 C 264 426, 336 426, 374 400" fill="none" stroke="#F2D7AE" stroke-opacity=".7" stroke-width="2" stroke-dasharray="6 6"/>
    <rect x="204" y="226" width="192" height="32" rx="15" fill="url(#gSilverH)"/>
    <ellipse cx="300" cy="229" rx="90" ry="16" fill="url(#gSilverH)"/>
    <ellipse cx="300" cy="230" rx="71" ry="10" fill="#2C1B0C"/>
    <path d="M 214 242 H 386" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2"/>
    <path d="M 232 258 C 224 300, 226 346, 240 380" fill="none" stroke="#F6E0BE" stroke-opacity=".3" stroke-width="6" stroke-linecap="round"/>
  `, { shadowRx: 122 });
}

function mateCeramica() {
  return productFrame('#6E8152', `
    ${straw(296, 240, 350, 136, 'url(#gSteel)', 10, 28, 1)}
    <path d="M 224 252 C 212 318, 218 400, 240 436 C 262 460, 338 460, 360 436 C 382 400, 388 318, 376 252 Z" fill="url(#gOlive)"/>
    <path d="M 244 280 C 234 322, 236 372, 252 410" fill="none" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="9" stroke-linecap="round"/>
    <path d="M 330 292 C 338 330, 336 372, 326 404" fill="none" stroke="#FFFFFF" stroke-opacity=".14" stroke-width="14" stroke-linecap="round"/>
    <g fill="#E9E2CF" fill-opacity=".5">
      <circle cx="262" cy="330" r="2.4"/><circle cx="286" cy="372" r="2"/><circle cx="318" cy="326" r="2.2"/>
      <circle cx="342" cy="380" r="2.6"/><circle cx="270" cy="404" r="2"/><circle cx="312" cy="416" r="2.2"/>
      <circle cx="350" cy="340" r="1.8"/><circle cx="294" cy="300" r="1.8"/>
    </g>
    <rect x="214" y="238" width="172" height="28" rx="13" fill="url(#gClay)"/>
    <ellipse cx="300" cy="240" rx="86" ry="15" fill="url(#gClay)"/>
    <ellipse cx="300" cy="241" rx="67" ry="9" fill="#4A3A24"/>
    <path d="M 222 252 H 378" stroke="#FBEBD2" stroke-opacity=".45" stroke-width="2"/>
  `, { shadowRx: 110 });
}

function bombilla({ kind }) {
  if (kind === 'alpaca') {
    return productFrame('#C99A4B', `
      <g transform="rotate(-4 300 320)">
        <path d="M 196 418 L 372 176 Q 388 150 414 160" fill="none" stroke="url(#gSilverH)" stroke-width="15" stroke-linecap="round"/>
        <path d="M 196 418 L 372 176 Q 388 150 414 160" fill="none" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="3.4" stroke-linecap="round" transform="translate(-2,-2)"/>
        <ellipse cx="196" cy="420" rx="19" ry="13" transform="rotate(-54 196 420)" fill="url(#gSilver)"/>
        <path d="M 188 424 L 202 410 M 192 430 L 207 415 M 184 419 L 198 405" stroke="#7E7666" stroke-opacity=".7" stroke-width="2"/>
        <rect x="348" y="168" width="46" height="9" rx="4.5" transform="rotate(-54 348 168)" fill="url(#gGold)"/>
        <rect x="330" y="190" width="12" height="22" rx="4" transform="rotate(-54 330 190)" fill="#8C672A"/>
        <path d="M 392 148 Q 410 142 426 152 Q 416 172 396 170 Z" fill="url(#gSilver)"/>
      </g>
      ${leaf(150, 520, 12, -20, '#7C9444', 0.9, 4.6)}
      ${leaf(470, 528, 11, 16, '#6E8A44', 0.85, 4)}
    `, { shadow: false });
  }
  if (kind === 'acero') {
    return productFrame('#8A9693', `
      <g transform="rotate(-4 300 320)">
        <path d="M 192 420 L 384 168" fill="none" stroke="url(#gSteel)" stroke-width="13" stroke-linecap="round"/>
        <path d="M 192 420 L 384 168" fill="none" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="2.8" stroke-linecap="round" transform="translate(-2,-2)"/>
        <path d="M 356 150 L 408 172" stroke="#26282A" stroke-width="17" stroke-linecap="round"/>
        <path d="M 360 153 L 402 170" stroke="#6E7274" stroke-width="3" stroke-linecap="round"/>
        <path d="M 176 432 L 214 412" stroke="url(#gSteel)" stroke-width="16" stroke-linecap="round"/>
        <path d="M 170 440 l 14 -8 l -4 12 l 14 -8 l -4 12 l 14 -8 l -4 12" fill="none" stroke="#DDE2E0" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>
        <ellipse cx="190" cy="428" rx="12" ry="16" transform="rotate(-32 190 428)" fill="none" stroke="#7C8380" stroke-width="2.4"/>
      </g>
      ${leaf(152, 520, 12, -20, '#7C9444', 0.9, 4.6)}
      ${leaf(468, 530, 11, 16, '#6E8A44', 0.85, 4)}
    `, { shadow: false });
  }
  return productFrame('#C99A4B', `
    <g transform="rotate(-4 300 320)">
      <path d="M 190 420 L 366 178 Q 384 150 414 160" fill="none" stroke="url(#gSilverH)" stroke-width="16" stroke-linecap="round"/>
      <path d="M 206 402 L 352 200" fill="none" stroke="#7C7464" stroke-opacity=".6" stroke-width="16" stroke-dasharray="4 9"/>
      <path d="M 206 402 L 352 200" fill="none" stroke="#FFFDF7" stroke-opacity=".7" stroke-width="4" stroke-dasharray="4 9"/>
      <ellipse cx="190" cy="422" rx="18" ry="13" transform="rotate(-54 190 422)" fill="url(#gSilver)"/>
      <path d="M 182 426 L 196 412 M 186 432 L 201 417 M 178 421 L 192 407" stroke="#7E7666" stroke-opacity=".7" stroke-width="2"/>
      <rect x="338" y="184" width="20" height="12" rx="5" transform="rotate(-54 338 184)" fill="url(#gGold)"/>
      <path d="M 392 148 Q 410 142 426 152 Q 416 172 396 170 Z" fill="url(#gSilver)"/>
    </g>
    ${leaf(150, 520, 12, -20, '#7C9444', 0.9, 4.6)}
    ${leaf(470, 528, 11, 16, '#6E8A44', 0.85, 4)}
  `, { shadow: false });
}

function termoAcordeVerde() {
  return productFrame('#3F5A3E', `
    <path d="M 374 300 C 420 300, 424 410, 380 420" fill="none" stroke="#2B3A28" stroke-width="13" stroke-linecap="round"/>
    <path d="M 374 304 C 410 306, 413 402, 380 416" fill="none" stroke="#6E8466" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
    <rect x="240" y="168" width="132" height="304" rx="24" fill="url(#gGreen)"/>
    <path d="M 262 192 V 448" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="8" stroke-linecap="round"/>
    <rect x="240" y="470" width="132" height="10" rx="5" fill="#141C11" fill-opacity=".55"/>
    <rect x="248" y="140" width="116" height="44" rx="14" fill="url(#gBlack)"/>
    <path d="M 258 300 H 354" stroke="#101810" stroke-opacity=".45" stroke-width="3"/>
    <path d="M 290 140 L 290 112 Q 290 104 300 104 Q 314 104 316 114 L 320 140 Z" fill="url(#gBlackV)"/>
    <ellipse cx="300" cy="140" rx="58" ry="7" fill="#000000" fill-opacity=".22"/>
    <rect x="240" y="186" width="132" height="6" fill="#0F170D" fill-opacity=".3"/>
  `, { shadowRx: 92 });
}

function termoMateroNegro() {
  return productFrame('#4A4A48', `
    <rect x="246" y="176" width="118" height="298" rx="22" fill="url(#gBlack)"/>
    <path d="M 266 200 V 450" stroke="#FFFFFF" stroke-opacity=".16" stroke-width="7" stroke-linecap="round"/>
    <rect x="242" y="318" width="126" height="42" fill="url(#gLeatherH)"/>
    <path d="M 246 328 H 364 M 246 350 H 364" stroke="#F2D7AE" stroke-opacity=".6" stroke-width="1.8" stroke-dasharray="5 5"/>
    <path d="M 366 326 C 398 326, 400 372, 366 372" fill="none" stroke="#5A371D" stroke-width="11" stroke-linecap="round"/>
    <rect x="252" y="150" width="106" height="42" rx="13" fill="url(#gBlackV)"/>
    <path d="M 300 150 L 300 120 Q 300 108 314 106 Q 334 104 342 92" fill="none" stroke="url(#gSteel)" stroke-width="11" stroke-linecap="round"/>
    <path d="M 300 150 L 300 120 Q 300 108 314 106 Q 334 104 342 92" fill="none" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="2.4" stroke-linecap="round" transform="translate(-1.5,-1.5)"/>
    <rect x="246" y="470" width="118" height="10" rx="5" fill="#0A0B0A" fill-opacity=".55"/>
    <rect x="246" y="190" width="118" height="5" fill="#000000" fill-opacity=".35"/>
  `, { shadowRx: 90 });
}

function sackLines() {
  let s = '<g stroke="#7A6038" stroke-opacity=".35" stroke-width="1.4">';
  for (let i = 0; i < 7; i++) s += `<path d="M ${224 + i * 26} 300 C ${232 + i * 24} 360, ${216 + i * 28} 410, ${232 + i * 24} 460"/>`;
  for (let i = 0; i < 4; i++) s += `<path d="M 206 ${316 + i * 38} Q 300 ${332 + i * 36} 394 ${316 + i * 38}"/>`;
  return s + '</g>';
}

function yerbaPile(cx, baseY, width, height, fine) {
  const hw = width / 2;
  let s = `<path d="M ${cx - hw} ${baseY} C ${cx - hw * 0.7} ${baseY - height * 0.85}, ${cx - hw * 0.3} ${baseY - height}, ${cx} ${baseY - height} C ${cx + hw * 0.3} ${baseY - height}, ${cx + hw * 0.7} ${baseY - height * 0.85}, ${cx + hw} ${baseY} Z" fill="url(#gYerba)"/>`;
  // flecks
  const pts = fine
    ? [[-0.5, 0.5], [-0.25, 0.75], [0.05, 0.55], [0.3, 0.8], [0.55, 0.45], [-0.35, 0.3], [0.2, 0.3], [-0.05, 0.85], [0.42, 0.62], [-0.6, 0.68], [0.65, 0.7], [0.0, 0.35]]
    : [[-0.55, 0.55, -25], [-0.3, 0.8, 30], [0.0, 0.6, -15], [0.25, 0.82, 40], [0.52, 0.5, -30], [-0.15, 0.38, 20], [0.35, 0.35, -20], [0.62, 0.74, 15], [-0.62, 0.8, 10], [0.08, 0.3, 5]];
  if (fine) {
    s += '<g fill="#4E6528" fill-opacity=".55">';
    pts.forEach(([px, py], i) => { s += `<circle cx="${(cx + px * hw).toFixed(1)}" cy="${(baseY - py * height).toFixed(1)}" r="${(1.6 + (i % 3) * 0.7).toFixed(1)}"/>`; });
    s += '</g><g fill="#C8D68F" fill-opacity=".55">';
    pts.slice(0, 8).forEach(([px, py], i) => { s += `<circle cx="${(cx + px * hw * 0.9 + 9).toFixed(1)}" cy="${(baseY - py * height * 0.92).toFixed(1)}" r="${(1.3 + (i % 2) * 0.6).toFixed(1)}"/>`; });
    s += '</g>';
  } else {
    s += '<g>';
    pts.forEach(([px, py, rot], i) => {
      const col = i % 2 === 0 ? '#C5D48D' : '#42591F';
      s += leaf((cx + px * hw).toFixed(1), (baseY - py * height).toFixed(1), 8 + (i % 3), rot, col, 0.75, 2.6);
    });
    s += '</g>';
  }
  return s;
}

function yerbaConPalo() {
  return productFrame('#8AA052', `
    <path d="M 204 462 C 186 402, 196 334, 232 294 L 368 294 C 404 334, 414 402, 396 462 Z" fill="url(#gBurlap)"/>
    ${sackLines()}
    <path d="M 226 302 C 230 250, 266 226, 300 226 C 334 226, 370 250, 374 302 Z" fill="url(#gYerba)"/>
    <g>
      ${leaf(262, 276, 11, -30, '#C5D48D', 0.8, 3.4)}
      ${leaf(292, 254, 12, 20, '#42591F', 0.7, 3.6)}
      ${leaf(322, 272, 11, -18, '#D7C08E', 0.9, 2.6)}
      ${leaf(340, 290, 10, 34, '#42591F', 0.65, 3)}
      ${leaf(244, 294, 10, 14, '#D7C08E', 0.85, 2.6)}
      ${leaf(300, 286, 12, -8, '#C5D48D', 0.85, 3.4)}
    </g>
    <rect x="222" y="282" width="156" height="34" rx="10" fill="#D9C193"/>
    <path d="M 230 292 H 370 M 230 302 H 370" stroke="#9A7C4E" stroke-opacity=".55" stroke-width="2"/>
    <path d="M 344 292 L 422 180" stroke="url(#gWoodV)" stroke-width="13" stroke-linecap="round"/>
    <ellipse cx="430" cy="164" rx="24" ry="17" transform="rotate(38 430 164)" fill="url(#gWoodV)"/>
    <ellipse cx="428" cy="162" rx="14" ry="9" transform="rotate(38 428 162)" fill="#7C532B" fill-opacity=".55"/>
    <rect x="252" y="368" width="96" height="56" rx="8" fill="#F0E5CF" fill-opacity=".9" transform="rotate(-2 300 396)"/>
    <path d="M 268 386 H 332 M 268 400 H 318" stroke="#7A6A50" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" transform="rotate(-2 300 396)"/>
    ${leaf(160, 512, 13, -22, '#7C9444', 0.9, 5)}
    ${leaf(186, 530, 10, 18, '#5C7230', 0.85, 4)}
    ${leaf(438, 514, 12, 24, '#8AA052', 0.9, 5)}
    ${leaf(414, 532, 10, -14, '#6E8A44', 0.85, 3.6)}
  `, { shadowRx: 122 });
}

function yerbaDespalillada() {
  return productFrame('#8AA052', `
    <path d="M 214 462 C 198 400, 208 330, 240 286 L 360 286 C 392 330, 402 400, 386 462 Z" fill="url(#gLinenH)" stroke="#C7B79B" stroke-width="1.5"/>
    <path d="M 238 440 C 236 400, 240 360, 252 330 M 292 452 C 290 402, 292 362, 298 330 M 346 440 C 350 400, 348 360, 338 330" fill="none" stroke="#BFB094" stroke-opacity=".7" stroke-width="1.6"/>
    <path d="M 236 292 Q 300 268 364 292 L 356 316 Q 300 336 244 316 Z" fill="#E9DCC3" stroke="#C2B295" stroke-width="1.4"/>
    <path d="M 256 296 Q 300 280 344 296" fill="none" stroke="#A8814A" stroke-width="4" stroke-linecap="round"/>
    <path d="M 342 296 C 366 280, 386 292, 384 308 C 382 322, 362 322, 356 306 M 384 306 C 398 314, 398 332, 384 338" fill="none" stroke="#A8814A" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="262" y="352" width="76" height="46" rx="6" fill="#FBF6EA" fill-opacity=".92" transform="rotate(-3 300 375)"/>
    <path d="M 276 368 H 324 M 276 381 H 312" stroke="#7A6A50" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" transform="rotate(-3 300 375)"/>
    ${yerbaPile(300, 302, 168, 84, true)}
    ${yerbaPile(150, 522, 110, 34, true)}
    ${leaf(452, 524, 16, -16, '#7C9444', 0.92, 6)}
    ${leaf(482, 536, 12, 22, '#5C7230', 0.85, 4.4)}
    ${leaf(428, 540, 12, 10, '#8AA052', 0.9, 4.4)}
  `, { shadowRx: 112 });
}

function materaCuero() {
  return productFrame('#A0622F', `
    <path d="M 396 208 C 470 330, 430 470, 320 548" fill="none" stroke="url(#gLeatherV)" stroke-width="16" stroke-linecap="round"/>
    <path d="M 396 208 C 470 330, 430 470, 320 548" fill="none" stroke="#F2D7AE" stroke-opacity=".45" stroke-width="1.8" stroke-dasharray="6 7"/>
    <rect x="338" y="190" width="70" height="96" rx="10" fill="url(#gGreen)"/>
    <rect x="344" y="166" width="58" height="34" rx="10" fill="url(#gBlack)"/>
    <ellipse cx="382" cy="166" rx="20" ry="7" fill="#2C3A28"/>
    <path d="M 254 240 L 254 148 Q 254 118 300 118 Q 346 118 346 148 L 346 240" fill="none" stroke="url(#gLeatherV)" stroke-width="18" stroke-linecap="round"/>
    <path d="M 254 240 L 254 148 Q 254 118 300 118 Q 346 118 346 148 L 346 240" fill="none" stroke="#F2D7AE" stroke-opacity=".45" stroke-width="1.8" stroke-dasharray="6 7"/>
    <rect x="204" y="226" width="192" height="242" rx="26" fill="url(#gLeather)"/>
    <path d="M 206 254 Q 206 226 234 226 L 366 226 Q 394 226 394 254 L 394 318 Q 300 362 206 318 Z" fill="url(#gLeatherV)"/>
    <path d="M 214 322 Q 300 362 386 322" fill="none" stroke="#F2D7AE" stroke-opacity=".75" stroke-width="2.4" stroke-dasharray="7 6"/>
    <rect x="238" y="226" width="24" height="176" rx="6" fill="url(#gLeatherH)"/>
    <rect x="338" y="226" width="24" height="176" rx="6" fill="url(#gLeatherH)"/>
    <rect x="232" y="330" width="36" height="40" rx="7" fill="none" stroke="url(#gGold)" stroke-width="7"/>
    <rect x="332" y="330" width="36" height="40" rx="7" fill="none" stroke="url(#gGold)" stroke-width="7"/>
    <path d="M 250 350 H 276 M 350 350 H 368" stroke="url(#gGold)" stroke-width="5" stroke-linecap="round"/>
    <circle cx="300" cy="296" r="15" fill="url(#gGold)"/>
    <circle cx="300" cy="296" r="6" fill="#7A4A22"/>
    <path d="M 216 430 Q 300 448 384 430" fill="none" stroke="#2E1A0A" stroke-opacity=".35" stroke-width="2"/>
  `, { shadowRx: 128 });
}

function canister(cx, lidKnob = true, h = 196, w = 92) {
  const topY = 462 - h;
  return `
    <ellipse cx="${cx}" cy="${462}" rx="${w / 2 - 4}" ry="7" fill="#2A1B0D" fill-opacity=".25"/>
    <rect x="${cx - w / 2}" y="${topY + 22}" width="${w}" height="${h - 22}" rx="15" fill="url(#gSteel)"/>
    <path d="M ${cx - w / 2 + 18} ${topY + 36} V 446" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="6" stroke-linecap="round"/>
    <rect x="${cx - w / 2 - 2}" y="${topY}" width="${w + 4}" height="30" rx="11" fill="url(#gSteelV)"/>
    <rect x="${cx - w / 2 - 2}" y="${topY + 26}" width="${w + 4}" height="5" fill="#4E5552" fill-opacity=".45"/>
    ${lidKnob ? `<ellipse cx="${cx}" cy="${topY - 2}" rx="12" ry="7" fill="url(#gSilver)"/>` : ''}
  `;
}

function spoon(cx, cy, rot, scale = 1) {
  return `<g transform="translate(${cx},${cy}) rotate(${rot}) scale(${scale})">
    <rect x="-4" y="-78" width="8" height="82" rx="4" fill="url(#gWoodV)"/>
    <ellipse cx="0" cy="14" rx="15" ry="20" fill="url(#gWoodV)"/>
    <ellipse cx="0" cy="14" rx="9" ry="13" fill="#7C532B" fill-opacity=".4"/>
  </g>`;
}

function setYerberaAzucarera() {
  return productFrame('#C99A4B', `
    ${spoon(214, 380, -14, 1.05)}
    ${spoon(402, 372, 12, 1.05)}
    ${canister(254, true, 200, 94)}
    ${canister(352, true, 176, 86)}
    <rect x="372" y="448" width="26" height="22" rx="4" fill="#F7F2E8" stroke="#CFC3AD" stroke-width="1.5"/>
    <rect x="396" y="452" width="22" height="18" rx="4" fill="#F1EADB" stroke="#CFC3AD" stroke-width="1.5"/>
    <path d="M 372 456 H 398 M 396 460 H 418" stroke="#CFC3AD" stroke-width="1.2"/>
  `, { shadowRx: 132 });
}

function bolsoLona() {
  return productFrame('#6E8152', `
    <path d="M 250 238 L 250 168 Q 250 140 300 140 Q 350 140 350 168 L 350 238" fill="none" stroke="url(#gLeatherV)" stroke-width="16" stroke-linecap="round"/>
    <path d="M 250 238 L 250 168 Q 250 140 300 140 Q 350 140 350 168 L 350 238" fill="none" stroke="#F2D7AE" stroke-opacity=".45" stroke-width="1.8" stroke-dasharray="6 6"/>
    <path d="M 214 252 L 386 252 L 396 448 Q 397 472 374 472 L 226 472 Q 203 472 204 448 Z" fill="url(#gOlive)"/>
    <g stroke="#FFFFFF" stroke-opacity=".07" stroke-width="1.6">
      <path d="M 218 290 H 384 M 216 330 H 386 M 215 370 H 388 M 214 410 H 390 M 214 450 H 391"/>
      <path d="M 244 262 V 464 M 282 262 V 464 M 320 262 V 464 M 358 262 V 464"/>
    </g>
    <path d="M 206 262 Q 206 244 228 244 L 372 244 Q 394 244 394 262 L 394 316 Q 300 352 206 316 Z" fill="url(#gGreen)"/>
    <path d="M 214 320 Q 300 354 386 320" fill="none" stroke="#F2D7AE" stroke-opacity=".7" stroke-width="2.2" stroke-dasharray="6 6"/>
    <rect x="236" y="250" width="20" height="196" rx="5" fill="url(#gLeatherH)"/>
    <rect x="344" y="250" width="20" height="196" rx="5" fill="url(#gLeatherH)"/>
    <rect x="231" y="340" width="30" height="36" rx="6" fill="none" stroke="url(#gGold)" stroke-width="6"/>
    <rect x="339" y="340" width="30" height="36" rx="6" fill="none" stroke="url(#gGold)" stroke-width="6"/>
    <path d="M 246 358 H 270 M 354 358 H 370" stroke="url(#gGold)" stroke-width="4.6" stroke-linecap="round"/>
    <path d="M 224 462 Q 300 470 378 462" fill="none" stroke="#F2D7AE" stroke-opacity=".35" stroke-width="2" stroke-dasharray="6 6"/>
  `, { shadowRx: 118 });
}

function cepilloLimpiaMate() {
  return productFrame('#C99A4B', `
    <g transform="rotate(38 300 330)">
      <rect x="286" y="206" width="28" height="230" rx="14" fill="url(#gWoodV)"/>
      <rect x="290" y="218" width="7" height="196" rx="3.5" fill="#FFFFFF" fill-opacity=".28"/>
      <rect x="284" y="160" width="32" height="52" rx="8" fill="url(#gLeatherV)"/>
      <g stroke="#E4CE9C" stroke-width="5" stroke-linecap="round">
        <path d="M 290 164 V 118 M 298 164 V 110 M 306 164 V 114 M 313 164 V 122"/>
      </g>
      <g stroke="#C9AE78" stroke-width="2">
        <path d="M 294 162 V 122 M 302 162 V 116 M 310 162 V 122"/>
      </g>
    </g>
    <g transform="rotate(-18 420 430)">
      <path d="M 352 500 L 452 372 Q 470 350 492 366 Q 506 380 486 398 L 404 462 Q 420 478 442 470 Q 462 462 468 444 L 488 446 Q 480 486 444 498 Q 396 510 352 500 Z" fill="url(#gSilver)"/>
      <path d="M 360 494 L 458 372" fill="none" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
    </g>
    <ellipse cx="146" cy="236" rx="12" ry="6" transform="rotate(-30 146 236)" fill="#8AA052" fill-opacity=".8"/>
    <ellipse cx="470" cy="212" rx="12" ry="6" transform="rotate(24 470 212)" fill="#6E8A44" fill-opacity=".8"/>
  `, { shadowRx: 112 });
}

function comboRonda() {
  return productFrame('#C0643A', `
    <!-- tapa trasera de la caja -->
    <path d="M 172 220 Q 172 186 206 186 L 394 186 Q 428 186 428 220 L 420 340 L 180 340 Z" fill="url(#gKraft)" stroke="#8E6A3D" stroke-width="1.5"/>
    <path d="M 190 206 L 410 206 L 404 326 L 196 326 Z" fill="#5E4020" fill-opacity=".4"/>
    <!-- contenido: mate de calabaza -->
    <g>
      ${straw(240, 208, 286, 96, 'url(#gSilverH)', 11, 28, 1)}
      <path d="M 204 216 C 190 252, 194 322, 216 362 C 232 388, 264 388, 280 362 C 302 322, 306 252, 292 216 Z" fill="url(#gCalabaza)"/>
      <path d="M 216 240 C 208 272, 210 310, 224 338" fill="none" stroke="#F4D9B4" stroke-opacity=".32" stroke-width="6" stroke-linecap="round"/>
      <rect x="196" y="202" width="104" height="24" rx="11" fill="url(#gSilverH)"/>
      <ellipse cx="248" cy="204" rx="52" ry="10" fill="url(#gSilverH)"/>
      <ellipse cx="248" cy="205" rx="40" ry="6.5" fill="#34230F"/>
    </g>
    <!-- contenido: yerbera de acero -->
    <g>
      <rect x="326" y="236" width="66" height="160" rx="13" fill="url(#gSteel)"/>
      <path d="M 340 250 V 380" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
      <rect x="322" y="212" width="74" height="28" rx="10" fill="url(#gSteelV)"/>
      <ellipse cx="359" cy="210" rx="10" ry="6" fill="url(#gSilver)"/>
    </g>
    <!-- frente de la caja -->
    <path d="M 150 340 Q 150 320 170 320 L 430 320 Q 450 320 450 340 L 442 458 Q 441 474 424 474 L 176 474 Q 159 474 158 458 Z" fill="url(#gKraft)" stroke="#8E6A3D" stroke-width="1.5"/>
    <path d="M 158 352 Q 300 382 442 352" fill="none" stroke="#8E6A3D" stroke-opacity=".55" stroke-width="2"/>
    <rect x="150" y="336" width="300" height="12" fill="#E8D2AC" fill-opacity=".75"/>
    ${yerbaPile(300, 342, 236, 34, false)}
    <!-- bolsa de yerba y etiquetas -->
    <g>
      <rect x="270" y="352" width="88" height="104" rx="8" fill="#EAD9BA" stroke="#B7976A" stroke-width="1.5"/>
      <path d="M 282 352 Q 314 332 346 352" fill="none" stroke="#8E6A3D" stroke-width="5" stroke-linecap="round"/>
      <path d="M 288 390 H 340 M 288 404 H 328 M 288 418 H 334" stroke="#8E6A3D" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
      <path d="M 346 352 C 362 344, 372 354, 366 364 M 366 364 C 380 370, 378 384, 366 388" fill="none" stroke="#A8814A" stroke-width="3.2" stroke-linecap="round"/>
    </g>
    <rect x="222" y="392" width="50" height="56" rx="6" fill="#F5ECD9" transform="rotate(-6 247 420)"/>
    <path d="M 232 412 H 264 M 232 424 H 256" stroke="#8E6A3D" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" transform="rotate(-6 247 420)"/>
  `, { shadowRx: 150, shadowRy: 17 });
}

/* ============================================================
   HERO Y EDITORIAL
   ============================================================ */

function heroArt() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1020" width="1200" height="1020" role="img">
  <defs>
    ${DEFS}
    <radialGradient id="heroBg" cx="30%" cy="22%" r="95%">
      <stop offset="0" stop-color="#FDF9F1"/><stop offset=".55" stop-color="#F1E8D6"/><stop offset="1" stop-color="#DCCDB0"/>
    </radialGradient>
    <linearGradient id="heroCloth" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F7F1E4"/><stop offset=".55" stop-color="#EDE3CF"/><stop offset="1" stop-color="#D6C7AB"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="1020" fill="url(#heroBg)"/>
  <path d="M 300 880 L 300 470 A 300 300 0 0 1 900 470 L 900 880 Z" fill="#C0643A" fill-opacity=".13"/>
  <path d="M 300 880 L 300 470 A 300 300 0 0 1 900 470 L 900 880 Z" fill="none" stroke="#2E3A2C" stroke-opacity=".1" stroke-width="2"/>
  <path d="M 332 880 L 332 476 A 268 268 0 0 1 868 476 L 868 880 Z" fill="none" stroke="#2E3A2C" stroke-opacity=".05" stroke-width="1.5"/>
  <circle cx="238" cy="250" r="112" fill="url(#gSun)" fill-opacity=".55"/>
  <circle cx="238" cy="250" r="150" fill="none" stroke="#C0643A" stroke-opacity=".2" stroke-width="1.5"/>
  ${sprig(60, 120, 22, 1.5, '#2E3A2C', 0.3)}
  ${sprig(1140, 120, 158, 1.5, '#2E3A2C', 0.3)}
  ${sprig(1130, 560, 210, 1.2, '#2E3A2C', 0.22)}
  <!-- mesa -->
  <rect x="0" y="800" width="1200" height="220" fill="url(#gTable)"/>
  <rect x="0" y="800" width="1200" height="8" fill="#3A2916" fill-opacity=".3"/>
  <!-- saco de yerba -->
  <g>
    <path d="M 96 800 C 72 716, 86 620, 128 564 L 300 564 C 342 620, 356 716, 332 800 Z" fill="url(#gBurlap)"/>
    <g stroke="#7A6038" stroke-opacity=".32" stroke-width="1.6">
      <path d="M 126 572 C 134 640, 116 710, 132 792 M 162 566 C 170 640, 154 710, 168 796 M 200 562 C 206 640, 194 710, 204 798 M 238 562 C 242 640, 234 710, 240 798 M 276 566 C 280 640, 272 710, 278 796 M 308 578 C 312 640, 306 710, 310 790"/>
      <path d="M 102 610 Q 214 630 326 610 M 94 664 Q 214 686 336 664 M 92 720 Q 214 742 338 720 M 92 770 Q 214 790 336 770"/>
    </g>
    <path d="M 122 576 C 128 508, 172 476, 214 476 C 256 476, 300 508, 306 576 Z" fill="url(#gYerba)"/>
    <g>
      ${leaf(168, 540, 16, -28, '#C5D48D', 0.8, 5)}${leaf(208, 508, 17, 22, '#42591F', 0.7, 5)}
      ${leaf(252, 532, 16, -16, '#D7C08E', 0.9, 4)}${leaf(276, 560, 14, 34, '#42591F', 0.65, 4.4)}
      ${leaf(146, 566, 14, 14, '#D7C08E', 0.85, 4)}${leaf(214, 566, 17, -8, '#C5D48D', 0.85, 5)}
    </g>
    <rect x="112" y="548" width="204" height="46" rx="13" fill="#DCC597"/>
    <path d="M 124 562 H 304 M 124 578 H 304" stroke="#9A7C4E" stroke-opacity=".55" stroke-width="2.6"/>
  </g>
  <!-- termo verde -->
  <g>
    <path d="M 960 420 C 1024 420, 1030 590, 966 606" fill="none" stroke="#263323" stroke-width="20" stroke-linecap="round"/>
    <path d="M 960 426 C 1010 430, 1014 580, 966 600" fill="none" stroke="#7E9475" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
    <rect x="812" y="318" width="176" height="486" rx="34" fill="url(#gGreen)"/>
    <path d="M 842 356 V 764" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="12" stroke-linecap="round"/>
    <rect x="812" y="800" width="176" height="14" rx="7" fill="#111A0F" fill-opacity=".55"/>
    <rect x="822" y="268" width="156" height="58" rx="18" fill="url(#gBlack)"/>
    <path d="M 880 268 L 880 226 Q 880 214 896 212 Q 922 210 932 190 L 946 192 Q 938 222 914 228 Q 910 230 910 236 L 910 268 Z" fill="url(#gBlackV)"/>
    <path d="M 836 500 H 964" stroke="#0F170D" stroke-opacity=".4" stroke-width="4"/>
    <ellipse cx="900" cy="268" rx="78" ry="9" fill="#000000" fill-opacity=".22"/>
  </g>
  <!-- lienzo -->
  <path d="M 330 796 Q 610 764 1000 792 L 1080 900 Q 1010 926 930 906 Q 840 932 740 910 Q 640 934 540 908 Q 450 928 372 900 Q 342 906 318 878 Z" fill="url(#heroCloth)" stroke="#C7B89E" stroke-width="2"/>
  <path d="M 380 846 Q 640 812 1010 842" fill="none" stroke="#C9BBA1" stroke-width="1.6" stroke-opacity=".7"/>
  <!-- mate imperial -->
  <ellipse cx="642" cy="868" rx="180" ry="24" fill="#2A1B0D" fill-opacity=".24"/>
  <path d="M 624 520 L 756 252 Q 776 214 826 228" fill="none" stroke="url(#gSilverH)" stroke-width="17" stroke-linecap="round"/>
  <path d="M 624 520 L 756 252 Q 776 214 826 228" fill="none" stroke="#FFFFFF" stroke-opacity=".4" stroke-width="4" stroke-linecap="round" transform="translate(-3,-3)"/>
  <g stroke="#FFFFFF" stroke-opacity=".42" stroke-width="3.4">
    <path d="M 760 246 L 772 274 M 768 236 L 780 264 M 746 260 L 758 288 M 738 276 L 750 304 M 730 292 L 742 320"/>
  </g>
  <path d="M 736 222 Q 764 212 790 226 Q 774 258 742 254 Z" fill="url(#gSilver)"/>
  <path d="M 496 536 C 456 640, 470 772, 534 842 C 578 886, 706 886, 750 842 C 814 772, 828 640, 788 536 Z" fill="url(#gLeather)"/>
  <path d="M 642 742 V 856" stroke="#2E1A0A" stroke-opacity=".5" stroke-width="3" stroke-dasharray="8 9"/>
  <rect x="498" y="588" width="288" height="38" rx="14" fill="url(#gSilverH)"/>
  <rect x="484" y="742" width="316" height="48" rx="18" fill="url(#gSilverH)"/>
  <path d="M 500 760 H 784 M 500 770 H 784" stroke="#7C7464" stroke-opacity=".55" stroke-width="2.4"/>
  <circle cx="536" cy="765" r="8" fill="#8E8675" fill-opacity=".7"/>
  <circle cx="582" cy="765" r="8" fill="#8E8675" fill-opacity=".7"/>
  <circle cx="702" cy="765" r="8" fill="#8E8675" fill-opacity=".7"/>
  <circle cx="748" cy="765" r="8" fill="#8E8675" fill-opacity=".7"/>
  <path d="M 560 858 C 560 836 598 836 598 858 Z" fill="url(#gSilver)"/>
  <path d="M 686 858 C 686 836 724 836 724 858 Z" fill="url(#gSilver)"/>
  <path d="M 618 866 C 618 844 666 844 666 866 Z" fill="url(#gSilver)"/>
  <rect x="482" y="504" width="320" height="52" rx="24" fill="url(#gSilverH)"/>
  <ellipse cx="642" cy="508" rx="148" ry="26" fill="url(#gSilverH)"/>
  <ellipse cx="642" cy="510" rx="116" ry="16" fill="#2C1B0C"/>
  <path d="M 500 532 H 784" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="3"/>
  <path d="M 528 566 C 514 624, 518 692, 544 740" fill="none" stroke="#F2D5AE" stroke-opacity=".26" stroke-width="10" stroke-linecap="round"/>
  <!-- hojas sueltas -->
  ${leaf(402, 872, 20, -26, '#7C9444', 0.9, 7)}
  ${leaf(446, 896, 15, 20, '#5C7230', 0.85, 5.4)}
  ${leaf(872, 876, 19, 24, '#8AA052', 0.9, 7)}
  ${leaf(920, 900, 15, -14, '#6E8A44', 0.85, 5)}
  ${leaf(1018, 878, 16, 30, '#7C9444', 0.85, 5.6)}
  ${leaf(102, 900, 17, -18, '#8AA052', 0.85, 6)}
  ${leaf(158, 920, 13, 26, '#5C7230', 0.8, 4.6)}
  </svg>`;
}

function editorialArt() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="1000" height="1000" role="img">
  <defs>
    ${DEFS}
    <radialGradient id="edBg" cx="30%" cy="20%" r="95%">
      <stop offset="0" stop-color="#FDF9F1"/><stop offset=".55" stop-color="#F2E9D7"/><stop offset="1" stop-color="#DECFB3"/>
    </radialGradient>
  </defs>
  <rect width="1000" height="1000" fill="url(#edBg)"/>
  <circle cx="500" cy="420" r="330" fill="#C0643A" fill-opacity=".13"/>
  <circle cx="500" cy="420" r="330" fill="none" stroke="#2E3A2C" stroke-opacity=".09" stroke-width="2"/>
  <circle cx="500" cy="420" r="362" fill="none" stroke="#2E3A2C" stroke-opacity=".05" stroke-width="1.5"/>
  <circle cx="790" cy="190" r="86" fill="url(#gSun)" fill-opacity=".6"/>
  ${sprig(44, 100, 20, 1.35, '#2E3A2C', 0.3)}
  ${sprig(956, 100, 160, 1.35, '#2E3A2C', 0.3)}
  <!-- mesa -->
  <rect x="0" y="760" width="1000" height="240" fill="url(#gTable)"/>
  <rect x="0" y="760" width="1000" height="8" fill="#3A2916" fill-opacity=".3"/>
  <!-- saco de yerba -->
  <g>
    <path d="M 52 760 C 36 700, 46 634, 76 596 L 196 596 C 226 634, 236 700, 220 760 Z" fill="url(#gBurlap)"/>
    <g stroke="#7A6038" stroke-opacity=".32" stroke-width="1.4">
      <path d="M 78 604 C 84 656, 70 704, 82 752 M 110 598 C 116 654, 104 704, 114 756 M 146 598 C 150 654, 142 704, 148 756 M 182 600 C 186 654, 180 704, 186 754"/>
      <path d="M 58 636 Q 136 650 216 636 M 52 678 Q 136 694 222 678 M 50 720 Q 136 734 224 720"/>
    </g>
    <path d="M 72 606 C 78 556, 110 532, 140 532 C 170 532, 204 556, 210 606 Z" fill="url(#gYerba)"/>
    ${leaf(112, 574, 11, -28, '#C5D48D', 0.8, 3.6)}${leaf(142, 552, 12, 22, '#42591F', 0.7, 3.6)}
    ${leaf(170, 572, 11, -14, '#D7C08E', 0.9, 3)}${leaf(186, 592, 10, 30, '#42591F', 0.65, 3.2)}
    <rect x="66" y="588" width="144" height="32" rx="10" fill="#DCC597"/>
    <path d="M 74 598 H 202 M 74 610 H 202" stroke="#9A7C4E" stroke-opacity=".55" stroke-width="2"/>
  </g>
  <!-- termo -->
  <g>
    <path d="M 566 362 C 610 364, 612 470, 568 480" fill="none" stroke="#263323" stroke-width="14" stroke-linecap="round"/>
    <rect x="464" y="318" width="104" height="446" rx="24" fill="url(#gGreen)"/>
    <path d="M 484 346 V 736" stroke="#FFFFFF" stroke-opacity=".22" stroke-width="8" stroke-linecap="round"/>
    <rect x="464" y="760" width="104" height="10" rx="5" fill="#111A0F" fill-opacity=".55"/>
    <rect x="470" y="284" width="92" height="40" rx="13" fill="url(#gBlack)"/>
    <path d="M 508 284 L 508 254 Q 508 246 518 244 Q 534 242 540 228 L 550 230 Q 544 250 526 254 Q 524 256 524 260 L 524 284 Z" fill="url(#gBlackV)"/>
    <ellipse cx="516" cy="284" rx="46" ry="6" fill="#000000" fill-opacity=".22"/>
  </g>
  <!-- lienzo -->
  <path d="M 150 752 Q 500 722 850 752 L 900 872 Q 820 894 740 878 Q 660 900 580 882 Q 500 902 420 882 Q 340 898 270 878 Q 210 888 150 864 Z" fill="url(#gLinen)" stroke="#C7B89E" stroke-width="2"/>
  <path d="M 190 800 Q 500 772 860 802" fill="none" stroke="#C9BBA1" stroke-width="1.5" stroke-opacity=".7"/>
  <!-- mate 1: calabaza con alpaca -->
  <g>
    <ellipse cx="300" cy="806" rx="122" ry="17" fill="#2A1B0D" fill-opacity=".24"/>
    ${straw(296, 620, 356, 452, 'url(#gSilverH)', 12, 32, 1)}
    <path d="M 196 640 C 172 706, 178 790, 214 828 C 240 852, 360 852, 386 828 C 422 790, 428 706, 404 640 Z" fill="url(#gCalabaza)"/>
    <path d="M 222 676 C 210 726, 214 778, 236 808" fill="none" stroke="#F4D9B4" stroke-opacity=".32" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="246" cy="846" rx="16" ry="11" fill="url(#gSilver)"/>
    <ellipse cx="354" cy="846" rx="16" ry="11" fill="url(#gSilver)"/>
    <ellipse cx="300" cy="854" rx="18" ry="12" fill="url(#gSilver)"/>
    <rect x="188" y="622" width="224" height="36" rx="17" fill="url(#gSilverH)"/>
    <ellipse cx="300" cy="624" rx="108" ry="19" fill="url(#gSilverH)"/>
    <ellipse cx="300" cy="626" rx="86" ry="12" fill="#34230F"/>
    <path d="M 200 640 H 400" stroke="#FFFFFF" stroke-opacity=".5" stroke-width="2.4"/>
  </g>
  <!-- mate 2: algarrobo tallado -->
  <g>
    <ellipse cx="694" cy="806" rx="122" ry="17" fill="#2A1B0D" fill-opacity=".24"/>
    ${straw(704, 618, 646, 452, 'url(#gSilverH)', 12, 32, -1)}
    <path d="M 594 636 C 578 704, 582 780, 608 824 C 634 852, 754 852, 780 824 C 806 780, 810 704, 794 636 Z" fill="url(#gWood)"/>
    <path d="M 620 664 C 610 712, 614 764, 630 800 M 658 656 C 650 706, 654 760, 664 802 M 720 660 C 728 708, 724 762, 714 802 M 760 676 C 772 718, 766 768, 752 802" fill="none" stroke="#5E3D1E" stroke-opacity=".38" stroke-width="3" stroke-linecap="round"/>
    <path d="M 590 730 L 798 730 L 792 782 L 596 782 Z" fill="#7A5229" fill-opacity=".5"/>
    <path d="M 596 756 L 612 738 L 628 756 L 644 738 L 660 756 L 676 738 L 692 756 L 708 738 L 724 756 L 740 738 L 756 756 L 772 738 L 788 756" fill="none" stroke="#F3DFC0" stroke-opacity=".8" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="580" y="616" width="224" height="34" rx="16" fill="url(#gWoodV)"/>
    <ellipse cx="692" cy="618" rx="108" ry="19" fill="url(#gWoodV)"/>
    <ellipse cx="692" cy="620" rx="86" ry="12" fill="#3A2512"/>
    <path d="M 592 634 H 792" stroke="#F6E3C4" stroke-opacity=".35" stroke-width="2.4"/>
  </g>
  <!-- hojas -->
  ${leaf(452, 838, 19, -24, '#7C9444', 0.9, 6.6)}
  ${leaf(486, 860, 14, 20, '#5C7230', 0.85, 5)}
  ${leaf(540, 846, 18, 22, '#8AA052', 0.9, 6.4)}
  ${leaf(576, 866, 14, -16, '#6E8A44', 0.85, 5)}
  ${leaf(880, 842, 15, 26, '#7C9444', 0.88, 5.4)}
  ${leaf(824, 868, 13, -20, '#5C7230', 0.8, 4.6)}
  </svg>`;
}

/* ============================================================
   ESCRITURA
   ============================================================ */
const products = {
  'mate-calabaza-alpaca': mateCalabazaAlpaca,
  'mate-algarrobo-tallado': mateAlgarrobo,
  'mate-imperial-plata': mateImperialPlata,
  'mate-acero-doble-pared': mateAcero,
  'mate-camionero-cuero': mateCamionero,
  'mate-ceramica-oliva': mateCeramica,
  'bombilla-alpaca-pico-loro': () => bombilla({ kind: 'alpaca' }),
  'bombilla-acero-filtro': () => bombilla({ kind: 'acero' }),
  'bombilla-plata-trenzada': () => bombilla({ kind: 'plata' }),
  'termo-acero-verde': termoAcordeVerde,
  'termo-matero-negro': termoMateroNegro,
  'yerba-con-palo': yerbaConPalo,
  'yerba-despalillada': yerbaDespalillada,
  'matera-cuero': materaCuero,
  'set-yerbera-azucarera': setYerberaAzucarera,
  'bolso-matero-lona': bolsoLona,
  'cepillo-limpia-mate': cepilloLimpiaMate,
  'combo-ronda-completa': comboRonda,
};

let count = 0;
for (const [slug, fn] of Object.entries(products)) {
  writeFileSync(resolve(prodDir, `${slug}.svg`), remapSvg(fn()).trim() + '\n', 'utf8');
  count += 1;
}
writeFileSync(resolve(assetsDir, 'hero.svg'), remapSvg(heroArt()).trim() + '\n', 'utf8');
writeFileSync(resolve(assetsDir, 'editorial.svg'), remapSvg(editorialArt()).trim() + '\n', 'utf8');
console.log(`Listo: ${count} productos + hero.svg + editorial.svg`);
