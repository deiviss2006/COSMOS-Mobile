const systemScope = 'Solar System Scope / INOVE';
const ccBy = 'CC BY 4.0 · atribución a Solar System Scope / INOVE; derivado WebP de COSMOS.';
const attributed = (credit: string, origin: string, terms: string) => ({
  author: credit,
  origin,
  terms,
});

export const resources = [
  {
    id: 'earth',
    source: require('../../assets/tierra.webp'),
    title: 'Retrato de la Tierra',
    author: 'COSMOS · NASA Earth Observatory / Goddard',
    origin: 'COSMOS Web · Blue Marble y Black Marble',
    terms: 'Imágenes NASA con atribución a sus autores. Composición e iluminación artística de COSMOS.',
  },
  {
    id: 'mission',
    source: require('../../assets/icon.png'),
    title: 'Insignia de misión',
    author: 'COSMOS',
    origin: 'COSMOS Web · mission-icon.svg',
    terms: 'Recurso de identidad del proyecto COSMOS. Adaptado de SVG a PNG para Android.',
  },
  {
    id: 'texture-sun',
    source: require('../../assets/planets/sun-map.webp'),
    title: 'Textura del Sol',
    ...attributed(systemScope, 'COSMOS Web · sun-map.webp', ccBy),
  },
  {
    id: 'texture-mercury',
    source: require('../../assets/planets/mercury-map.webp'),
    title: 'Textura de Mercurio',
    ...attributed(systemScope, 'COSMOS Web · mercury-map.webp', ccBy),
  },
  {
    id: 'texture-venus',
    source: require('../../assets/planets/venus-map.webp'),
    title: 'Textura de Venus',
    ...attributed(systemScope, 'COSMOS Web · venus-map.webp', ccBy),
  },
  {
    id: 'texture-earth',
    source: require('../../assets/planets/earth-surface-2048.webp'),
    title: 'Superficie terrestre',
    ...attributed(
      'NASA Earth Observatory / Goddard Space Flight Center · Reto Stöckli',
      'Blue Marble: Next Generation · variante WebP derivada por COSMOS',
      'Material NASA Earth Science con atribución. Variante equirectangular de 2048 × 1024.',
    ),
  },
  {
    id: 'texture-moon',
    source: require('../../assets/planets/moon-surface.jpg'),
    title: 'Superficie lunar',
    ...attributed(
      'NASA GSFC Scientific Visualization Studio / Ernie Wright · LRO/LROC',
      'CGI Moon Kit 4720 · mapa de color NASA',
      'Material NASA con atribución. Se usa como superficie ilustrativa, con iluminación artística.',
    ),
  },
  {
    id: 'texture-mars',
    source: require('../../assets/planets/mars-map.webp'),
    title: 'Textura de Marte',
    ...attributed(systemScope, 'COSMOS Web · mars-map.webp', ccBy),
  },
  {
    id: 'texture-jupiter',
    source: require('../../assets/planets/jupiter-outer.jpg'),
    title: 'Textura de Júpiter',
    ...attributed(systemScope, 'COSMOS Web · jupiter-outer.jpg', 'CC BY 4.0 · textura Solar System Scope / INOVE; iluminación de COSMOS.'),
  },
  {
    id: 'texture-saturn',
    source: require('../../assets/planets/saturn-outer.jpg'),
    title: 'Textura de Saturno',
    ...attributed(systemScope, 'COSMOS Web · saturn-outer.jpg', 'CC BY 4.0 · textura Solar System Scope / INOVE; iluminación de COSMOS.'),
  },
  {
    id: 'texture-uranus',
    source: require('../../assets/planets/uranus-outer.jpg'),
    title: 'Textura de Urano',
    ...attributed(systemScope, 'COSMOS Web · uranus-outer.jpg', 'CC BY 4.0 · textura Solar System Scope / INOVE; paleta y atmósfera de COSMOS.'),
  },
  {
    id: 'texture-neptune',
    source: require('../../assets/planets/neptune-outer.jpg'),
    title: 'Textura de Neptuno',
    ...attributed(systemScope, 'COSMOS Web · neptune-outer.jpg', 'CC BY 4.0 · textura Solar System Scope / INOVE; paleta y atmósfera de COSMOS.'),
  },
  {
    id: 'texture-ceres',
    source: require('../../assets/planets/ceres-outer.jpg'),
    title: 'Superficie de Ceres',
    ...attributed(
      'NASA/JPL-Caltech/UCLA/MPS/DLR/IDA',
      'Dawn · PIA19063 · mapa de color mejorado',
      'Imagen NASA con atribución; presentación con saturación atenuada. Los colores no son mediciones.',
    ),
  },
  {
    id: 'texture-pluto',
    source: require('../../assets/planets/pluto-outer.jpg'),
    title: 'Superficie de Plutón',
    ...attributed(
      'NASA/JHUAPL/SwRI',
      'New Horizons · PIA19956 · mapa de color extendido',
      'Imagen NASA con atribución; los colores se atenúan en la presentación.',
    ),
  },
] as const;

const textureIds: Record<string, string> = {
  sol: 'texture-sun',
  mercurio: 'texture-mercury',
  venus: 'texture-venus',
  tierra: 'texture-earth',
  luna: 'texture-moon',
  marte: 'texture-mars',
  jupiter: 'texture-jupiter',
  saturno: 'texture-saturn',
  urano: 'texture-uranus',
  neptuno: 'texture-neptune',
  ceres: 'texture-ceres',
  pluton: 'texture-pluto',
};

export function resourceById(id: string) {
  return resources.find(resource => resource.id === id);
}

export function textureByBodyId(id: string) {
  const resourceId = textureIds[id];
  return resourceId ? resourceById(resourceId) : undefined;
}
