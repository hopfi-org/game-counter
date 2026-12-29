import { kuerzelFehler } from './kuerzel'
import type { Einstellungen, Eintrag, Partie, Runde, Spiel, Spieler, Zustand } from './typen'

export const SCHEMA_VERSION = 1

export type ImportErgebnis = { ok: true; zustand: Zustand } | { ok: false; fehler: string }

/** Serialisiert den Gesamtzustand als versioniertes JSON-Dokument. */
export function exportiere(zustand: Zustand): string {
  return JSON.stringify({ app: 'game-counter', schemaVersion: SCHEMA_VERSION, ...zustand }, null, 2)
}

/** Liest ein Dokument aus {@link exportiere}; prüft es vollständig, bevor es den Zustand liefert. */
export function importiere(text: string): ImportErgebnis {
  let dokument: unknown
  try {
    dokument = JSON.parse(text)
  } catch {
    return { ok: false, fehler: 'Die Datei enthält kein gültiges JSON.' }
  }
  if (!istObjekt(dokument) || dokument.app !== 'game-counter') {
    return { ok: false, fehler: 'Die Datei ist keine Game-Counter-Sicherung.' }
  }
  if (dokument.schemaVersion !== SCHEMA_VERSION) {
    return {
      ok: false,
      fehler: `Die Sicherung hat die Version ${String(dokument.schemaVersion)}; unterstützt wird Version ${SCHEMA_VERSION}.`,
    }
  }
  try {
    const spiele = liste(dokument.spiele, 'Spiele').map(spiel)
    const partien = liste(dokument.partien, 'Partien').map(partie)
    eindeutig(spiele.map((s) => s.id), 'Doppelte Spiel-Ids.')
    eindeutig(partien.map((p) => p.id), 'Doppelte Partie-Ids.')
    return { ok: true, zustand: { spiele, partien } }
  } catch (e) {
    if (e instanceof UngueltigFehler) return { ok: false, fehler: `Die Sicherung ist beschädigt: ${e.message}` }
    throw e
  }
}

class UngueltigFehler extends Error {}

function ungueltig(was: string): never {
  throw new UngueltigFehler(was)
}

function eindeutig(ids: readonly string[], meldung: string): void {
  if (new Set(ids).size !== ids.length) ungueltig(meldung)
}

function istObjekt(wert: unknown): wert is Record<string, unknown> {
  return typeof wert === 'object' && wert !== null && !Array.isArray(wert)
}

function objekt(wert: unknown, was: string): Record<string, unknown> {
  return istObjekt(wert) ? wert : ungueltig(`${was} fehlt oder ist kein Objekt.`)
}

function liste(wert: unknown, was: string): unknown[] {
  return Array.isArray(wert) ? wert : ungueltig(`${was} fehlt oder ist keine Liste.`)
}

function text(wert: unknown, was: string): string {
  return typeof wert === 'string' && wert.trim() !== '' ? wert : ungueltig(`${was} fehlt.`)
}

function ganzzahl(wert: unknown, was: string): number {
  return Number.isSafeInteger(wert) ? (wert as number) : ungueltig(`${was} ist keine ganze Zahl.`)
}

function positiv(wert: unknown, was: string): number {
  const n = ganzzahl(wert, was)
  return n >= 1 ? n : ungueltig(`${was} muss mindestens 1 sein.`)
}

function zeitpunkt(wert: unknown, was: string): string {
  const t = text(wert, was)
  return Number.isNaN(Date.parse(t)) ? ungueltig(`${was} ist kein gültiger Zeitpunkt.`) : t
}

function einstellungen(wert: unknown): Einstellungen {
  const o = objekt(wert, 'Einstellungen')
  if (o.gewinnrichtung !== 'viel' && o.gewinnrichtung !== 'wenig') ungueltig('Unbekannte Gewinnrichtung.')
  return {
    gewinnrichtung: o.gewinnrichtung,
    ...(o.zielpunktzahl !== undefined && { zielpunktzahl: ganzzahl(o.zielpunktzahl, 'Zielpunktzahl') }),
    ...(o.phasen !== undefined && { phasen: positiv(o.phasen, 'Phasenanzahl') }),
    ...(o.nullerRegel !== undefined && { nullerRegel: positiv(o.nullerRegel, 'Nuller-Regel') }),
  }
}

function spiel(wert: unknown): Spiel {
  const o = objekt(wert, 'Spiel')
  return { id: text(o.id, 'Spiel-Id'), name: text(o.name, 'Spielname'), einstellungen: einstellungen(o.einstellungen) }
}

function spieler(wert: unknown): Spieler {
  const o = objekt(wert, 'Spieler')
  return { id: text(o.id, 'Spieler-Id'), name: text(o.name, 'Spielername'), kuerzel: text(o.kuerzel, 'Kürzel') }
}

function eintrag(wert: unknown): Eintrag {
  const o = objekt(wert, 'Eintrag')
  if (typeof o.phaseGeschafft !== 'boolean') ungueltig('„Phase geschafft“ fehlt.')
  return { punkte: ganzzahl(o.punkte, 'Punktwert'), phaseGeschafft: o.phaseGeschafft }
}

function runde(wert: unknown, spielerIds: ReadonlySet<string>): Runde {
  const eintraege = objekt(objekt(wert, 'Runde').eintraege, 'Einträge der Runde')
  return {
    eintraege: Object.fromEntries(
      Object.entries(eintraege).map(([id, e]) => {
        if (!spielerIds.has(id)) ungueltig('Eine Runde enthält einen unbekannten Spieler.')
        return [id, eintrag(e)]
      }),
    ),
  }
}

function partie(wert: unknown): Partie {
  const o = objekt(wert, 'Partie')
  const sp = liste(o.spieler, 'Spieler der Partie').map(spieler)
  sp.forEach((s, i) => {
    if (kuerzelFehler(s.kuerzel, sp.slice(0, i).map((v) => v.kuerzel))) ungueltig('Doppelte Kürzel in einer Partie.')
  })
  if (sp.length === 0) ungueltig('Eine Partie hat keine Spieler.')
  eindeutig(sp.map((s) => s.id), 'Doppelte Spieler-Ids in einer Partie.')
  const ids = new Set(sp.map((s) => s.id))
  if (o.status !== 'offen' && o.status !== 'beendet') ungueltig('Unbekannter Status einer Partie.')
  if (o.ansicht !== 'liste' && o.ansicht !== 'summe') ungueltig('Unbekannte Ansicht einer Partie.')
  return {
    id: text(o.id, 'Partie-Id'),
    spielId: text(o.spielId, 'Spiel-Id der Partie'),
    spielName: text(o.spielName, 'Spielname der Partie'),
    einstellungen: einstellungen(o.einstellungen),
    spieler: sp,
    runden: liste(o.runden, 'Runden').map((r) => runde(r, ids)),
    status: o.status,
    erstelltAm: zeitpunkt(o.erstelltAm, 'Erstellzeitpunkt'),
    ...(o.beendetAm !== undefined && { beendetAm: zeitpunkt(o.beendetAm, 'Endzeitpunkt') }),
    ansicht: o.ansicht,
  }
}
