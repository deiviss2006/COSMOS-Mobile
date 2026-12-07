import { horizonsAxis, originalPoint, published } from './measurements'
import { reference } from './sources'
import type { BodyClassification, BodyId, CelestialBody, Publication, Rotation } from './types'

type PlanetSource = 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune'
type Measurement = readonly [literal: string, significantDigits: number]
type WithUncertainty = readonly [literal: string, significantDigits: number, uncertainty: string]

function jplPhysical(name: string, radius: WithUncertainty, mass: WithUncertainty) {
  const measure = <U extends 'km' | 'kg'>(
    unit: U, sourceUnit: Publication['unit'], [value, precision, uncertainty]: WithUncertainty,
    column: string, definition: string, context: string, factor: number,
  ) => published(unit, originalPoint(value, sourceUnit, precision), definition, context,
    reference('jpl-physical', `${name} / ${column}`), {
      uncertainty: {
        lowerAmplitude: Number(uncertainty) * factor,
        upperAmplitude: Number(uncertainty) * factor,
        meaning: 'Amplitud simétrica publicada por JPL para el parámetro.',
        original: originalPoint(uncertainty, sourceUnit, uncertainty.replace(/^0[.0]*/, '').replace('.', '').length),
      },
    })
  return {
    radius: measure('km', 'km', radius, 'Mean Radius', 'Radio medio volumétrico',
      'Radio de una esfera con el mismo volumen que el planeta.', 1),
    mass: measure('kg', '10²⁴ kg', mass, 'Mass', 'Masa', 'Masa total del planeta.', 1e24),
  }
}

interface Planet {
  id: BodyId
  name: string
  source: PlanetSource
  englishName: string
  description: string
  descriptionLocator: string
  radius: WithUncertainty
  mass: WithUncertainty
  axis: Parameters<typeof horizonsAxis>
  year: Measurement
  rotation: Measurement
  rotationContext: string
  gravity: Measurement
  temperature: Measurement
  temperatureSection: string
}

function base(data: Planet) {
  const fact = (locator: string) => reference(data.source, locator)
  const original = originalPoint(data.rotation[0], 'h', data.rotation[1])
  const period = published('s', original, 'Período de rotación sideral', data.rotationContext,
    fact('Orbital parameters / Sidereal rotation period'))
  const direction = data.rotation[0].startsWith('-') ? 'retrograde' : 'direct'
  const rotation: Rotation = {
    ...period, direction,
    reading: { kind: 'point', value: Math.abs(Number(original.literal)) * 3600 },
  }
  return {
    id: data.id,
    type: 'body' as const,
    name: data.name,
    description: { text: data.description, references: [fact(data.descriptionLocator)] as const },
    ...jplPhysical(data.englishName, data.radius, data.mass),
    semimajorAxis: horizonsAxis(...data.axis),
    orbitalPeriod: published('s', originalPoint(data.year[0], 'd', data.year[1]), 'Período orbital sideral',
      'Tiempo de una órbita alrededor del Sol respecto a las estrellas.', fact('Orbital parameters / Sidereal orbit period')),
    rotation,
  }
}

function rocky(data: Planet & {
  obliquity: Measurement
  atmosphere: string
  atmosphereRow: string
  temperatureContext: string
  approximate?: true
}): CelestialBody {
  const fact = (locator: string) => reference(data.source, locator)
  return {
    ...base(data),
    classification: 'planeta-rocoso',
    gravity: published('m/s²', originalPoint(data.gravity[0], 'm/s²', data.gravity[1]), 'Gravedad media superficial',
      'Gravedad calculada con el radio medio volumétrico, sin aceleración centrífuga.',
      fact('Bulk parameters / Surface gravity (mean)')),
    obliquity: published('°', originalPoint(data.obliquity[0], '°', data.obliquity[1]), 'Oblicuidad respecto a la órbita',
      'Ángulo entre el eje de rotación y la perpendicular al plano orbital.', fact('Orbital parameters / Obliquity to orbit')),
    temperature: published('K', originalPoint(data.temperature[0], 'K', data.temperature[1]), 'Temperatura media',
      data.temperatureContext, fact(`${data.temperatureSection} / Average temperature`), { approximate: data.approximate }),
    atmosphere: { text: data.atmosphere, references: [fact(`${data.temperatureSection} / ${data.atmosphereRow}`)] },
  }
}

function giant(data: Planet & {
  classification: Extract<BodyClassification, 'gigante-gaseoso' | 'gigante-helado'>
}): CelestialBody {
  const fact = (locator: string) => reference(data.source, locator)
  return {
    ...base(data),
    classification: data.classification,
    gravity: published('m/s²', originalPoint(data.gravity[0], 'm/s²', data.gravity[1]), 'Gravedad media a 1 bar',
      'Gravedad calculada con el radio medio volumétrico del nivel de 1 bar, sin aceleración centrífuga.',
      fact('Bulk parameters / Gravity (mean, 1 bar)')),
    temperature: published('K', originalPoint(data.temperature[0], 'K', data.temperature[1]), 'Temperatura a 1 bar',
      'Temperatura en el nivel atmosférico de presión de 1 bar.', fact(`${data.temperatureSection} / Temperature at 1 bar`)),
  }
}

const sidereal = 'Tiempo de una vuelta sobre su eje respecto a las estrellas.'

export const mercury = rocky({
  id: 'mercurio', name: 'Mercurio', englishName: 'Mercury', source: 'mercury',
  description: 'Mercurio recorre una órbita elíptica cercana al Sol. Su exosfera es tan tenue que el entorno de la superficie se aproxima al vacío.',
  descriptionLocator: 'Orbital parameters / Perihelion and aphelion; Mercury Atmosphere (Exosphere)',
  radius: ['2439.4', 5, '0.1'], mass: ['0.330103', 6, '0.000021'],
  axis: ['199', 'DE441', '5.790906829452708E+07'], year: ['87.969', 5],
  rotation: ['1407.6', 5], rotationContext: sidereal,
  gravity: ['3.70', 3], obliquity: ['0.034', 2], temperature: ['440', 2],
  temperatureSection: 'Mercury Atmosphere (Exosphere)',
  temperatureContext: 'Media de referencia de la ficha; el lado iluminado presenta temperaturas más altas.',
  atmosphere: 'Exosfera ligada a la superficie. La abundancia de algunas especies varía con el lugar y la hora local.',
  atmosphereRow: 'Atmospheric composition / explanatory note',
})

export const venus = rocky({
  id: 'venus', name: 'Venus', englishName: 'Venus', source: 'venus',
  description: 'Venus gira en sentido retrógrado y su envoltura densa contiene principalmente dióxido de carbono.',
  descriptionLocator: 'Orbital parameters / Sidereal rotation period; Venus Atmosphere / Atmospheric composition',
  radius: ['6051.8', 5, '1.0'], mass: ['4.86731', 6, '0.00023'],
  axis: ['299', 'DE441', '1.082081681709291E+08'], year: ['224.701', 6],
  rotation: ['-5832.6', 5], rotationContext: `${sidereal} El signo original indica rotación retrógrada.`,
  gravity: ['8.87', 3], obliquity: ['177.36', 5], temperature: ['737', 3],
  temperatureSection: 'Venus Atmosphere', temperatureContext: 'Media de referencia de la atmósfera cercana a la superficie.',
  atmosphere: 'El dióxido de carbono domina la mezcla gaseosa cercana al suelo, seguido del nitrógeno.',
  atmosphereRow: 'Atmospheric composition (near surface, by volume)',
})

export const mars = rocky({
  id: 'marte', name: 'Marte', englishName: 'Mars', source: 'mars',
  description: 'Marte gira sobre su eje en poco más de un día terrestre. Su atmósfera tenue varía con las estaciones y en ella se producen tormentas de polvo.',
  descriptionLocator: 'Orbital parameters / Sidereal rotation period; Martian Atmosphere / Surface pressure and wind speeds',
  radius: ['3389.50', 6, '0.2'], mass: ['0.641691', 6, '0.000030'],
  axis: ['499', 'mar099', '2.279391329739321E+08'], year: ['686.980', 6],
  rotation: ['24.6229', 6], rotationContext: sidereal,
  gravity: ['3.73', 3], obliquity: ['25.19', 4], temperature: ['214', 3], approximate: true,
  temperatureSection: 'Martian Atmosphere', temperatureContext: 'Media aproximada indicada en el apartado de atmósfera marciana.',
  atmosphere: 'El dióxido de carbono es el componente principal por volumen, seguido del nitrógeno y el argón.',
  atmosphereRow: 'Atmospheric composition (by volume)',
})

export const jupiter = giant({
  id: 'jupiter', name: 'Júpiter', englishName: 'Jupiter', source: 'jupiter', classification: 'gigante-gaseoso',
  description: 'En la atmósfera de Júpiter predomina el hidrógeno molecular. Los vientos varían entre las latitudes bajas y las más alejadas del ecuador.',
  descriptionLocator: 'Jovian Atmosphere / Winds and atmospheric composition',
  radius: ['69911', 5, '6'], mass: ['1898.125', 7, '0.088'],
  axis: ['599', 'jup365_merged', '7.785576156961257E+08'], year: ['4332.589', 7],
  rotation: ['9.9250', 5], rotationContext: 'Período sideral adoptado por el Sistema III (1965.0).',
  gravity: ['25.92', 4], temperature: ['165', 3], temperatureSection: 'Jovian Atmosphere',
})

export const saturn = giant({
  id: 'saturno', name: 'Saturno', englishName: 'Saturn', source: 'saturn', classification: 'gigante-gaseoso',
  description: 'Saturno está rodeado por un sistema de anillos y su atmósfera está dominada por hidrógeno molecular.',
  descriptionLocator: 'Bulk parameters / Planetary ring system; Saturnian Atmosphere / Atmospheric composition',
  radius: ['58232', 5, '6'], mass: ['568.317', 6, '0.026'],
  axis: ['699', 'sat441l', '1.433436205589770E+09'], year: ['10755.699', 8],
  rotation: ['10.656', 5], rotationContext: 'Período sideral convencional de las coordenadas del Sistema III de Saturno.',
  gravity: ['11.19', 4], temperature: ['134', 3], temperatureSection: 'Saturnian Atmosphere',
})

export const uranus = giant({
  id: 'urano', name: 'Urano', englishName: 'Uranus', source: 'uranus', classification: 'gigante-helado',
  description: 'Urano rota en sentido retrógrado con el eje casi paralelo al plano de su órbita. Su atmósfera contiene hidrógeno, helio y metano.',
  descriptionLocator: 'Orbital parameters / Obliquity to orbit; Uranian Atmosphere / Atmospheric composition',
  radius: ['25362', 5, '7'], mass: ['86.8099', 6, '0.0040'],
  axis: ['799', 'ura184_merged', '2.876789143328435E+09'], year: ['30685.400', 8],
  rotation: ['-17.24', 4], rotationContext: 'Período sideral de las coordenadas magnéticas determinadas por Voyager 2. El signo indica rotación retrógrada.',
  gravity: ['9.01', 3], temperature: ['76', 2], temperatureSection: 'Uranian Atmosphere',
})

export const neptune = giant({
  id: 'neptuno', name: 'Neptuno', englishName: 'Neptune', source: 'neptune', classification: 'gigante-helado',
  description: 'En Neptuno, el hidrógeno y el helio dominan una atmósfera que también contiene metano. Goddard registra velocidades de viento elevadas.',
  descriptionLocator: 'Neptunian Atmosphere / Wind speeds and atmospheric composition',
  radius: ['24622', 5, '19'], mass: ['102.4092', 7, '0.0048'],
  axis: ['899', 'nep098_merged', '4.501986736248356E+09'], year: ['60189.018', 8],
  rotation: ['16.11', 4], rotationContext: 'Período sideral de las coordenadas magnéticas determinadas por Voyager 2.',
  gravity: ['11.27', 4], temperature: ['72', 2], temperatureSection: 'Neptunian Atmosphere',
})
