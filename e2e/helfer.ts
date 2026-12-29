import { expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

/** Legt über „Neue Partie“ eine Partie des Spiels mit den Spielern an. */
export async function legePartieAn(page: Page, spiel: string, namen: string[]) {
  await page.goto('./#/')
  await page.getByRole('link', { name: 'Neue Partie' }).click()
  await page.getByLabel('Spiel', { exact: true }).selectOption({ label: spiel })
  await setzeSpieler(page, namen)
  await page.getByRole('button', { name: 'Partie starten' }).click()
  await expect(page.getByRole('heading', { level: 1, name: spiel })).toBeVisible()
}

/** Füllt die Spielerliste des Formulars „Neue Partie“ genau mit diesen Namen. */
export async function setzeSpieler(page: Page, namen: string[]) {
  const formular = page.getByRole('group', { name: 'Spieler' })
  while ((await formular.getByLabel(/^Name von Spieler/).count()) > namen.length) {
    await formular.getByRole('button', { name: /entfernen$/ }).last().click()
  }
  for (const [i, name] of namen.entries()) {
    if ((await formular.getByLabel(`Name von Spieler ${i + 1}`).count()) === 0) {
      await formular.getByRole('button', { name: 'Spieler hinzufügen' }).click()
    }
    await formular.getByLabel(`Name von Spieler ${i + 1}`).fill(name)
  }
}

/** Tippt einen Punktwert auf dem Ziffernblock; `null` lässt ihn leer. */
export async function tippe(dialog: Locator, wert: number | null) {
  if (wert === null) return
  const block = dialog.getByRole('group', { name: 'Ziffernblock' })
  for (const ziffer of String(Math.abs(wert))) {
    await block.getByRole('button', { name: ziffer, exact: true }).click()
  }
  if (wert < 0) await block.getByRole('button', { name: 'Vorzeichen wechseln' }).click()
}

/** Erfasst eine Runde: ein Punktwert pro Spieler in Spielerreihenfolge. */
export async function erfasseRunde(page: Page, werte: (number | null)[], phasen: boolean[] = []) {
  await page.getByRole('button', { name: 'Neue Runde' }).click()
  const dialog = page.getByRole('dialog', { name: 'Neue Runde' })
  for (const [i, wert] of werte.entries()) {
    await tippe(dialog, wert)
    if (phasen[i]) await dialog.getByLabel('Phase geschafft').check()
    await dialog.getByRole('button', { name: i === werte.length - 1 ? 'Speichern' : 'Weiter' }).click()
  }
  await expect(dialog).toBeHidden()
}

export function liste(page: Page) {
  return page.getByRole('table', { name: 'Runden' })
}

/** Texte der Spielerzellen einer Tabellenzeile (ohne Zeilenkopf und Aktionsspalte). */
async function spielerZellen(zeile: Locator) {
  const texte = (await zeile.getByRole('cell').allInnerTexts()).map((t) => t.trim())
  return texte.slice(0, -1)
}

/** Inhalt der Summenzeile. */
export async function summen(page: Page) {
  return spielerZellen(liste(page).getByRole('row').last())
}

/** Zellen einer Runde (1-basiert). */
export async function rundenZellen(page: Page, runde: number) {
  return spielerZellen(liste(page).getByRole('row').nth(runde))
}

/** Zeilen der Runden: alle Zeilen ohne Kopf- und Summenzeile. */
export function rundenZeilen(page: Page) {
  return liste(page).getByRole('row').filter({ has: page.getByRole('button', { name: /^Runde \d+ löschen$/ }) })
}

/** Zeilen der Summenansicht als „Rang Kürzel Punkte“, z. B. „1. AN 40“. */
export async function summenZeilen(page: Page) {
  const zeilen = page.getByRole('list', { name: 'Stand nach Rang' }).getByRole('listitem')
  return (await zeilen.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim())
}

export async function waehleAnsicht(page: Page, ansicht: 'Liste' | 'Summe') {
  await page.getByRole('group', { name: 'Ansicht' }).getByRole('button', { name: ansicht }).click()
}
