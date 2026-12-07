export type BodyClassification = 'estrella' | 'planeta-rocoso' | 'gigante-gaseoso'
  | 'gigante-helado' | 'planeta-enano' | 'satelite-natural'

export type BodyId = 'sol' | 'mercurio' | 'venus' | 'tierra' | 'marte' | 'jupiter'
  | 'saturno' | 'urano' | 'neptuno' | 'ceres' | 'pluton' | 'luna'
export type RegionId = 'cinturon-principal' | 'cinturon-kuiper'

export interface Source {
  readonly organization: string
  readonly title: string
  readonly url: string
  readonly accessedOn: string
}

export interface Reference {
  readonly sourceId: string
  readonly locator: string
}

export interface SourcedText {
  readonly text: string
  readonly references: readonly [Reference, ...Reference[]]
}

export interface Point {
  readonly kind: 'point'
  readonly value: number
}

export interface Interval {
  readonly kind: 'interval'
  readonly lower: number
  readonly upper: number
}

export type Reading = Point | Interval
export type Unit = 'km' | 'kg' | 'm/s²' | 'K' | 's' | '°' | '%'
export type OriginalUnit = Unit | 'au' | 'h' | 'd' | 'a' | '°C' | '10⁶ km' | '10¹⁸ kg' | '10²⁴ kg'

export interface Publication {
  readonly reading: Reading
  readonly unit: OriginalUnit
  readonly significantDigits: number
  readonly literal: string
  readonly year?: { readonly convention: string; readonly seconds: number }
}

interface MagnitudeContext {
  readonly definition: string
  readonly context: string
  readonly references: readonly [Reference, ...Reference[]]
  readonly approximate?: true
  readonly percentageBasis?: string
  readonly orbitalFrame?: {
    readonly center: string
    readonly frame: string
    readonly epoch: string
    readonly timeScale: string
  }
}

interface PublishedMagnitude extends MagnitudeContext {
  readonly original: Publication
  readonly uncertainty?: {
    readonly lowerAmplitude: number
    readonly upperAmplitude: number
    readonly meaning: string
    readonly original?: Publication
  }
}

export type VerifiedMagnitude<U extends Unit> = {
  readonly status: 'verified'
  readonly unit: U
  readonly reading: Reading
} & (PublishedMagnitude | (MagnitudeContext & {
  readonly derivation: {
    readonly operation: 'double'
    readonly input: 'radius'
    readonly formula: string
  }
}))

export interface PendingNormalization extends MagnitudeContext {
  readonly status: 'normalization-pending'
  readonly original: Publication & { readonly unit: 'a' }
  readonly reason: string
}

export interface UnverifiedMagnitude {
  readonly status: 'unverified'
  readonly reason: string
  readonly reviewed: readonly [Reference, ...Reference[]]
}

export type Magnitude<U extends Unit> = VerifiedMagnitude<U> | UnverifiedMagnitude
export type Period = Magnitude<'s'> | PendingNormalization
export type Rotation = Period & { readonly direction?: 'direct' | 'retrograde' }

interface Identity<Id> {
  readonly id: Id
  readonly name: string
  readonly description: SourcedText
}

interface Body extends Identity<BodyId> {
  readonly type: 'body'
  readonly radius: Magnitude<'km'>
  readonly mass: Magnitude<'kg'>
  readonly rotation: Rotation
  readonly composition?: SourcedText
  readonly atmosphere?: SourcedText
  readonly diameter?: Magnitude<'km'>
}

interface OrbitingBody extends Body {
  readonly semimajorAxis: Magnitude<'km'>
  readonly orbitalPeriod: Period
}

export type CelestialBody =
  | (Body & {
    readonly classification: 'estrella'
    readonly temperature: Magnitude<'K'>
    readonly differentialRotation?: readonly Rotation[]
  })
  | (OrbitingBody & {
    readonly classification: 'planeta-rocoso'
    readonly gravity: Magnitude<'m/s²'>
    readonly obliquity: Magnitude<'°'>
    readonly temperature?: Magnitude<'K'>
  })
  | (OrbitingBody & {
    readonly classification: 'gigante-gaseoso' | 'gigante-helado'
    readonly gravity: Magnitude<'m/s²'>
    readonly temperature: Magnitude<'K'>
  })
  | (OrbitingBody & { readonly classification: 'planeta-enano' })
  | (Body & {
    readonly classification: 'satelite-natural'
    readonly orbitalPeriod: Period
    readonly gravity: Magnitude<'m/s²'>
    readonly temperature: Magnitude<'K'>
  })

interface Region extends Identity<RegionId> {
  readonly type: 'region'
  readonly classification: 'region'
  readonly location: SourcedText
  readonly population: SourcedText
  readonly representative: BodyId
}

export type CelestialRegion =
  | (Region & { readonly id: 'cinturon-principal'; readonly extent?: Magnitude<'km'> })
  | (Region & { readonly id: 'cinturon-kuiper'; readonly extent: Magnitude<'km'> })

export type CatalogEntry = CelestialBody | CelestialRegion
