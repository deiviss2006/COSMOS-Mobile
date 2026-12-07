import type { Reference, Source } from './types'

const accessedOn = '2026-12-01'
const goddard = (slug: string, title: string): Source => ({
  organization: 'NASA Goddard', title, accessedOn,
  url: `https://nssdc.gsfc.nasa.gov/planetary/factsheet/${slug}fact.html`,
})

export const sources = {
  'nasa-earth-fact-sheet': {
    organization: 'NASA Goddard',
    title: 'Earth Fact Sheet',
    url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html',
    accessedOn: '2026-12-01',
  },
  'nasa-earth-facts': {
    organization: 'NASA Science',
    title: 'Facts About Earth',
    url: 'https://science.nasa.gov/earth/facts/',
    accessedOn: '2026-12-01',
  },
  sun: goddard('sun', 'Sun Fact Sheet'),
  moon: { ...goddard('moon', 'Moon Fact Sheet'), accessedOn: '2026-12-03' },
  'nasa-moon-facts': { organization: 'NASA Science', title: 'Moon Facts', accessedOn: '2026-12-03',
    url: 'https://science.nasa.gov/moon/facts/' },
  mercury: goddard('mercury', 'Mercury Fact Sheet'),
  venus: goddard('venus', 'Venus Fact Sheet'),
  mars: goddard('mars', 'Mars Fact Sheet'),
  jupiter: goddard('jupiter', 'Jupiter Fact Sheet'),
  saturn: goddard('saturn', 'Saturn Fact Sheet'),
  uranus: goddard('uranus', 'Uranus Fact Sheet'),
  neptune: goddard('neptune', 'Neptune Fact Sheet'),
  pluto: goddard('pluto', 'Pluto Fact Sheet'),
  'nasa-ceres': {
    organization: 'NASA Science', title: 'Ceres Facts', accessedOn,
    url: 'https://science.nasa.gov/dwarf-planets/ceres/facts/',
  },
  'nasa-pluto': {
    organization: 'NASA Science', title: 'Pluto Facts', accessedOn,
    url: 'https://science.nasa.gov/dwarf-planets/pluto/facts/',
  },
  'nasa-asteroids': {
    organization: 'NASA Science', title: 'Asteroid Facts', accessedOn,
    url: 'https://science.nasa.gov/solar-system/asteroids/facts/',
  },
  'nasa-kuiper': {
    organization: 'NASA Science', title: 'Kuiper Belt Facts', accessedOn,
    url: 'https://science.nasa.gov/solar-system/kuiper-belt/facts/',
  },
  'esa-herschel': {
    organization: 'ESA', title: 'Herschel discovers water vapour around dwarf planet Ceres', accessedOn,
    url: 'https://www.esa.int/articles/about-us/directorates/science/herschel/herschel-discovers-water-vapour-around-dwarf-planet-ceres',
  },
  'jpl-physical': {
    organization: 'NASA JPL', title: 'Planetary Physical Parameters', accessedOn,
    url: 'https://ssd.jpl.nasa.gov/planets/phys_par.html',
  },
  'jpl-horizons': {
    organization: 'NASA JPL', title: 'Horizons System', accessedOn,
    url: 'https://ssd.jpl.nasa.gov/horizons/app.html',
  },
} as const satisfies Record<string, Source>

export function reference(sourceId: keyof typeof sources, locator: string): Reference {
  return { sourceId, locator }
}

export function resolveSource(reference: Reference): Source | undefined {
  return Object.hasOwn(sources, reference.sourceId) ? sources[reference.sourceId as keyof typeof sources] : undefined
}
