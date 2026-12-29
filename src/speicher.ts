import { exportiere, importiere, neuerZustand } from './domain'
import type { Zustand } from './domain'

// Dünner Adapter: legt den Gesamtzustand mit derselben Serialisierung wie der
// Export in localStorage ab.
const SCHLUESSEL = 'game-counter:zustand'

export function ladeZustand(): Zustand {
  const text = localStorage.getItem(SCHLUESSEL)
  if (text === null) {
    // Allererster Start: mitgelieferte Spiele sofort festschreiben.
    const zustand = neuerZustand()
    speichereZustand(zustand)
    return zustand
  }
  const ergebnis = importiere(text)
  if (ergebnis.ok) return ergebnis.zustand
  // Unlesbare Daten nicht stillschweigend überschreiben: zur Sicherheit ablegen.
  localStorage.setItem(`${SCHLUESSEL}:defekt:${Date.now()}`, text)
  console.error('Gespeicherter Zustand unlesbar:', ergebnis.fehler)
  return neuerZustand()
}

export function speichereZustand(zustand: Zustand): void {
  localStorage.setItem(SCHLUESSEL, exportiere(zustand))
}
