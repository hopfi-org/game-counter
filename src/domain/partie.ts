import { neueId } from './id'
import { pruefeSpieler } from './kuerzel'
import type { Ansicht, EintragEingabe, Id, Partie, Spiel, SpielerEingabe } from './typen'
import { DomaenenFehler } from './typen'

export function neuePartie(spiel: Spiel, spieler: readonly SpielerEingabe[], jetzt: Date): Partie {
  if (spieler.length === 0) throw new DomaenenFehler('Eine Partie braucht mindestens einen Spieler.')
  spieler.forEach((s, i) => pruefeSpieler(s, spieler.slice(0, i).map((v) => v.kuerzel)))
  return {
    id: neueId(),
    spielId: spiel.id,
    spielName: spiel.name,
    einstellungen: { ...spiel.einstellungen },
    spieler: spieler.map((s) => ({ id: neueId(), name: s.name.trim(), kuerzel: s.kuerzel.trim() })),
    runden: [],
    status: 'offen',
    erstelltAm: jetzt.toISOString(),
    ansicht: 'liste',
  }
}

/** Hängt eine Runde an; jeder Spieler der Partie erhält einen Eintrag (leer = 0). */
export function fuegeRundeHinzu(
  partie: Partie,
  eingaben: Readonly<Record<Id, EintragEingabe>>,
): Partie {
  const eintraege = Object.fromEntries(
    partie.spieler.map((s) => {
      const e = eingaben[s.id]
      return [s.id, { punkte: e?.punkte ?? 0, phaseGeschafft: e?.phaseGeschafft ?? false }]
    }),
  )
  return { ...partie, runden: [...partie.runden, { eintraege }] }
}

export function setzeAnsicht(partie: Partie, ansicht: Ansicht): Partie {
  return { ...partie, ansicht }
}
