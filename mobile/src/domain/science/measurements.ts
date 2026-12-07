import type { Publication, Reference, Unit, VerifiedMagnitude } from './types'
import { normalizePublication } from './units'
import { reference } from './sources'

export function published<U extends Unit>(
  unit: U,
  original: Publication,
  definition: string,
  context: string,
  reference: Reference,
  options: {
    readonly approximate?: true
    readonly uncertainty?: { readonly lowerAmplitude: number; readonly upperAmplitude: number; readonly meaning: string; readonly original?: Publication }
    readonly orbitalFrame?: { readonly center: string; readonly frame: string; readonly epoch: string; readonly timeScale: string }
  } = {},
): Extract<VerifiedMagnitude<U>, { original: Publication }> {
  const normalized = normalizePublication(original)
  if (normalized.status !== 'normalized' || normalized.unit !== unit) {
    throw new RangeError(`No se puede normalizar ${definition} a ${unit}`)
  }
  return {
    status: 'verified', unit, original, reading: normalized.reading, definition, context,
    references: [reference], ...options,
  }
}

export function originalPoint(literal: string, unit: Publication['unit'], significantDigits: number): Publication {
  return { reading: { kind: 'point', value: Number(literal) }, unit, literal, significantDigits }
}

export function horizonsAxis(target: string, solution: string, literal: string) {
  return published('km', originalPoint(literal, 'km', 16), 'Semieje mayor heliocéntrico',
    'Semieje mayor de la órbita osculante geométrica en la época indicada.',
    reference('jpl-horizons', `Objetivo ${target} (${solution}), centro 500@10, ELEMENTS, TLIST 2451545.0, KM-S, columna A`),
    { orbitalFrame: { center: 'Centro del Sol (10)', frame: 'Eclíptica de J2000.0', epoch: 'JD 2451545.0', timeScale: 'TDB' } })
}
