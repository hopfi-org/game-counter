// Nur für Tests: baut Partien über die öffentliche Schnittstelle.
import { fuegeRundeHinzu, legePartieAn, legeSpielAn, leererZustand } from './index'
import type { Einstellungen, EintragEingabe, Partie } from './index'

export function testPartie(
  namen: string[] = ['Helmut', 'Anna'],
  einstellungen: Einstellungen = { gewinnrichtung: 'viel' },
): Partie {
  const zustand = legeSpielAn(leererZustand(), { name: 'Test', einstellungen })
  return legePartieAn(
    zustand,
    zustand.spiele[0].id,
    namen.map((name, i) => ({ name, kuerzel: `K${i}` })),
  ).partie
}

/** Hängt Runden an; je Runde ein Wert pro Spieler in Spielerreihenfolge (`null` = leer). */
export function mitRunden(partie: Partie, runden: (number | null | EintragEingabe)[][]): Partie {
  return runden.reduce(
    (p, runde) =>
      fuegeRundeHinzu(
        p,
        Object.fromEntries(
          p.spieler.map((s, i) => {
            const w = runde[i]
            return [s.id, typeof w === 'object' && w !== null ? w : { punkte: w }]
          }),
        ),
      ),
    partie,
  )
}

