import { pruefeEinstellungen } from './einstellungen'
import { neueId } from './id'
import { neuePartie } from './partie'
import type { Einstellungen, Id, Partie, SpielerEingabe, Zustand } from './typen'
import { DomaenenFehler } from './typen'

export function leererZustand(): Zustand {
  return { spiele: [], partien: [] }
}

const MITGELIEFERTE_SPIELE: readonly { name: string; einstellungen: Einstellungen }[] = [
  { name: 'Phase 10', einstellungen: { gewinnrichtung: 'wenig', phasen: 10 } },
  { name: 'Flip 7', einstellungen: { gewinnrichtung: 'viel', zielpunktzahl: 200 } },
  { name: 'Würfeln', einstellungen: { gewinnrichtung: 'viel', zielpunktzahl: 10000, nullerRegel: 3 } },
  { name: 'Freies Spiel', einstellungen: { gewinnrichtung: 'viel' } },
]

/** Zustand beim allerersten Start: nur die mitgelieferten Spiele. */
export function neuerZustand(): Zustand {
  return MITGELIEFERTE_SPIELE.reduce(legeSpielAn, leererZustand())
}

/** Wendet eine Änderung auf die Partie mit der Id an. */
export function aenderePartie(zustand: Zustand, partieId: Id, aenderung: (p: Partie) => Partie): Zustand {
  return { ...zustand, partien: zustand.partien.map((p) => (p.id === partieId ? aenderung(p) : p)) }
}

export interface SpielEingabe {
  readonly name: string
  readonly einstellungen: Einstellungen
}

function geprueft(spiel: SpielEingabe): SpielEingabe {
  const name = spiel.name.trim()
  if (!name) throw new DomaenenFehler('Bitte einen Namen für das Spiel eingeben.')
  return { name, einstellungen: pruefeEinstellungen(spiel.einstellungen) }
}

export function legeSpielAn(zustand: Zustand, spiel: SpielEingabe): Zustand {
  return { ...zustand, spiele: [...zustand.spiele, { id: neueId(), ...geprueft(spiel) }] }
}

/** Ändert ein Spiel; bestehende Partien behalten ihre Kopie der Einstellungen. */
export function aendereSpiel(zustand: Zustand, spielId: Id, spiel: SpielEingabe): Zustand {
  const neu = geprueft(spiel)
  return { ...zustand, spiele: zustand.spiele.map((s) => (s.id === spielId ? { id: s.id, ...neu } : s)) }
}

export function loescheSpiel(zustand: Zustand, spielId: Id): Zustand {
  return { ...zustand, spiele: zustand.spiele.filter((s) => s.id !== spielId) }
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

export function loeschePartie(zustand: Zustand, partieId: Id): Zustand {
  return { ...zustand, partien: zustand.partien.filter((p) => p.id !== partieId) }
}

/**
 * Spieler für eine neue Partie: die der zuletzt angelegten Partie desselben
 * Spiels, sonst die der zuletzt angelegten Partie überhaupt, sonst keine.
 */
export function schlageSpielerVor(zustand: Zustand, spielId: Id): SpielerEingabe[] {
  const partien = [...zustand.partien].reverse()
  const letzte = partien.find((p) => p.spielId === spielId) ?? partien[0]
  return letzte ? letzte.spieler.map(({ name, kuerzel }) => ({ name, kuerzel })) : []
}

/** Die aktuell offene Partie: die zuletzt angelegte, die noch nicht beendet ist. */
export function offenePartie(zustand: Zustand): Partie | undefined {
  return [...zustand.partien].reverse().find((p) => p.status === 'offen')
}
