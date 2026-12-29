import { describe, expect, it } from 'vitest'
import { fuegeSpielerHinzu, korrigiereEintrag, loescheRunde, stand } from './index'
import type { Partie } from './index'
import { mitRunden, testPartie } from './testhilfe'

function wuerfeln(n = 3) {
  return testPartie(['A'], { gewinnrichtung: 'viel', zielpunktzahl: 10000, nullerRegel: n })
}

/** Gesamtstand und markierte Verfall-Runden (1-basiert) des ersten Spielers. */
function ergebnis(partie: Partie) {
  const sp = stand(partie).spieler[0]
  return {
    gesamt: sp.gesamt,
    verfall: sp.zellen.flatMap((z, i) => (z.art === 'punktwert' && z.verfall ? [i + 1] : [])),
  }
}

const runden = (werte: number[]) => werte.map((w) => [w])

describe('Nuller-Regel', () => {
  it('lässt den Gesamtstand bei der dritten Null in Folge verfallen', () => {
    const partie = mitRunden(wuerfeln(), runden([500, 0, 0, 0]))
    expect(ergebnis(partie)).toEqual({ gesamt: 0, verfall: [4] })
  })

  it('zählt nach dem Verfall normal weiter', () => {
    const partie = mitRunden(wuerfeln(), runden([500, 0, 0, 0, 300, 200]))
    expect(ergebnis(partie)).toEqual({ gesamt: 500, verfall: [4] })
  })

  it('verfällt nicht, wenn die Nullen nicht aufeinanderfolgen', () => {
    const partie = mitRunden(wuerfeln(), runden([500, 0, 0, 50, 0, 0]))
    expect(ergebnis(partie)).toEqual({ gesamt: 550, verfall: [] })
  })

  it('beginnt die Zählung nach einem Verfall neu', () => {
    const partie = mitRunden(wuerfeln(), runden([500, 0, 0, 0, 0, 0]))
    expect(ergebnis(partie)).toEqual({ gesamt: 0, verfall: [4] })
    const weiter = mitRunden(partie, runden([0]))
    expect(ergebnis(weiter)).toEqual({ gesamt: 0, verfall: [4, 7] })
  })

  it('lässt bei einer erneuten Nullfolge wieder verfallen', () => {
    const partie = mitRunden(wuerfeln(), runden([0, 0, 0, 0, 400, 0, 0, 0]))
    expect(ergebnis(partie)).toEqual({ gesamt: 0, verfall: [3, 8] })
  })

  it('gilt für andere N als 3', () => {
    expect(ergebnis(mitRunden(wuerfeln(2), runden([100, 0, 0, 0])))).toEqual({ gesamt: 0, verfall: [3] })
    expect(ergebnis(mitRunden(wuerfeln(1), runden([100, 0, 50])))).toEqual({ gesamt: 50, verfall: [2] })
  })

  it('zählt Runden ohne Teilnahme nicht als Null', () => {
    let partie = mitRunden(testPartie(['A'], { gewinnrichtung: 'viel', nullerRegel: 3 }), runden([0, 0]))
    partie = fuegeSpielerHinzu(partie, { name: 'Bert', kuerzel: 'BE' })
    partie = mitRunden(partie, [
      [10, 0],
      [10, 0],
    ])
    const b = stand(partie).spieler[1]
    expect(b.gesamt).toBe(0)
    expect(b.zellen.some((z) => z.art === 'punktwert' && z.verfall)).toBe(false)
  })

  it('hebt den Verfall auf, wenn eine der Nullen korrigiert wird', () => {
    let partie = mitRunden(wuerfeln(), runden([500, 0, 0, 0]))
    partie = korrigiereEintrag(partie, 2, partie.spieler[0].id, { punkte: 100 })
    expect(ergebnis(partie)).toEqual({ gesamt: 600, verfall: [] })
  })

  it('hebt den Verfall auf, wenn eine Runde mit einer der Nullen gelöscht wird', () => {
    const partie = loescheRunde(mitRunden(wuerfeln(), runden([500, 0, 0, 0])), 1)
    expect(ergebnis(partie)).toEqual({ gesamt: 500, verfall: [] })
  })

  it('wirkt nicht, wenn die Regel aus ist', () => {
    const partie = mitRunden(testPartie(['A']), runden([500, 0, 0, 0]))
    expect(ergebnis(partie)).toEqual({ gesamt: 500, verfall: [] })
  })
})
