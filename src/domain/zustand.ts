import { neueId } from './id'
import { neuePartie } from './partie'
import type { Einstellungen, Id, Partie, SpielerEingabe, Zustand } from './typen'
import { DomaenenFehler } from './typen'

export function leererZustand(): Zustand {
  return { spiele: [], partien: [] }
}

/** Zustand beim allerersten Start. */
export function neuerZustand(): Zustand {
  return legeSpielAn(leererZustand(), { name: 'Freies Spiel', einstellungen: { gewinnrichtung: 'viel' } })
}

/** Wendet eine Änderung auf die Partie mit der Id an. */
export function aenderePartie(zustand: Zustand, partieId: Id, aenderung: (p: Partie) => Partie): Zustand {
  return { ...zustand, partien: zustand.partien.map((p) => (p.id === partieId ? aenderung(p) : p)) }
}

export function legeSpielAn(
  zustand: Zustand,
  spiel: { name: string; einstellungen: Einstellungen },
): Zustand {
  return { ...zustand, spiele: [...zustand.spiele, { id: neueId(), ...spiel }] }
}

export function legePartieAn(
  zustand: Zustand,
  spielId: Id,
  spieler: readonly SpielerEingabe[],
  jetzt: Date = new Date(),
): { zustand: Zustand; partie: Partie } {
  const spiel = zustand.spiele.find((s) => s.id === spielId)
  if (!spiel) throw new DomaenenFehler('Das gewählte Spiel gibt es nicht mehr.')
  const partie = neuePartie(spiel, spieler, jetzt)
  return { zustand: { ...zustand, partien: [...zustand.partien, partie] }, partie }
}
