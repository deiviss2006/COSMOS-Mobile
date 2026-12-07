import { horizonsAxis, originalPoint, published } from './measurements'
import { reference } from './sources'
import type { CelestialBody } from './types'

const jpl = (locator: string) => reference('jpl-physical', `Dwarf Planet / ${locator}`)

export const ceres = {
  id: 'ceres',
  type: 'body',
  classification: 'planeta-enano',
  name: 'Ceres',
  description: {
    text: 'Ceres es un planeta enano del cinturón principal de asteroides. La misión Dawn lo estudió desde la órbita.',
    references: [reference('nasa-ceres', 'Introduction')],
  },
  radius: published('km', originalPoint('469.7', 'km', 4), 'Radio medio volumétrico',
    'Radio de una esfera con el mismo volumen que Ceres.', jpl('Ceres / Mean Radius')),
  mass: published('kg', originalPoint('938.416', '10¹⁸ kg', 6), 'Masa', 'Masa total de Ceres.',
    jpl('Ceres / Mass'), {
      uncertainty: {
        lowerAmplitude: 0.013 * 1e18, upperAmplitude: 0.013 * 1e18,
        original: originalPoint('0.013', '10¹⁸ kg', 2),
        meaning: 'Amplitud simétrica publicada por JPL para la masa.',
      },
    }),
  semimajorAxis: horizonsAxis('1;', 'JPL#48', '4.138619138911831E+08'),
  orbitalPeriod: published('s', originalPoint('1682', 'd', 4), 'Período orbital',
    'Duración aproximada de una vuelta alrededor del Sol, en días terrestres.',
    reference('nasa-ceres', 'Orbit and Rotation / 1,682 Earth days'), { approximate: true }),
  rotation: published('s', originalPoint('0.37809042', 'd', 8), 'Período de rotación sideral',
    'Tiempo de una vuelta sobre su eje respecto a las estrellas.', jpl('Ceres / Sidereal Rotation Period')),
  atmosphere: {
    text: 'Herschel detectó vapor de agua alrededor de Ceres. La señal varió durante las observaciones, que documentan un fenómeno variable.',
    references: [reference('esa-herschel', 'More information / MACH-11 and follow-up observations')],
  },
} as const satisfies CelestialBody

const plutoRotation = published('s', originalPoint('-6.3872', 'd', 5), 'Período de rotación sideral',
  'Tiempo de una vuelta sobre su eje respecto a las estrellas. El signo original indica rotación retrógrada.',
  jpl('Pluto / Sidereal Rotation Period'))

export const pluto = {
  id: 'pluton',
  type: 'body',
  classification: 'planeta-enano',
  name: 'Plutón',
  description: {
    text: 'Plutón es un planeta enano del cinturón de Kuiper. Sobre su superficie hay llanuras de nitrógeno congelado y montañas de hielo de agua.',
    references: [reference('nasa-pluto', 'Introduction / Surface')],
  },
  radius: published('km', originalPoint('1188.3', 'km', 5), 'Radio medio volumétrico',
    'Radio de una esfera con el mismo volumen que Plutón.', jpl('Pluto / Mean Radius'), {
      uncertainty: { lowerAmplitude: 1.6, upperAmplitude: 1.6,
        original: originalPoint('1.6', 'km', 2), meaning: 'Amplitud simétrica publicada por JPL para el radio.' },
    }),
  mass: published('kg', originalPoint('13024.6', '10¹⁸ kg', 6), 'Masa', 'Masa total de Plutón.',
    jpl('Pluto / Mass'), {
      uncertainty: { lowerAmplitude: 6e18, upperAmplitude: 6e18,
        original: originalPoint('6.0', '10¹⁸ kg', 2), meaning: 'Amplitud simétrica publicada por JPL para la masa.' },
    }),
  semimajorAxis: horizonsAxis('999', 'plu060_merged', '5.919776464668311E+09'),
  orbitalPeriod: published('s', originalPoint('90560', 'd', 4), 'Período orbital sideral',
    'Intervalo entre dos cruces por longitud heliocéntrica cero, del 24 de julio de 1820 al 2 de julio de 2068.',
    reference('pluto', 'Orbital parameters / Sidereal orbit period')),
  rotation: {
    ...plutoRotation,
    direction: 'retrograde',
    reading: { kind: 'point', value: Math.abs(Number('-6.3872')) * 86400 },
  },
  atmosphere: {
    text: 'Su atmósfera tenue contiene principalmente nitrógeno molecular, con metano y monóxido de carbono. Se expande al acercarse al Sol.',
    references: [reference('nasa-pluto', 'Atmosphere')],
  },
} as const satisfies CelestialBody
