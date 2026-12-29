import { describe, expect, it } from 'vitest'
import { DomaenenFehler, korrigiereEintrag, loescheRunde, setzeAnsicht, stand } from './index'
import { mitRunden, testPartie } from './testhilfe'

describe('Ansicht', () => {
  it('beginnt mit der Liste und merkt sich die gewählte Ansicht', () => {
    const partie = testPartie()
    expect(partie.ansicht).toBe('liste')
    expect(setzeAnsicht(partie, 'summe').ansicht).toBe('summe')
  })
})

describe('Korrekturen', () => {
  it('ändert genau einen Punktwert und berechnet den Stand neu', () => {
    let partie = mitRunden(testPartie(['Helmut', 'Anna']), [
      [10, 20],
      [5, 5],
    ])
    partie = korrigiereEintrag(partie, 0, partie.spieler[1].id, { punkte: 2 })

    const s = stand(partie)
    expect(s.spieler.map((sp) => sp.gesamt)).toEqual([15, 7])
    expect(s.spieler.map((sp) => sp.rang)).toEqual([1, 2])
    const punkte = s.spieler.map((sp) => sp.zellen.map((z) => (z.art === 'punktwert' ? z.punkte : null)))
    expect(punkte).toEqual([
      [10, 5],
      [2, 5],
    ])
  })

  it('löscht eine Runde; nachfolgende Runden rücken nach', () => {
    let partie = mitRunden(testPartie(['Helmut', 'Anna']), [
      [1, 2],
      [30, 40],
      [5, 6],
    ])
    partie = loescheRunde(partie, 1)

    const s = stand(partie)
    expect(s.spieler.map((sp) => sp.zellen.map((z) => (z.art === 'punktwert' ? z.punkte : null)))).toEqual([
      [1, 5],
      [2, 6],
    ])
    expect(s.spieler.map((sp) => sp.gesamt)).toEqual([6, 8])
  })

  it('verweigert die Korrektur einer Runde, die es nicht gibt', () => {
    const partie = mitRunden(testPartie(), [[1, 2]])
    expect(() => korrigiereEintrag(partie, 3, partie.spieler[0].id, { punkte: 1 })).toThrow(DomaenenFehler)
    expect(() => loescheRunde(partie, 3)).toThrow(DomaenenFehler)
  })

  it('verlangt ganze Zahlen als Punktwerte', () => {
    const partie = mitRunden(testPartie(), [[1, 2]])
    expect(() => korrigiereEintrag(partie, 0, partie.spieler[0].id, { punkte: 1.5 })).toThrow(/ganze Zahl/)
    expect(() => mitRunden(partie, [[Number.NaN, 0]])).toThrow(/ganze Zahl/)
  })
})
