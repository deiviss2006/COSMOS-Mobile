import { originalPoint, published } from './measurements'
import { reference } from './sources'
import type { CelestialBody } from './types'

const fact = (locator: string) => reference('sun', locator)

export const sun = {
  id: 'sol',
  type: 'body',
  classification: 'estrella',
  name: 'Sol',
  description: {
    text: 'El Sol es una estrella de tipo espectral G2 V. En su fotosfera predominan el hidrógeno y el helio, y la velocidad de rotación cambia con la latitud.',
    references: [fact('Bulk parameters / Spectral type; Solar Atmosphere / Photosphere Composition; Rotational and Orbital parameters / rotation footnote')],
  },
  radius: published('km', originalPoint('695700.', 'km', 6), 'Radio medio volumétrico',
    'Radio de la esfera de volumen equivalente.', fact('Bulk parameters / Volumetric mean radius')),
  mass: published('kg', originalPoint('1988400.', '10²⁴ kg', 7), 'Masa', 'Masa total del Sol.', fact('Bulk parameters / Mass')),
  temperature: published('K', originalPoint('5772', 'K', 4), 'Temperatura efectiva',
    'Temperatura radiativa efectiva; la ficha también distingue temperaturas a distintas alturas de la fotosfera.',
    fact('Solar Atmosphere / Effective temperature')),
  rotation: published('s', originalPoint('609.12', 'h', 5), 'Período de rotación sideral adoptado',
    'Período adoptado a 16° de latitud. El Sol tiene rotación diferencial y la tasa cambia con la latitud.',
    fact('Rotational and Orbital parameters / Sidereal rotation period and footnote')),
} as const satisfies CelestialBody
