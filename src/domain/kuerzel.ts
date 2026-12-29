import { neueId } from './id'
import type { Spieler, SpielerEingabe } from './typen'
import { DomaenenFehler } from './typen'

function normalisiert(kuerzel: string): string {
  return kuerzel.trim().toLocaleUpperCase('de')
}

function istVergeben(kuerzel: string, vergeben: readonly string[]): boolean {
  const k = normalisiert(kuerzel)
  return vergeben.some((v) => normalisiert(v) === k)
}

/**
 * Schlägt ein Kürzel aus den ersten zwei Buchstaben des Namens vor; bei Kollision
 * drei Buchstaben, sonst die zwei Buchstaben mit angehängter Ziffer.
 */
export function schlageKuerzelVor(name: string, vergeben: readonly string[]): string {
  const buchstaben = [...name.normalize('NFC')].filter((z) => /\p{L}/u.test(z)).join('')
  if (!buchstaben) return ''
  const basis = buchstaben.slice(0, 2).toLocaleUpperCase('de')
  const kandidaten = [basis, buchstaben.slice(0, 3).toLocaleUpperCase('de')]
  for (const k of kandidaten) if (!istVergeben(k, vergeben)) return k
  for (let n = 2; ; n++) {
    const k = `${basis}${n}`
    if (!istVergeben(k, vergeben)) return k
  }
}

/** Liefert eine Fehlermeldung, wenn das Kürzel leer oder schon vergeben ist. */
export function kuerzelFehler(kuerzel: string, vergeben: readonly string[]): string | undefined {
  if (!kuerzel.trim()) return 'Bitte ein Kürzel eingeben.'
  if (istVergeben(kuerzel, vergeben)) return `Das Kürzel „${normalisiert(kuerzel)}“ ist bereits vergeben.`
  return undefined
}

/** Prüft einen neuen Spieler gegen die bereits vorhandenen Kürzel. */
export function pruefeSpieler(spieler: SpielerEingabe, vergeben: readonly string[]): void {
  if (!spieler.name.trim()) throw new DomaenenFehler('Bitte für jeden Spieler einen Namen eingeben.')
  const fehler = kuerzelFehler(spieler.kuerzel, vergeben)
  if (fehler) throw new DomaenenFehler(fehler)
}

/** Legt einen Spieler an; das Kürzel wird in Großbuchstaben gespeichert. */
export function neuerSpieler(eingabe: SpielerEingabe): Spieler {
  return { id: neueId(), name: eingabe.name.trim(), kuerzel: normalisiert(eingabe.kuerzel) }
}
