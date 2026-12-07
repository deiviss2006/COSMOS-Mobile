import type { OriginalUnit, PendingNormalization, Publication, Reading, Unit, VerifiedMagnitude } from './types'

const factors = {
  km: 1, au: 149_597_870.7, '10⁶ km': 1e6,
  kg: 1, '10¹⁸ kg': 1e18, '10²⁴ kg': 1e24,
  'm/s²': 1, K: 1, '°C': 1, s: 1, h: 3600, d: 86400, '°': 1, '%': 1,
} as const

const canonicalUnits = {
  km: 'km', au: 'km', '10⁶ km': 'km',
  kg: 'kg', '10¹⁸ kg': 'kg', '10²⁴ kg': 'kg',
  'm/s²': 'm/s²', K: 'K', '°C': 'K',
  s: 's', h: 's', d: 's', '°': '°', '%': '%',
} as const satisfies Record<Exclude<OriginalUnit, 'a'>, Unit>

export type DisplayUnit = Unit | 'au' | 'h' | 'd' | '°C'

function mapReading(reading: Reading, convert: (value: number) => number): Reading {
  return reading.kind === 'point'
    ? { kind: 'point', value: convert(reading.value) }
    : { kind: 'interval', lower: convert(reading.lower), upper: convert(reading.upper) }
}

export function normalizePublication(original: Publication) {
  if (original.unit === 'a') {
    if (!original.year) return { status: 'normalization-pending' } as const
    const { seconds } = original.year
    return { status: 'normalized', unit: 's', reading: mapReading(original.reading, value => value * seconds) } as const
  }

  const unit = original.unit
  const offset = unit === '°C' ? 273.15 : 0
  return {
    status: 'normalized',
    unit: canonicalUnits[unit],
    reading: mapReading(original.reading, value => value * factors[unit] + offset),
  } as const
}

export function convertReading(reading: Reading, from: Unit, to: DisplayUnit): Reading {
  if (canonicalUnits[to] !== from) throw new RangeError(`Unidades incompatibles: ${from} y ${to}`)
  const offset = to === '°C' ? 273.15 : 0
  return mapReading(reading, value => (value - offset) / factors[to])
}

export function convertUncertainty(amplitude: number, from: Unit, to: DisplayUnit): number {
  if (canonicalUnits[to] !== from) throw new RangeError(`Unidades incompatibles: ${from} y ${to}`)
  return amplitude / factors[to]
}

function displayReading(
  reading: Reading,
  unit: DisplayUnit | 'a',
  format: (value: number, upper: boolean) => string,
  approximate: boolean,
): string {
  const symbol = unit === 'a' ? 'años' : unit
  const value = (amount: number, upper = false) => `${approximate ? '≈ ' : ''}${format(amount, upper)}${unit === '°' ? '' : ' '}${symbol}`
  return reading.kind === 'point' ? value(reading.value) : `${value(reading.lower)} – ${value(reading.upper, true)}`
}

export function formatMagnitude(magnitude: VerifiedMagnitude<Unit>, to?: DisplayUnit, inputPrecision?: number): string {
  const unit = to ?? magnitude.unit
  const precision = 'original' in magnitude ? magnitude.original.significantDigits : inputPrecision
  if (precision === undefined) throw new RangeError('La derivación requiere la precisión de su entrada')
  const original = 'original' in magnitude ? magnitude.original : undefined
  const reading = convertReading(magnitude.reading, magnitude.unit, unit)
  const temperatureOffset = (unit === '°C' && original?.unit === 'K')
    || (unit === 'K' && original?.unit === '°C')
  const formatter = new Intl.NumberFormat('es', {
    notation: unit === 'kg' ? 'scientific' : 'standard',
    minimumSignificantDigits: precision,
    maximumSignificantDigits: precision,
  })
  const format = (value: number, upper: boolean) => {
    if (!temperatureOffset) return formatter.format(value)
    const source = original.reading
    const amount = source.kind === 'point' ? source.value : upper ? source.upper : source.lower
    const decimalPlaces = amount === 0 ? 0 : precision - 1 - Math.floor(Math.log10(Math.abs(amount)))
    const digits = Math.max(0, decimalPlaces)
    const scale = 10 ** Math.max(0, -decimalPlaces)
    const rounded = scale === 1 ? value : Math.sign(value) * Math.round(Math.abs(value) / scale) * scale
    return new Intl.NumberFormat('es', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(rounded)
  }
  return displayReading(reading, unit, format, Boolean(magnitude.approximate || temperatureOffset))
}

export function formatPendingPeriod(period: PendingNormalization): string {
  const precision = period.original.significantDigits
  const formatter = new Intl.NumberFormat('es', {
    minimumSignificantDigits: precision,
    maximumSignificantDigits: precision,
  })
  return displayReading(period.original.reading, 'a', formatter.format, Boolean(period.approximate))
}
