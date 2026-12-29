import { expect } from '@playwright/test'
import type { Locator, Page } from '@playwright/test'

/** Legt über „Neue Partie“ eine Partie des Spiels mit den Spielern an. */
export async function legePartieAn(page: Page, spiel: string, namen: string[]) {
  await page.goto('./')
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

/** Inhalt der Summenzeile (ohne Beschriftung und Aktionsspalte). */
export async function summen(page: Page) {
  return (await liste(page).locator('tfoot tr td:not(:last-child)').allInnerTexts()).map((t) => t.trim())
}

/** Zellen einer Runde (1-basiert), ohne Rundennummer. */
export async function rundenZellen(page: Page, runde: number) {
  const zeile = liste(page).locator('tbody tr').nth(runde - 1)
  return (await zeile.locator('td:not(:last-child)').allInnerTexts()).map((t) => t.trim())
}

/** Zeilen der Summenansicht als „Rang Kürzel Punkte“, z. B. „1. AN 40“. */
export async function summenZeilen(page: Page) {
  const zeilen = page.getByRole('list', { name: 'Stand nach Rang' }).getByRole('listitem')
  return (await zeilen.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim())
}

export async function waehleAnsicht(page: Page, ansicht: 'Liste' | 'Summe') {
  await page.getByRole('group', { name: 'Ansicht' }).getByRole('button', { name: ansicht }).click()
}
