import { describe, expect, it } from 'vitest'
import { DomaenenFehler, kuerzelFehler, legePartieAn, legeSpielAn, leererZustand, schlageKuerzelVor } from './index'

describe('Kürzel-Vorschlag', () => {
  it('nimmt die ersten zwei Buchstaben in Großbuchstaben', () => {
    expect(schlageKuerzelVor('Helmut', [])).toBe('HE')
    expect(schlageKuerzelVor('jürgen', [])).toBe('JÜ')
  })

  it('überspringt Leerzeichen und Nicht-Buchstaben', () => {
    expect(schlageKuerzelVor('  Jo Ann', [])).toBe('JO')
    expect(schlageKuerzelVor('A. Berg', [])).toBe('AB')
  })

  it('nimmt bei Kollision drei Buchstaben', () => {
    expect(schlageKuerzelVor('Helga', ['HE'])).toBe('HEL')
  })

  it('erkennt Kollisionen unabhängig von der Groß-/Kleinschreibung', () => {
    expect(schlageKuerzelVor('Helga', ['he'])).toBe('HEL')
  })

  it('findet eine eindeutige Variante, wenn auch drei Buchstaben vergeben sind', () => {
    const vorschlag = schlageKuerzelVor('Helmut', ['HE', 'HEL'])
    expect(['HE', 'HEL']).not.toContain(vorschlag)
    expect(vorschlag.startsWith('HE')).toBe(true)
  })

  it('kommt mit kurzen und leeren Namen zurecht', () => {
    expect(schlageKuerzelVor('Al', ['AL'])).not.toBe('AL')
    expect(schlageKuerzelVor('', [])).toBe('')
  })
})

describe('Kürzel-Prüfung', () => {
  it('akzeptiert ein freies Kürzel', () => {
    expect(kuerzelFehler('AN', ['HE'])).toBeUndefined()
  })

  it('lehnt ein leeres Kürzel ab', () => {
    expect(kuerzelFehler('  ', [])).toMatch(/Kürzel/)
  })

  it('lehnt ein bereits vergebenes Kürzel ab, auch in anderer Schreibweise', () => {
    expect(kuerzelFehler('he', ['HE'])).toMatch(/vergeben/)
  })
})

describe('Partie anlegen', () => {
  const zustand = legeSpielAn(leererZustand(), { name: 'Freies Spiel', einstellungen: { gewinnrichtung: 'viel' } })
  const spielId = zustand.spiele[0].id

  it('übernimmt Spieler mit Namen und Kürzel in der angegebenen Reihenfolge', () => {
    const { partie } = legePartieAn(zustand, spielId, [
      { name: 'Helmut', kuerzel: 'HE' },
      { name: 'Anna', kuerzel: 'AN' },
    ])
    expect(partie.spieler.map((s) => [s.name, s.kuerzel])).toEqual([
      ['Helmut', 'HE'],
      ['Anna', 'AN'],
    ])
    expect(partie.spielName).toBe('Freies Spiel')
  })

  it('speichert Kürzel in Großbuchstaben', () => {
    const { partie } = legePartieAn(zustand, spielId, [{ name: 'Helmut', kuerzel: ' he ' }])
    expect(partie.spieler[0].kuerzel).toBe('HE')
  })

  it('verlangt mindestens einen Spieler', () => {
    expect(() => legePartieAn(zustand, spielId, [])).toThrow(DomaenenFehler)
  })

  it('verlangt einen Namen pro Spieler', () => {
    expect(() => legePartieAn(zustand, spielId, [{ name: ' ', kuerzel: 'XX' }])).toThrow(/Name/)
  })

  it('verhindert doppelte Kürzel', () => {
    expect(() =>
      legePartieAn(zustand, spielId, [
        { name: 'Helmut', kuerzel: 'HE' },
        { name: 'Helga', kuerzel: 'he' },
      ]),
    ).toThrow(/vergeben/)
  })
})
