import { published } from './measurements'
import { reference } from './sources'
import type { CelestialRegion } from './types'

const asteroids = reference('nasa-asteroids', 'Asteroid Classifications / Main Asteroid Belt')
const kuiper = reference('nasa-kuiper', 'Size and Distance / Inner, main region')

export const asteroidBelt = {
  id: 'cinturon-principal',
  type: 'region',
  classification: 'region',
  name: 'Cinturón principal de asteroides',
  representative: 'ceres',
  description: { text: 'Región del sistema solar interior donde orbitan la mayoría de los asteroides conocidos.', references: [asteroids] },
  location: { text: 'Entre las órbitas de Marte y Júpiter, alrededor del Sol.', references: [asteroids] },
  population: { text: 'Contiene asteroides de tamaños diversos y el planeta enano Ceres.', references: [asteroids, reference('nasa-ceres', 'Introduction')] },
} as const satisfies CelestialRegion

export const kuiperBelt = {
  id: 'cinturon-kuiper',
  type: 'region',
  classification: 'region',
  name: 'Cinturón de Kuiper',
  representative: 'pluton',
  description: { text: 'Región exterior del sistema solar con forma de disco grueso que comienza cerca de la órbita de Neptuno.', references: [kuiper] },
  location: { text: 'La región principal comienza cerca de la órbita de Neptuno y se extiende hacia el exterior.', references: [kuiper] },
  population: { text: 'Incluye cuerpos helados, entre ellos Plutón, y poblaciones con distintas distribuciones orbitales.',
    references: [reference('nasa-kuiper', 'Introduction / Structure and Characteristics / Pluto’s Place in the Kuiper Belt')] },
  extent: published('km', { unit: 'au', literal: 'about 30–around 50', significantDigits: 1,
    reading: { kind: 'interval', lower: 30, upper: 50 } },
  'Extensión de la región principal', 'Distancias aproximadas al Sol del borde interior y del fin de la región principal.',
  kuiper, { approximate: true }),
} as const satisfies CelestialRegion
