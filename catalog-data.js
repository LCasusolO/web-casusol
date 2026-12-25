(() => {
  'use strict';

  /* Configura aquí tu número real, titular y rutas opcionales de tus códigos QR */
  const PAYMENT_CONFIG = {
    titular: 'Dina Ortega · Confecciones Casusol',
    yapeNumber: '977 837 393',
    plinNumber: '977 837 393',
    whatsappNumber: '51977837393',
    yapeQrSrc: '/assets/web/qr-yape.png',
    plinQrSrc: '/assets/web/qr-plin.png'
  };

  function formatPEN(amount) {
    const num = Number(amount) || 0;
    return `S/ ${num.toFixed(2)}`;
  }

  const SCHOOLS = [
    {
      id: '01_Maria_Reiche',
      name: 'I.E. 7070 · Dra. María Reiche',
      shortName: 'Dra. María Reiche',
      district: 'San Juan de Miraflores',
      level: 'Primaria y secundaria',
      unisex: false,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/01_Maria_Reiche/01_Maria_Reiche_Mujeres_Diario_Frente.webp'
    },
    {
      id: '02_Padre_Iluminato',
      name: 'Padre Iluminato',
      shortName: 'Padre Iluminato',
      district: 'San Juan de Miraflores',
      level: 'Inicial, primaria y secundaria',
      unisex: false,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/02_Padre_Iluminato/02_Padre_Iluminato_Mujeres_Diario_Frente.webp'
    },
    {
      id: '03_Julio_Cesar_Escobar',
      name: 'Julio César Escobar',
      shortName: 'Julio César Escobar',
      district: 'San Juan de Miraflores',
      level: 'Primaria y secundaria',
      unisex: false,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/03_Julio_Cesar_Escobar/03_Julio_Cesar_Escobar_Mujeres_Diario_Frente.webp'
    },
    {
      id: '04_Andres_Avelino_Caceres',
      name: 'I.E. 7063 · Andrés Avelino Cáceres',
      shortName: 'Andrés Avelino Cáceres',
      district: 'San Juan de Miraflores',
      level: 'Primaria y secundaria',
      unisex: true,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/04_Andres_Avelino_Caceres/04_Andres_Avelino_Caceres_Mujeres_Diario_Frente.webp'
    },
    {
      id: '05_Javier_Heraud',
      name: 'Javier Heraud',
      shortName: 'Javier Heraud',
      district: 'San Juan de Miraflores',
      level: 'Primaria y secundaria',
      unisex: false,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/05_Javier_Heraud/05_Javier_Heraud_Mujeres_Diario_Frente.webp'
    },
    {
      id: '06_RSM_College',
      name: 'RSM College · Rosa de Santa María',
      shortName: 'RSM College',
      district: 'San Juan de Miraflores',
      level: 'Primaria y secundaria',
      unisex: true,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/06_RSM_College/06_RSM_College_Mujeres_Diario_Frente.webp'
    },
    {
      id: '07_El_Carmen',
      name: 'I.E.I. 514 · El Carmen',
      shortName: 'I.E.I. El Carmen',
      district: 'San Juan de Miraflores',
      level: 'Inicial',
      unisex: true,
      sizes: ['2', '4', '6', '8', '10'],
      thumb: '/assets/catalogo/uniformes/07_El_Carmen/07_El_Carmen_Mujeres_Diario_Frente.webp'
    },
    {
      id: '08_Saco_Oliveros',
      name: 'Saco Oliveros',
      shortName: 'Saco Oliveros',
      district: 'San Juan de Miraflores',
      level: 'Primaria y secundaria',
      unisex: false,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/08_Saco_Oliveros/08_Saco_Oliveros_Mujeres_Diario_Frente.webp'
    },
    {
      id: '09_Leonard_Euler',
      name: 'Leonard Euler',
      shortName: 'Leonard Euler',
      district: 'San Juan de Miraflores',
      level: 'Primaria y secundaria',
      unisex: true,
      sizes: ['4', '6', '8', '10', '12', '14', '16', 'S', 'M', 'L'],
      thumb: '/assets/catalogo/uniformes/09_Leonard_Euler/09_Leonard_Euler_Mujeres_Diario_Frente.webp'
    }
  ];

  const UNIFORMES = [];
  const PIECE_OPTIONS = ['Conjunto completo', 'Solo prenda superior', 'Solo prenda inferior'];

  SCHOOLS.forEach((school) => {
    const base = `/assets/catalogo/uniformes/${school.id}/${school.id}`;
    const isInicial = school.id === '07_El_Carmen';
    const variants = school.unisex
      ? [{ code: 'Unisex', filePrefix: 'Mujeres' }]
      : [
          { code: 'Mujeres', filePrefix: 'Mujeres' },
          { code: 'Varones', filePrefix: 'Varones' }
        ];

    const uses = [
      { key: 'Diario', label: 'Diario' },
      { key: 'Educacion_Fisica', label: 'Educación física' }
    ];

    variants.forEach((variant) => {
      uses.forEach((use) => {
        const fullSetPrice = isInicial
          ? use.key === 'Diario' ? 95 : 105
          : use.key === 'Diario' ? 115 : 125;
        const piecePrices = isInicial
          ? {
              'Conjunto completo': fullSetPrice,
              'Solo prenda superior': 50,
              'Solo prenda inferior': 48
            }
          : {
              'Conjunto completo': fullSetPrice,
              'Solo prenda superior': 60,
              'Solo prenda inferior': 58
            };

        UNIFORMES.push({
          id: `unif-${school.id}-${variant.code.toLowerCase()}-${use.key.toLowerCase()}`,
          category: 'uniformes',
          schoolId: school.id,
          schoolName: school.name,
          name: `${school.shortName} · ${use.label}`,
          subtitle: `${variant.code} · ${school.level}`,
          variant: variant.code,
          use: use.label,
          aspect: 'portrait-tall',
          price: fullSetPrice,
          piecePrices,
          sizes: school.sizes,
          pieceOptions: PIECE_OPTIONS,
          customizationNote: 'Precios referenciales. Disponible con bordado de insignia escolar y ajuste de basta en tienda.',
          views: [
            { label: 'Frente', src: `${base}_${variant.filePrefix}_${use.key}_Frente.webp` },
            { label: 'Espalda', src: `${base}_${variant.filePrefix}_${use.key}_Espalda.webp` }
          ]
        });
      });
    });
  });

  const JACKET_INTERIOR_VIEWS = [
    { label: 'Interior con firmas', src: '/assets/catalogo/casacas/12-interior-firmas.webp' },
    { label: 'Bolsillo interior', src: '/assets/catalogo/casacas/13-bolsillo-firmas.webp' }
  ];

  const CASACAS = [
    { id: 'casaca-01', name: 'Varsity Marino y Blanco · B cursiva', palette: 'Azul marino y blanco', num: '01' },
    { id: 'casaca-02', name: 'Varsity Guinda y Gris · L', palette: 'Guinda y gris melange', num: '02' },
    { id: 'casaca-03', name: 'Varsity Azul Noche y Dorado · GA', palette: 'Azul noche y dorado', num: '03' },
    { id: 'casaca-04', name: 'Varsity Marino y Blanco · A', palette: 'Azul marino y blanco', num: '04' },
    { id: 'casaca-05', name: 'Casaca Azul Noche con Cierre · M', palette: 'Azul noche', num: '05' },
    { id: 'casaca-06', name: 'Varsity Gris y Marino · AN', palette: 'Gris melange y marino', num: '06' },
    { id: 'casaca-07', name: 'Varsity Guinda y Blanco', palette: 'Guinda y blanco', num: '07' },
    { id: 'casaca-08', name: 'Varsity Verde Botella y Blanco', palette: 'Verde botella y blanco', num: '08' },
    { id: 'casaca-09', name: 'Varsity Azul Rey y Blanco', palette: 'Azul rey y blanco', num: '09' },
    { id: 'casaca-10', name: 'Varsity Gris Antracita y Blanco', palette: 'Antracita y blanco', num: '10' },
    { id: 'casaca-11', name: 'Varsity Azul Noche y Dorado Clásico', palette: 'Azul noche y dorado', num: '11' }
  ].map((item) => ({
    id: item.id,
    category: 'casacas',
    name: item.name,
    subtitle: `${item.palette} · Personalizable`,
    aspect: 'square',
    price: 145,
    sizes: ['12', '14', '16', 'XS', 'S', 'M', 'L', 'XL'],
    pieceOptions: null,
    customizationNote: 'Precio referencial por unidad. Incluye opción de bordado de iniciales, año en espalda y forro interior con firmas del aula.',
    views: [
      { label: 'Frente', src: `/assets/catalogo/casacas/${item.num}-frente.webp` },
      { label: 'Espalda', src: `/assets/catalogo/casacas/${item.num}-espalda.webp` },
      ...JACKET_INTERIOR_VIEWS
    ]
  }));

  const POLERAS = [
    {
      id: 'polera-01',
      name: 'Polera Negra Doble Franja',
      palette: 'Negro con franjas blancas',
      num: '01',
      note: 'Precio referencial. Algodón franela grueso con capucha forrada y opción de inicial bordada en pecho.'
    },
    {
      id: 'polera-02',
      name: 'Polera Gris con Firmas',
      palette: 'Gris melange con estampado de promoción',
      num: '02',
      note: 'Precio referencial. Ideal para integrar los nombres o firmas de toda el aula en el diseño.'
    },
    {
      id: 'polera-03',
      name: 'Polera Roja con Lema',
      palette: 'Rojo intenso con detalle en espalda',
      num: '03',
      note: 'Precio referencial. Personalizable con lema de promoción, año y escudo del colegio.'
    }
  ].map((item) => ({
    id: item.id,
    category: 'poleras',
    name: item.name,
    subtitle: `${item.palette} · Personalizable`,
    aspect: 'square',
    price: 85,
    sizes: ['12', '14', '16', 'XS', 'S', 'M', 'L', 'XL'],
    pieceOptions: null,
    customizationNote: item.note,
    views: [
      { label: 'Frente', src: `/assets/catalogo/poleras/${item.num}-frente.webp` },
      { label: 'Espalda', src: `/assets/catalogo/poleras/${item.num}-espalda.webp` }
    ]
  }));

  const TERNOS = [
    {
      id: 'terno-01',
      name: 'Terno Azul Marino Clásico',
      subtitle: 'Modelo referencial · Alquiler completo',
      src: '/assets/catalogo/ternos/terno-azul-marino.webp',
      fullPrice: 130,
      basePrice: 105
    },
    {
      id: 'terno-02',
      name: 'Terno Negro Ceremonia Slim',
      subtitle: 'Modelo referencial · Alquiler completo',
      src: '/assets/catalogo/ternos/terno-negro-ceremonia.webp',
      fullPrice: 130,
      basePrice: 105
    },
    {
      id: 'terno-03',
      name: 'Terno Gris Grafito Graduación',
      subtitle: 'Modelo referencial · Alquiler completo',
      src: '/assets/catalogo/ternos/terno-gris-grafito.webp',
      fullPrice: 130,
      basePrice: 105
    },
    {
      id: 'terno-04',
      name: 'Smoking Azul Noche Etiqueta',
      subtitle: 'Modelo referencial · Alquiler completo',
      src: '/assets/catalogo/ternos/terno-smoking-etiqueta.webp',
      fullPrice: 160,
      basePrice: 135
    }
  ].map((item) => ({
    id: item.id,
    category: 'ternos',
    name: item.name,
    subtitle: item.subtitle,
    aspect: 'portrait-suit',
    price: item.fullPrice,
    piecePrices: {
      'Alquiler completo (saco, pantalón, camisa y corbata)': item.fullPrice,
      'Solo saco y pantalón': item.basePrice
    },
    sizes: ['36', '38', '40', '42', '44', '46'],
    pieceOptions: ['Alquiler completo (saco, pantalón, camisa y corbata)', 'Solo saco y pantalón'],
    simulated: true,
    customizationNote: 'Imagen y tarifa referenciales. Incluye prueba y ajuste en tienda sin costo adicional.',
    views: [{ label: 'Vista principal', src: item.src }]
  }));

  function getUnitPrice(product, option) {
    if (!product) return 0;
    if (product.piecePrices && option && product.piecePrices[option] != null) {
      return Number(product.piecePrices[option]);
    }
    return Number(product.price) || 0;
  }

  const SIZE_GUIDES = {
    uniformes: [
      ['2 / 4', 'Inicial', '92 a 108 cm'],
      ['6 / 8', '1.º a 3.º primaria', '110 a 128 cm'],
      ['10 / 12', '4.º a 6.º primaria', '130 a 148 cm'],
      ['14 / 16', '1.º a 3.º secundaria', '150 a 164 cm'],
      ['S / M / L', 'Juvenil y 4.º a 5.º sec.', '165 a 180 cm']
    ],
    casacas: [
      ['12 / 14 / 16', 'Juvenil', 'Pecho 84 a 94 cm'],
      ['XS / S', 'Ajuste entallado', 'Pecho 94 a 100 cm'],
      ['M / L', 'Ajuste regular', 'Pecho 102 a 112 cm'],
      ['XL', 'Ajuste amplio', 'Pecho 114 a 120 cm']
    ],
    poleras: [
      ['12 / 14 / 16', 'Juvenil', 'Pecho 86 a 96 cm'],
      ['XS / S', 'Ajuste entallado', 'Pecho 96 a 102 cm'],
      ['M / L', 'Ajuste regular', 'Pecho 104 a 114 cm'],
      ['XL', 'Ajuste amplio', 'Pecho 116 a 124 cm']
    ],
    ternos: [
      ['36 / 38', 'Talla S / XS', 'Pecho 90 a 96 cm'],
      ['40 / 42', 'Talla M', 'Pecho 98 a 104 cm'],
      ['44 / 46', 'Talla L / XL', 'Pecho 106 a 114 cm']
    ]
  };

  window.CASUSOL_CATALOG = {
    PAYMENT_CONFIG,
    formatPEN,
    getUnitPrice,
    SCHOOLS,
    UNIFORMES,
    CASACAS,
    POLERAS,
    TERNOS,
    SIZE_GUIDES,
    CATEGORIES: {
      uniformes: {
        label: 'Uniformes escolares',
        items: UNIFORMES,
        intro: 'Selecciona tu colegio, uso y talla. Cada uniforme muestra vista frontal y posterior.'
      },
      casacas: {
        label: 'Casacas de promoción',
        items: CASACAS,
        intro: 'Modelos confeccionados a pedido para promociones, con opción de forro interior con firmas.'
      },
      poleras: {
        label: 'Poleras de promoción',
        items: POLERAS,
        intro: 'Poleras en franela gruesa listas para personalizar con nombres, lemas o firmas del aula.'
      },
      ternos: {
        label: 'Alquiler de ternos',
        items: TERNOS,
        intro: 'Modelos referenciales de alquiler para graduaciones y ceremonias. La prueba y el ajuste se realizan en tienda.'
      }
    }
  };
})();
