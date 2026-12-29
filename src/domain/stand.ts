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
  /** Eine Zelle pro Runde der Partie. */
  readonly zellen: readonly Zelle[]
}

export interface Stand {
  /** In der Reihenfolge der Spieler der Partie. */
  readonly spieler: readonly SpielerStand[]
}

export function stand(partie: Partie): Stand {
  return {
    spieler: partie.spieler.map((sp) => {
      let gesamt = 0
      const zellen: Zelle[] = partie.runden.map((runde) => {
        const eintrag = runde.eintraege[sp.id]
        if (!eintrag) return { art: 'nichtTeilgenommen' }
        gesamt += eintrag.punkte
        return { art: 'punktwert', punkte: eintrag.punkte, phaseGeschafft: eintrag.phaseGeschafft, verfall: false }
      })
      return { spielerId: sp.id, gesamt, zellen }
    }),
  }
}
