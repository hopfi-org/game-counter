import { pruefeEinstellungen } from './einstellungen'
import { neueId } from './id'
import { pruefeSpieler } from './kuerzel'
import type { Ansicht, Einstellungen, Eintrag, EintragEingabe, Id, Partie, Spiel, SpielerEingabe } from './typen'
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

/** Eingaben sind nur in offenen Partien erlaubt. */
function pruefeOffen(partie: Partie): void {
  if (partie.status !== 'offen') throw new DomaenenFehler('Die Partie ist beendet und kann nicht mehr geändert werden.')
}

function pruefePunkte(punkte: number): number {
  if (!Number.isSafeInteger(punkte)) throw new DomaenenFehler('Ein Punktwert muss eine ganze Zahl sein.')
  return punkte
}

/** Hängt eine Runde an; jeder Spieler der Partie erhält einen Eintrag (leer = 0). */
export function fuegeRundeHinzu(
  partie: Partie,
  eingaben: Readonly<Record<Id, EintragEingabe>>,
): Partie {
  pruefeOffen(partie)
  const eintraege = Object.fromEntries(
    partie.spieler.map((s) => {
      const e = eingaben[s.id]
      return [s.id, { punkte: pruefePunkte(e?.punkte ?? 0), phaseGeschafft: e?.phaseGeschafft ?? false }]
    }),
  )
  return { ...partie, runden: [...partie.runden, { eintraege }] }
}

export function setzeAnsicht(partie: Partie, ansicht: Ansicht): Partie {
  return { ...partie, ansicht }
}

function pruefeRunde(partie: Partie, rundenIndex: number): void {
  if (!Number.isInteger(rundenIndex) || rundenIndex < 0 || rundenIndex >= partie.runden.length) {
    throw new DomaenenFehler('Diese Runde gibt es nicht.')
  }
}

/** Korrigiert Punktwert und/oder „Phase geschafft“ eines Spielers in einer vergangenen Runde. */
export function korrigiereEintrag(
  partie: Partie,
  rundenIndex: number,
  spielerId: Id,
  aenderung: Partial<Eintrag>,
): Partie {
  pruefeOffen(partie)
  pruefeRunde(partie, rundenIndex)
  if (aenderung.punkte !== undefined) pruefePunkte(aenderung.punkte)
  const runde = partie.runden[rundenIndex]
  const alt = runde.eintraege[spielerId]
  if (!alt) throw new DomaenenFehler('In dieser Runde hat der Spieler nicht teilgenommen.')
  const neu = { ...runde, eintraege: { ...runde.eintraege, [spielerId]: { ...alt, ...aenderung } } }
  return { ...partie, runden: partie.runden.map((r, i) => (i === rundenIndex ? neu : r)) }
}

export function loescheRunde(partie: Partie, rundenIndex: number): Partie {
  pruefeOffen(partie)
  pruefeRunde(partie, rundenIndex)
  return { ...partie, runden: partie.runden.filter((_, i) => i !== rundenIndex) }
}

/** Ändert die Einstellungen dieser Partie (z. B. Hausregeln); das Spiel bleibt unverändert. */
export function aendereEinstellungen(partie: Partie, einstellungen: Einstellungen): Partie {
  pruefeOffen(partie)
  return { ...partie, einstellungen: pruefeEinstellungen(einstellungen) }
}

/** Nachzügler: nimmt erst ab der nächsten Runde teil. */
export function fuegeSpielerHinzu(partie: Partie, spieler: SpielerEingabe): Partie {
  pruefeOffen(partie)
  pruefeSpieler(spieler, partie.spieler.map((s) => s.kuerzel))
  const neu = { id: neueId(), name: spieler.name.trim(), kuerzel: spieler.kuerzel.trim() }
  return { ...partie, spieler: [...partie.spieler, neu] }
}

/** Entfernt einen Spieler, solange er keine Punktwerte hat. */
export function entferneSpieler(partie: Partie, spielerId: Id): Partie {
  pruefeOffen(partie)
  const spieler = partie.spieler.find((s) => s.id === spielerId)
  if (!spieler) throw new DomaenenFehler('Diesen Spieler gibt es in der Partie nicht.')
  if (partie.runden.some((r) => r.eintraege[spielerId])) {
    throw new DomaenenFehler(`${spieler.name} hat bereits Punktwerte und kann nicht entfernt werden.`)
  }
  if (partie.spieler.length === 1) throw new DomaenenFehler('Eine Partie braucht mindestens einen Spieler.')
  return { ...partie, spieler: partie.spieler.filter((s) => s.id !== spielerId) }
}

/** Beendet die Partie von Hand; danach ist sie schreibgeschützt. */
export function beendePartie(partie: Partie, jetzt: Date = new Date()): Partie {
  pruefeOffen(partie)
  return { ...partie, status: 'beendet', beendetAm: jetzt.toISOString() }
}
