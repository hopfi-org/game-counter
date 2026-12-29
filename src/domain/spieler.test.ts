import { describe, expect, it } from 'vitest'
import { DomaenenFehler, entferneSpieler, fuegeSpielerHinzu, stand } from './index'
import { mitRunden, testPartie } from './testhilfe'

describe('Spieler während der Partie', () => {
  it('fügt einen Nachzügler hinzu, der frühere Runden nicht teilgenommen hat', () => {
    let partie = mitRunden(testPartie(['Helmut', 'Anna']), [
      [10, 20],
      [5, 5],
    ])
    partie = fuegeSpielerHinzu(partie, { name: 'Kurt', kuerzel: 'KU' })
    partie = mitRunden(partie, [[1, 2, 30]])

    const kurt = stand(partie).spieler[2]
    expect(partie.spieler[2]).toMatchObject({ name: 'Kurt', kuerzel: 'KU' })
    expect(kurt.zellen.map((z) => z.art)).toEqual(['nichtTeilgenommen', 'nichtTeilgenommen', 'punktwert'])
    expect(kurt.gesamt).toBe(30)
  })

  it('prüft beim Hinzufügen Name und Eindeutigkeit des Kürzels', () => {
    const partie = testPartie(['Helmut'])
    expect(() => fuegeSpielerHinzu(partie, { name: 'Helga', kuerzel: partie.spieler[0].kuerzel })).toThrow(/vergeben/)
    expect(() => fuegeSpielerHinzu(partie, { name: '', kuerzel: 'XY' })).toThrow(DomaenenFehler)
  })

  it('entfernt einen Spieler ohne Punktwerte', () => {
    let partie = mitRunden(testPartie(['Helmut']), [[10]])
    partie = fuegeSpielerHinzu(partie, { name: 'Kurt', kuerzel: 'KU' })
    partie = entferneSpieler(partie, partie.spieler[1].id)
    expect(partie.spieler.map((s) => s.name)).toEqual(['Helmut'])
  })

  it('verweigert das Entfernen eines Spielers mit Punktwerten, auch wenn sie 0 sind', () => {
    const partie = mitRunden(testPartie(['Helmut', 'Anna']), [[10, 0]])
    expect(() => entferneSpieler(partie, partie.spieler[1].id)).toThrow(/Punktwerte/)
  })

  it('verweigert das Entfernen des letzten Spielers', () => {
    const partie = testPartie(['Helmut'])
    expect(() => entferneSpieler(partie, partie.spieler[0].id)).toThrow(DomaenenFehler)
  })
})
