import { originalPoint, published } from './measurements'
import { reference } from './sources'
import type { CelestialBody, VerifiedMagnitude } from './types'

const fact = (locator: string) => reference('moon', locator)
const radius = published('km', originalPoint('1737.4', 'km', 5), 'Radio medio volumétrico',
  'Radio de una esfera con el mismo volumen que la Luna.', fact('Bulk parameters / Volumetric mean radius'))
if (radius.reading.kind !== 'point') throw new TypeError('El radio lunar debe ser puntual')

const diameter = {
  status: 'verified',
  unit: 'km',
  reading: { kind: 'point', value: radius.reading.value * 2 },
  definition: 'Diámetro medio equivalente',
  context: 'Diámetro de una esfera con el mismo volumen que la Luna.',
  references: radius.references,
  derivation: { operation: 'double', input: 'radius', formula: 'D = 2 × R' },
} as const satisfies VerifiedMagnitude<'km'>

export const moon = {
  id: 'luna',
  type: 'body',
  classification: 'satelite-natural',
  name: 'Luna',
  description: {
    text: 'La Luna es el satélite natural de la Tierra. Su giro sincronizado con la órbita hace que desde la Tierra veamos casi siempre el mismo hemisferio.',
    references: [reference('nasa-moon-facts', 'Orbit and Rotation')],
  },
  radius,
  diameter,
  mass: published('kg', originalPoint('0.07346', '10²⁴ kg', 4), 'Masa',
    'Masa total de la Luna.', fact('Bulk parameters / Mass')),
  gravity: published('m/s²', originalPoint('1.62', 'm/s²', 3), 'Gravedad superficial',
    'Gravedad de referencia en la superficie lunar.', fact('Bulk parameters / Surface gravity')),
  temperature: published('K', { unit: 'K', reading: { kind: 'interval', lower: 95, upper: 390 },
    literal: '95 K to 390 K', significantDigits: 2 }, 'Rango diurno en el ecuador',
    'Intervalo día-noche en el ecuador lunar. No representa una temperatura media global ni un nivel de presión.',
    fact('Lunar Atmosphere / Diurnal temperature range (equator)')),
  rotation: published('s', originalPoint('655.720', 'h', 6), 'Período de rotación sideral',
    'Una vuelta sobre su eje respecto a las estrellas.', fact('Orbital parameters / Sidereal rotation period')),
  orbitalPeriod: published('s', originalPoint('27.3217', 'd', 6), 'Período orbital respecto a la Tierra',
    'Una revolución de la Luna alrededor de la Tierra.', fact('Orbital parameters / Revolution period')),
} as const satisfies CelestialBody

