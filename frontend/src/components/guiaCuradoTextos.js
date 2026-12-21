// Textos originales de la guía de curado: no resumir, corregir ni reordenar.
//
// Cada paso: { texto, tiempo }. `tiempo` es opcional y se muestra como etiqueta
// de reposo; el texto del paso queda completo igual.
// `descripcion` también es opcional: si no está, no se muestra.
export const guias = [
  {
    id: 'calabaza',
    nombre: 'Mate de calabaza',
    imagen: '/guia/mate-calabaza.webp',
    // El mate está a la derecha de la foto: se recorta desde la izquierda.
    encuadre: '100% 50%',
    pasos: [
      {
        texto: 'Llená el mate con agua tibia y dejalo reposar media hora para que la calabaza se ablande.',
        tiempo: '30 minutos',
      },
      { texto: 'Raspá bien todo el interior con una cuchara.' },
      { texto: 'Agregá yerba nueva o usada hasta un centímetro por debajo de la virola y humedecer la yerba.' },
      { texto: 'Dejalo reposar durante 24 horas.', tiempo: '24 horas' },
      { texto: 'Vaciá el mate, raspá nuevamente las paredes y repetí el proceso con yerba húmeda dos o tres veces más.' },
    ],
  },
  {
    id: 'algarrobo',
    nombre: 'Mate de algarrobo',
    imagen: '/guia/mate-algarrobo.webp',
    encuadre: '50% 40%',
    pasos: [
      { texto: 'Recubrí todo el interior del mate con una materia grasa (por ejemplo, manteca) para impermeabilizarlo, sellar sus poros y evitar que la madera se raje.' },
      { texto: 'Dejalo reposar durante 6 horas.', tiempo: '6 horas' },
      { texto: 'Llenalo con yerba nueva y agregale agua caliente a temperatura de mate (nunca hirviendo).' },
      { texto: 'Volvé a dejarlo reposar durante 12 horas.', tiempo: '12 horas' },
      {
        texto: 'Repetir una vez más (solo con yerba): Quitá la yerba con una cuchara y repetí el paso anterior usando únicamente yerba nueva y agua caliente (sin volver a ponerle materia grasa), dejándolo reposar otras 12 horas.',
        tiempo: '12 horas',
      },
      { texto: 'Retirá la yerba y ya podés empezar a tomar mate' },
    ],
  },
];
