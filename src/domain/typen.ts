export type Id = string

export type Gewinnrichtung = 'viel' | 'wenig'

export interface Einstellungen {
  readonly gewinnrichtung: Gewinnrichtung
  /** Ende-Hinweis, sobald ein Spieler diesen Stand erreicht oder überschreitet. */
  readonly zielpunktzahl?: number
  /** Anzahl der Phasen; fehlt, wenn das Spiel keine Phasen hat. */
  readonly phasen?: number
  /** N der Nuller-Regel; fehlt, wenn die Regel aus ist. */
  readonly nullerRegel?: number
}

export interface Spiel {
  readonly id: Id
  readonly name: string
  readonly einstellungen: Einstellungen
}

export interface Spieler {
  readonly id: Id
  readonly name: string
  readonly kuerzel: string
}

export interface Eintrag {
  readonly punkte: number
  readonly phaseGeschafft: boolean
}

/** Pro Spieler-Id ein Eintrag; fehlt einer, hat der Spieler nicht teilgenommen. */
export interface Runde {
  readonly eintraege: Readonly<Record<Id, Eintrag>>
}

export type Ansicht = 'liste' | 'summe'

export interface Partie {
  readonly id: Id
  /** Ursprungs-Spiel, nur informativ (Spieler-Vorschlag). */
  readonly spielId: Id
  readonly spielName: string
  /** Kopie der Einstellungen des Spiels zum Zeitpunkt des Anlegens. */
  readonly einstellungen: Einstellungen
  readonly spieler: readonly Spieler[]
  readonly runden: readonly Runde[]
  readonly status: 'offen' | 'beendet'
  readonly erstelltAm: string
  readonly beendetAm?: string
  readonly ansicht: Ansicht
}

export interface Zustand {
  readonly spiele: readonly Spiel[]
  /** In der Reihenfolge des Anlegens. */
  readonly partien: readonly Partie[]
}

export interface SpielerEingabe {
  readonly name: string
  readonly kuerzel: string
}

/** Eingabe eines Punktwerts; `punkte` leer heißt 0. */
export interface EintragEingabe {
  readonly punkte?: number | null
  readonly phaseGeschafft?: boolean
}

/** Fachlicher Fehler mit einer für Spieler verständlichen Meldung. */
export class DomaenenFehler extends Error {
  override name = 'DomaenenFehler'
}
