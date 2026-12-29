import { describe, expect, it } from 'vitest'
import {
  aendereEinstellungen,
  aenderePartie,
  aendereSpiel,
  legePartieAn,
  legeSpielAn,
  leererZustand,
  loescheSpiel,
  neuerZustand,
} from './index'

describe('Mitgelieferte Spiele', () => {
  it('legt beim ersten Start Phase 10, Flip 7, Würfeln und Freies Spiel an', () => {
    const spiele = neuerZustand().spiele.map(({ name, einstellungen }) => ({ name, einstellungen }))
    expect(spiele).toEqual([
      { name: 'Phase 10', einstellungen: { gewinnrichtung: 'wenig', phasen: 10 } },
      { name: 'Flip 7', einstellungen: { gewinnrichtung: 'viel', zielpunktzahl: 200 } },
      { name: 'Würfeln', einstellungen: { gewinnrichtung: 'viel', zielpunktzahl: 10000, nullerRegel: 3 } },
      { name: 'Freies Spiel', einstellungen: { gewinnrichtung: 'viel' } },
    ])
    expect(neuerZustand().partien).toEqual([])
  })
})

describe('Spiele verwalten', () => {
  const basis = legeSpielAn(leererZustand(), { name: 'Rommé', einstellungen: { gewinnrichtung: 'wenig' } })
  const id = basis.spiele[0].id

  it('legt ein Spiel mit Namen und Einstellungen an', () => {
    expect(basis.spiele).toEqual([{ id, name: 'Rommé', einstellungen: { gewinnrichtung: 'wenig' } }])
  })

  it('verlangt einen Namen', () => {
    expect(() => legeSpielAn(basis, { name: '  ', einstellungen: { gewinnrichtung: 'viel' } })).toThrow(/Namen/)
  })

  it('ändert ein Spiel', () => {
    const z = aendereSpiel(basis, id, { name: 'Rommé (Haus)', einstellungen: { gewinnrichtung: 'wenig', zielpunktzahl: 500 } })
    expect(z.spiele[0]).toEqual({ id, name: 'Rommé (Haus)', einstellungen: { gewinnrichtung: 'wenig', zielpunktzahl: 500 } })
  })

  it('löscht ein Spiel', () => {
    expect(loescheSpiel(basis, id).spiele).toEqual([])
  })

  it('verweigert unsinnige Einstellungen', () => {
    expect(() => aendereSpiel(basis, id, { name: 'X', einstellungen: { gewinnrichtung: 'viel', phasen: 0 } })).toThrow(
      /Phasen/,
    )
    expect(() =>
      aendereSpiel(basis, id, { name: 'X', einstellungen: { gewinnrichtung: 'viel', nullerRegel: 1.5 } }),
    ).toThrow(/Nuller/)
  })
})

describe('Einstellungs-Kopie', () => {
  const basis = legeSpielAn(leererZustand(), { name: 'Flip 7', einstellungen: { gewinnrichtung: 'viel', zielpunktzahl: 200 } })
  const spielId = basis.spiele[0].id
  const { zustand, partie } = legePartieAn(basis, spielId, [{ name: 'Helmut', kuerzel: 'HE' }])

  it('übernimmt Name und Einstellungen des Spiels in die Partie', () => {
    expect(partie.spielName).toBe('Flip 7')
    expect(partie.einstellungen).toEqual({ gewinnrichtung: 'viel', zielpunktzahl: 200 })
  })

  it('lässt bestehende Partien unverändert, wenn das Spiel geändert wird', () => {
    const z = aendereSpiel(zustand, spielId, { name: 'Flip 8', einstellungen: { gewinnrichtung: 'wenig' } })
    expect(z.partien[0]).toEqual(partie)
  })

  it('lässt bestehende Partien unverändert, wenn das Spiel gelöscht wird', () => {
    expect(loescheSpiel(zustand, spielId).partien[0]).toEqual(partie)
  })

  it('ändert Einstellungen in der Partie, ohne das Spiel zu verändern', () => {
    const z = aenderePartie(zustand, partie.id, (p) => aendereEinstellungen(p, { gewinnrichtung: 'viel', zielpunktzahl: 300 }))
    expect(z.partien[0].einstellungen).toEqual({ gewinnrichtung: 'viel', zielpunktzahl: 300 })
    expect(z.spiele[0].einstellungen).toEqual({ gewinnrichtung: 'viel', zielpunktzahl: 200 })
  })
})
