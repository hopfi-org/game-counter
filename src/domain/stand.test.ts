import { describe, expect, it } from 'vitest'
import { fuegeRundeHinzu, legePartieAn, leererZustand, legeSpielAn, stand } from './index'
import type { Einstellungen, Partie } from './index'

const freiesSpiel: Einstellungen = { gewinnrichtung: 'viel' }

function partieMit(namen: string[], einstellungen: Einstellungen = freiesSpiel): Partie {
  const mitSpiel = legeSpielAn(leererZustand(), { name: 'Test', einstellungen })
  const spiel = mitSpiel.spiele[0]
  return legePartieAn(
    mitSpiel,
    spiel.id,
    namen.map((name) => ({ name, kuerzel: name.slice(0, 2).toUpperCase() })),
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
