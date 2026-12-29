import { describe, expect, it } from 'vitest'
import {
  aendereEinstellungen,
  beendePartie,
  DomaenenFehler,
  entferneSpieler,
  fuegeRundeHinzu,
  fuegeSpielerHinzu,
  korrigiereEintrag,
  legePartieAn,
  loeschePartie,
  loescheRunde,
  neuerZustand,
  offenePartie,
  schlageSpielerVor,
  setzeAnsicht,
} from './index'
import type { SpielerEingabe, Zustand } from './index'
import { mitRunden, testPartie } from './testhilfe'

const spielId = (z: Zustand, name: string) => z.spiele.find((s) => s.name === name)!.id

function mitPartie(z: Zustand, spiel: string, spieler: SpielerEingabe[]) {
  return legePartieAn(z, spielId(z, spiel), spieler).zustand
}

const helmutAnna = [
  { name: 'Helmut', kuerzel: 'HE' },
  { name: 'Anna', kuerzel: 'AN' },
]
const kurt = [{ name: 'Kurt', kuerzel: 'KU' }]

describe('Spieler-Vorschlag', () => {
  it('ist ohne Partien leer', () => {
    const z = neuerZustand()
    expect(schlageSpielerVor(z, spielId(z, 'Flip 7'))).toEqual([])
  })

  it('übernimmt die Spieler der letzten Partie desselben Spiels', () => {
    let z = neuerZustand()
    z = mitPartie(z, 'Flip 7', helmutAnna)
    z = mitPartie(z, 'Würfeln', kurt)
    expect(schlageSpielerVor(z, spielId(z, 'Flip 7'))).toEqual(helmutAnna)
  })

  it('nimmt sonst die Spieler der zuletzt angelegten Partie überhaupt', () => {
    let z = neuerZustand()
    z = mitPartie(z, 'Flip 7', helmutAnna)
    z = mitPartie(z, 'Würfeln', kurt)
    expect(schlageSpielerVor(z, spielId(z, 'Phase 10'))).toEqual(kurt)
  })

  it('berücksichtigt bei der letzten Partie desselben Spiels die jüngste', () => {
    let z = neuerZustand()
    z = mitPartie(z, 'Flip 7', helmutAnna)
    z = mitPartie(z, 'Flip 7', kurt)
    expect(schlageSpielerVor(z, spielId(z, 'Flip 7'))).toEqual(kurt)
  })
})

describe('Partie beenden', () => {
  const partie = mitRunden(testPartie(), [[1, 2]])
  const beendet = beendePartie(partie, new Date('2026-12-29T20:00:00Z'))

  it('setzt den Status und den Endzeitpunkt', () => {
    expect(beendet.status).toBe('beendet')
    expect(beendet.beendetAm).toBe('2026-12-29T20:00:00.000Z')
  })

  it('lässt danach keine Eingaben mehr zu', () => {
    const id = partie.spieler[0].id
    for (const aenderung of [
      () => fuegeRundeHinzu(beendet, {}),
      () => korrigiereEintrag(beendet, 0, id, { punkte: 5 }),
      () => loescheRunde(beendet, 0),
      () => fuegeSpielerHinzu(beendet, { name: 'Kurt', kuerzel: 'KU' }),
      () => entferneSpieler(beendet, id),
      () => aendereEinstellungen(beendet, { gewinnrichtung: 'wenig' }),
      () => beendePartie(beendet),
    ]) {
      expect(aenderung).toThrow(DomaenenFehler)
    }
  })

  it('erlaubt weiterhin das Umschalten der Ansicht', () => {
    expect(setzeAnsicht(beendet, 'summe').ansicht).toBe('summe')
  })
})

describe('Partie löschen', () => {
  it('entfernt nur die gewählte Partie', () => {
    let z = neuerZustand()
    z = mitPartie(z, 'Flip 7', helmutAnna)
    z = mitPartie(z, 'Würfeln', kurt)
    const [erste, zweite] = z.partien
    expect(loeschePartie(z, erste.id).partien).toEqual([zweite])
  })
})

describe('Aktuell offene Partie', () => {
  it('gibt es ohne Partien nicht', () => {
    expect(offenePartie(neuerZustand())).toBeUndefined()
  })

  it('ist die zuletzt angelegte offene Partie', () => {
    let z = neuerZustand()
    z = mitPartie(z, 'Flip 7', helmutAnna)
    z = mitPartie(z, 'Würfeln', kurt)
    expect(offenePartie(z)?.spielName).toBe('Würfeln')
  })

  it('übergeht beendete Partien', () => {
    let z = neuerZustand()
    z = mitPartie(z, 'Flip 7', helmutAnna)
    z = mitPartie(z, 'Würfeln', kurt)
    const wuerfeln = z.partien[1]
    z = { ...z, partien: [z.partien[0], beendePartie(wuerfeln)] }
    expect(offenePartie(z)?.spielName).toBe('Flip 7')
    z = { ...z, partien: [beendePartie(z.partien[0]), z.partien[1]] }
    expect(offenePartie(z)).toBeUndefined()
  })
})
