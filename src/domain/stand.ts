import type { Id, Partie } from './typen'

export type Zelle =
  | { readonly art: 'nichtTeilgenommen' }
  | {
      readonly art: 'punktwert'
      readonly punkte: number
      readonly phaseGeschafft: boolean
      /** Diese Null hat den Verfall ausgelöst. */
      readonly verfall: boolean
    }

export interface SpielerStand {
  readonly spielerId: Id
  readonly gesamt: number
  /** 1 = vorne; Gleichstand ergibt gleichen Rang. */
  readonly rang: number
  /** Eine Zelle pro Runde der Partie. */
  readonly zellen: readonly Zelle[]
}

export interface EndeHinweis {
  readonly grund: 'zielpunktzahl' | 'letztePhase'
  readonly spielerIds: readonly Id[]
}

export interface Stand {
  /** In der Reihenfolge der Spieler der Partie. */
  readonly spieler: readonly SpielerStand[]
  /** Spieler-Ids nach Rang; bei Gleichstand in Spielerreihenfolge. */
  readonly rangfolge: readonly Id[]
  /** Spieler auf Rang 1; leer, solange keine Runde gespielt ist. */
  readonly fuehrende: readonly Id[]
  /** Gründe, die Partie zu beenden; die Partie läuft trotzdem weiter. */
  readonly endeHinweise: readonly EndeHinweis[]
}

export function stand(partie: Partie): Stand {
  const ohneRang = partie.spieler.map((sp) => {
      let gesamt = 0
      const zellen: Zelle[] = partie.runden.map((runde) => {
        const eintrag = runde.eintraege[sp.id]
        if (!eintrag) return { art: 'nichtTeilgenommen' }
        gesamt += eintrag.punkte
        return { art: 'punktwert', punkte: eintrag.punkte, phaseGeschafft: eintrag.phaseGeschafft, verfall: false }
      })
      return { spielerId: sp.id, gesamt, zellen }
    })

  // Negativ: a liegt vor b.
  const vergleiche = (a: { gesamt: number }, b: { gesamt: number }) =>
    partie.einstellungen.gewinnrichtung === 'viel' ? b.gesamt - a.gesamt : a.gesamt - b.gesamt
  const spieler = ohneRang.map((sp) => ({
    ...sp,
    rang: 1 + ohneRang.filter((andere) => vergleiche(andere, sp) < 0).length,
  }))
  const rangfolge = [...spieler].sort((a, b) => a.rang - b.rang).map((sp) => sp.spielerId)
  const fuehrende = partie.runden.length === 0 ? [] : spieler.filter((sp) => sp.rang === 1).map((sp) => sp.spielerId)
  const endeHinweise: EndeHinweis[] = []
  const ziel = partie.einstellungen.zielpunktzahl
  if (ziel !== undefined) {
    const amZiel = spieler.filter((sp) => sp.gesamt >= ziel).map((sp) => sp.spielerId)
    if (amZiel.length > 0) endeHinweise.push({ grund: 'zielpunktzahl', spielerIds: amZiel })
  }
  return { spieler, rangfolge, fuehrende, endeHinweise }
}
