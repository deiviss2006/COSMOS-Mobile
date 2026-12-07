import { ceres, pluto } from './dwarf-planets'
import { earth } from './earth'
import { jupiter, mars, mercury, neptune, saturn, uranus, venus } from './planets'
import { asteroidBelt, kuiperBelt } from './regions'
import { moon } from './moon'
import { sun } from './sun'
import type { CatalogEntry } from './types'

export { resolveSource } from './sources'

const entries: readonly CatalogEntry[] = Object.freeze([
  sun, mercury, venus, earth, moon, mars, jupiter, saturn, uranus, neptune,
  ceres, pluto, asteroidBelt, kuiperBelt,
])

export function listEntries(): readonly CatalogEntry[] {
  return entries
}

export function findEntry(id: string): CatalogEntry | undefined {
  return entries.find(entry => entry.id === id)
}

export function listByType(type: CatalogEntry['type']): readonly CatalogEntry[] {
  return entries.filter(entry => entry.type === type)
}

export function listByClassification(classification: CatalogEntry['classification']): readonly CatalogEntry[] {
  return entries.filter(entry => entry.classification === classification)
}

