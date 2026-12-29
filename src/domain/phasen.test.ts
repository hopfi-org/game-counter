import { describe, expect, it } from 'vitest'
import { korrigiereEintrag, stand } from './index'
import type { Einstellungen } from './index'
import { mitRunden, testPartie } from './testhilfe'

const phase10: Einstellungen = { gewinnrichtung: 'wenig', phasen: 10 }
const geschafft = (punkte: number) => ({ punkte, phaseGeschafft: true })

describe('Phasen', () => {
  it('beginnt in Phase 1 und zählt geschaffte Phasen', () => {
    const partie = mitRunden(testPartie(['A', 'B'], phase10), [
      [geschafft(5), 50],
      [geschafft(10), geschafft(20)],
    ])
    expect(stand(partie).spieler.map((s) => s.phase)).toEqual([3, 2])
  })

  it('deckelt die aktuelle Phase auf die Phasenanzahl', () => {
    const partie = mitRunden(testPartie(['A'], { gewinnrichtung: 'wenig', phasen: 2 }), [
      [geschafft(0)],
      [geschafft(0)],
      [geschafft(0)],
    ])
    expect(stand(partie).spieler[0].phase).toBe(2)
  })

  it('hat ohne eingeschaltete Phasen keine Phase', () => {
    const partie = mitRunden(testPartie(['A']), [[geschafft(5)]])
    expect(stand(partie).spieler[0].phase).toBeUndefined()
  })

  it('berücksichtigt ein nachträglich geändertes Häkchen', () => {
    let partie = mitRunden(testPartie(['A'], phase10), [[geschafft(5)], [geschafft(5)]])
    partie = korrigiereEintrag(partie, 0, partie.spieler[0].id, { phaseGeschafft: false })
    expect(stand(partie).spieler[0].phase).toBe(2)
    expect(stand(partie).spieler[0].zellen[0]).toMatchObject({ punkte: 5, phaseGeschafft: false })
  })
})

describe('Zweistufige Wertung', () => {
  it('reiht eine höhere Phase vor weniger Punkte (Phase-10-Fall)', () => {
    const partie = mitRunden(testPartie(['A', 'B', 'C'], phase10), [
      [geschafft(50), 0, geschafft(10)],
      [geschafft(60), 5, 20],
    ])
    // A: Phase 3 mit 110, C: Phase 2 mit 30, B: Phase 1 mit 5
    const s = stand(partie)
    expect(s.spieler.map((sp) => sp.rang)).toEqual([1, 3, 2])
    expect(s.fuehrende).toEqual([partie.spieler[0].id])
  })

  it('reiht innerhalb gleicher Phase nach der Gewinnrichtung', () => {
    const partie = mitRunden(testPartie(['A', 'B'], phase10), [[geschafft(40), geschafft(15)]])
    expect(stand(partie).spieler.map((sp) => sp.rang)).toEqual([2, 1])
  })

  it('vergibt bei gleicher Phase und gleichen Punkten den gleichen Rang', () => {
    const partie = mitRunden(testPartie(['A', 'B'], phase10), [[geschafft(15), geschafft(15)]])
    expect(stand(partie).spieler.map((sp) => sp.rang)).toEqual([1, 1])
  })
})

describe('Ende-Hinweis bei letzter Phase', () => {
  const zweiPhasen: Einstellungen = { gewinnrichtung: 'wenig', phasen: 2 }

  it('meldet, wer die letzte Phase geschafft hat', () => {
    const partie = mitRunden(testPartie(['A', 'B'], zweiPhasen), [
      [geschafft(5), geschafft(5)],
      [geschafft(5), 30],
    ])
    expect(stand(partie).endeHinweise).toEqual([{ grund: 'letztePhase', spielerIds: [partie.spieler[0].id] }])
  })

  it('meldet nichts, solange die letzte Phase niemand geschafft hat', () => {
    const partie = mitRunden(testPartie(['A', 'B'], zweiPhasen), [[geschafft(5), 0]])
    expect(stand(partie).endeHinweise).toEqual([])
  })
})
