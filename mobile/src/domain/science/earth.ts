import { horizonsAxis, originalPoint, published } from './measurements'
import { reference } from './sources'
import type { CelestialBody, VerifiedMagnitude } from './types'

const fact = (locator: string) => reference('nasa-earth-fact-sheet', locator)
const radius = published('km', originalPoint('6371.000', 'km', 7), 'Radio medio volumétrico',
  'Radio de una esfera con el mismo volumen que la Tierra.', fact('Bulk parameters / Volumetric mean radius'))
if (radius.reading.kind !== 'point') throw new TypeError('El radio terrestre debe ser puntual')

const diameter = {
  status: 'verified',
  unit: 'km',
  reading: { kind: 'point', value: radius.reading.value * 2 },
  definition: 'Diámetro medio equivalente',
  context: 'Diámetro de la esfera de volumen equivalente, derivado del radio medio volumétrico.',
  references: radius.references,
  derivation: { operation: 'double', input: 'radius', formula: 'D = 2 × R' },
} as const satisfies VerifiedMagnitude<'km'>

export const earth = {
  id: 'tierra',
  type: 'body',
  classification: 'planeta-rocoso',
  name: 'Tierra',
  description: {
    text: 'Tercer planeta desde el Sol. Sus océanos cubren cerca de siete décimas de la superficie y, bajo la corteza sólida, se extiende un manto rocoso que rodea el núcleo.',
    references: [reference('nasa-earth-facts', 'Formation / Structure / Surface')],
  },
  radius,
  diameter,
  mass: published('kg', originalPoint('5.9722', '10²⁴ kg', 5), 'Masa',
    'Masa total del planeta.', fact('Bulk parameters / Mass')),
  gravity: published('m/s²', originalPoint('9.820', 'm/s²', 4), 'Gravedad media superficial',
    'Valor medio de gravedad en la superficie según NASA Goddard.', fact('Bulk parameters / Surface gravity (mean)')),
  temperature: published('K', originalPoint('288', 'K', 3), 'Temperatura media',
    'Temperatura media indicada en el apartado de atmósfera terrestre.', fact('Terrestrial Atmosphere / Average temperature')),
  semimajorAxis: horizonsAxis('399', 'DE441', '1.496650145528626E+08'),
  orbitalPeriod: published('s', originalPoint('365.256', 'd', 6), 'Período orbital sideral',
    'Tiempo de una órbita alrededor del Sol respecto a las estrellas.', fact('Orbital parameters / Sidereal orbit period')),
  rotation: {
    ...published('s', originalPoint('23.9345', 'h', 6), 'Período de rotación sideral',
      'Tiempo de una vuelta sobre su eje respecto a las estrellas.', fact('Orbital parameters / Sidereal rotation period')),
    direction: 'direct',
  },
  obliquity: published('°', originalPoint('23.44', '°', 4), 'Oblicuidad respecto a la órbita',
    'Ángulo entre el eje de rotación y la perpendicular al plano orbital.', fact('Orbital parameters / Obliquity to orbit')),
  atmosphere: {
    text: 'En aire seco predominan el nitrógeno y el oxígeno. El contenido de vapor de agua varía.',
    references: [fact('Terrestrial Atmosphere / Atmospheric composition (by volume, dry air)')],
  },
} as const satisfies CelestialBody
