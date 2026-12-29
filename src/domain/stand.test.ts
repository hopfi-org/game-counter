import { describe, expect, it } from 'vitest'
import { fuegeRundeHinzu, legePartieAn, leererZustand, legeSpielAn, stand } from './index'
import type { Einstellungen, Partie } from './index'
import { mitRunden, testPartie } from './testhilfe'

const freiesSpiel: Einstellungen = { gewinnrichtung: 'viel' }

function partieMit(namen: string[], einstellungen: Einstellungen = freiesSpiel): Partie {
  const mitSpiel = legeSpielAn(leererZustand(), { name: 'Test', einstellungen })
  const spiel = mitSpiel.spiele[0]
  return legePartieAn(
    mitSpiel,
    spiel.id,
    namen.map((name, i) => ({ name, kuerzel: `K${i}` })),
  ).partie
}

function ids(partie: Partie) {
  return partie.spieler.map((s) => s.id)
}

describe('Gesamtstand', () => {
  it('summiert die Punktwerte über mehrere Runden', () => {
    let partie = partieMit(['Helmut', 'Anna'])
    const [he, an] = ids(partie)
    partie = fuegeRundeHinzu(partie, { [he]: { punkte: 10 }, [an]: { punkte: 25 } })
    partie = fuegeRundeHinzu(partie, { [he]: { punkte: 5 }, [an]: { punkte: 15 } })

    expect(stand(partie).spieler.map((s) => s.gesamt)).toEqual([15, 40])
  })

  it('zieht negative Punktwerte ab', () => {
    let partie = partieMit(['Helmut', 'Anna'])
    const [he, an] = ids(partie)
    partie = fuegeRundeHinzu(partie, { [he]: { punkte: 20 }, [an]: { punkte: 5 } })
    partie = fuegeRundeHinzu(partie, { [he]: { punkte: -30 }, [an]: { punkte: -5 } })

    expect(stand(partie).spieler.map((s) => s.gesamt)).toEqual([-10, 0])
  })

  it('zählt einen leer gelassenen Punktwert als 0', () => {
    let partie = partieMit(['Helmut', 'Anna'])
    const [he] = ids(partie)
    partie = fuegeRundeHinzu(partie, { [he]: { punkte: 7 } })

    const s = stand(partie)
    expect(s.spieler.map((sp) => sp.gesamt)).toEqual([7, 0])
    expect(s.spieler[1].zellen).toEqual([
      { art: 'punktwert', punkte: 0, phaseGeschafft: false, verfall: false },
    ])
  })

  it('beginnt ohne Runden bei 0', () => {
    expect(stand(partieMit(['Helmut'])).spieler.map((s) => s.gesamt)).toEqual([0])
  })
})

function gespielt(einstellungen: Einstellungen, punkteProRunde: number[][]): Partie {
  let partie = partieMit(
    punkteProRunde[0].map((_, i) => `Spieler${i}`),
    einstellungen,
  )
  for (const runde of punkteProRunde) {
    partie = fuegeRundeHinzu(
      partie,
      Object.fromEntries(partie.spieler.map((s, i) => [s.id, { punkte: runde[i] }])),
    )
  }
  return partie
}

describe('Rang und Führende', () => {
  it('reiht bei „Viel gewinnt“ den höchsten Stand nach vorne', () => {
    const partie = gespielt({ gewinnrichtung: 'viel' }, [[10, 30, 20]])
    const s = stand(partie)
    expect(s.spieler.map((sp) => sp.rang)).toEqual([3, 1, 2])
    expect(s.fuehrende).toEqual([partie.spieler[1].id])
  })

  it('reiht bei „Wenig gewinnt“ den niedrigsten Stand nach vorne', () => {
    const partie = gespielt({ gewinnrichtung: 'wenig' }, [[10, 30, -20]])
    const s = stand(partie)
    expect(s.spieler.map((sp) => sp.rang)).toEqual([2, 3, 1])
    expect(s.fuehrende).toEqual([partie.spieler[2].id])
  })

  it('vergibt bei Gleichstand den gleichen Rang und lässt den nächsten aus', () => {
    const partie = gespielt({ gewinnrichtung: 'viel' }, [[20, 20, 5, 5]])
    expect(stand(partie).spieler.map((sp) => sp.rang)).toEqual([1, 1, 3, 3])
  })

  it('kennt mehrere Führende bei Gleichstand an der Spitze', () => {
    const partie = gespielt({ gewinnrichtung: 'wenig' }, [[3, 7, 3]])
    expect(stand(partie).fuehrende).toEqual([partie.spieler[0].id, partie.spieler[2].id])
  })

  it('hat vor der ersten Runde keine Führenden', () => {
    expect(stand(partieMit(['Helmut', 'Anna'])).fuehrende).toEqual([])
  })

  it('liefert die Reihenfolge nach Rang', () => {
    const partie = gespielt({ gewinnrichtung: 'viel' }, [[10, 30, 20]])
    const [a, b, c] = partie.spieler.map((s) => s.id)
    expect(stand(partie).rangfolge).toEqual([b, c, a])
  })
})

describe('Ende-Hinweis bei Zielpunktzahl', () => {
  it('gibt keinen Hinweis, solange niemand das Ziel erreicht', () => {
    const partie = mitRunden(testPartie(['A', 'B'], { gewinnrichtung: 'viel', zielpunktzahl: 200 }), [[150, 199]])
    expect(stand(partie).endeHinweise).toEqual([])
  })

  it('meldet, wer das Ziel erreicht oder überschreitet', () => {
    const partie = mitRunden(testPartie(['A', 'B', 'C'], { gewinnrichtung: 'viel', zielpunktzahl: 200 }), [
      [150, 120, 10],
      [50, 100, 10],
    ])
    expect(stand(partie).endeHinweise).toEqual([
      { grund: 'zielpunktzahl', spielerIds: [partie.spieler[0].id, partie.spieler[1].id] },
    ])
  })

  it('meldet das Erreichen des Ziels auch bei „Wenig gewinnt“', () => {
    const partie = mitRunden(testPartie(['A', 'B'], { gewinnrichtung: 'wenig', zielpunktzahl: 100 }), [[100, 20]])
    expect(stand(partie).endeHinweise).toEqual([{ grund: 'zielpunktzahl', spielerIds: [partie.spieler[0].id] }])
  })

  it('gibt ohne Zielpunktzahl nie einen Hinweis', () => {
    const partie = mitRunden(testPartie(['A']), [[100000]])
    expect(stand(partie).endeHinweise).toEqual([])
  })
})
