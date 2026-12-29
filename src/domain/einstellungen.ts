import type { Einstellungen } from './typen'
import { DomaenenFehler } from './typen'

/** Prüft Einstellungen eines Spiels bzw. einer Partie und liefert eine bereinigte Kopie. */
export function pruefeEinstellungen(e: Einstellungen): Einstellungen {
  if (e.gewinnrichtung !== 'viel' && e.gewinnrichtung !== 'wenig') {
    throw new DomaenenFehler('Bitte „Viel gewinnt“ oder „Wenig gewinnt“ wählen.')
  }
  if (e.zielpunktzahl !== undefined && !Number.isSafeInteger(e.zielpunktzahl)) {
    throw new DomaenenFehler('Die Zielpunktzahl muss eine ganze Zahl sein.')
  }
  if (e.phasen !== undefined && !(Number.isSafeInteger(e.phasen) && e.phasen >= 1)) {
    throw new DomaenenFehler('Die Anzahl der Phasen muss eine ganze Zahl ab 1 sein.')
  }
  if (e.nullerRegel !== undefined && !(Number.isSafeInteger(e.nullerRegel) && e.nullerRegel >= 1)) {
    throw new DomaenenFehler('Die Anzahl der Nullen für die Nuller-Regel muss eine ganze Zahl ab 1 sein.')
  }
  return {
    gewinnrichtung: e.gewinnrichtung,
    ...(e.zielpunktzahl !== undefined && { zielpunktzahl: e.zielpunktzahl }),
    ...(e.phasen !== undefined && { phasen: e.phasen }),
    ...(e.nullerRegel !== undefined && { nullerRegel: e.nullerRegel }),
  }
}
