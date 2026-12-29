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
  /** Aktuelle Phase (1 + geschaffte, gedeckelt); fehlt ohne Phasen. */
  readonly phase?: number
  /** Anzahl geschaffter Phasen (gedeckelt); 0 ohne Phasen. */
  readonly geschaffte: number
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
  const { phasen, gewinnrichtung, nullerRegel } = partie.einstellungen
  const ohneRang = partie.spieler.map((sp) => {
    let gesamt = 0
    let phasenGeschafft = 0
    // Nullen in Folge über die Runden, an denen der Spieler teilgenommen hat.
    let nullen = 0
    const zellen: Zelle[] = partie.runden.map((runde) => {
      const eintrag = runde.eintraege[sp.id]
      if (!eintrag) return { art: 'nichtTeilgenommen' }
      gesamt += eintrag.punkte
      if (eintrag.phaseGeschafft) phasenGeschafft++
      nullen = eintrag.punkte === 0 ? nullen + 1 : 0
      const verfall = nullerRegel !== undefined && nullen === nullerRegel
      if (verfall) {
        gesamt = 0
        nullen = 0
      }
      return { art: 'punktwert', punkte: eintrag.punkte, phaseGeschafft: eintrag.phaseGeschafft, verfall }
    })
    const geschaffte = phasen === undefined ? 0 : Math.min(phasenGeschafft, phasen)
    return {
      spielerId: sp.id,
      gesamt,
      geschaffte,
      ...(phasen !== undefined && { phase: Math.min(geschaffte + 1, phasen) }),
      zellen,
    }
  })

  // Wertung, negativ: a liegt vor b. Erst höhere Phase, dann Punkte.
  const vergleiche = (a: (typeof ohneRang)[number], b: (typeof ohneRang)[number]) =>
    b.geschaffte - a.geschaffte || (gewinnrichtung === 'viel' ? b.gesamt - a.gesamt : a.gesamt - b.gesamt)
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
  if (phasen !== undefined) {
    const fertig = spieler.filter((sp) => sp.geschaffte >= phasen).map((sp) => sp.spielerId)
    if (fertig.length > 0) endeHinweise.push({ grund: 'letztePhase', spielerIds: fertig })
  }
  return { spieler, rangfolge, fuehrende, endeHinweise }
}
