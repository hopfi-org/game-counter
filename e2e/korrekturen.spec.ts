import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, liste, rundenZellen, summen, tippe } from './helfer'

test('korrigiert einen einzelnen Punktwert durch Antippen der Zelle', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  await erfasseRunde(page, [10, 20])
  await erfasseRunde(page, [5, 5])

  await liste(page).getByRole('button', { name: 'Runde 1, AN: 20' }).click()
  const dialog = page.getByRole('dialog', { name: 'Punktwert korrigieren' })
  await expect(dialog.getByLabel('Punktwert')).toHaveText('20')
  await dialog.getByRole('button', { name: 'Ziffer löschen' }).click()
  await dialog.getByRole('button', { name: 'Ziffer löschen' }).click()
  await tippe(dialog, -2)
  await dialog.getByRole('button', { name: 'Speichern' }).click()

  expect(await rundenZellen(page, 1)).toEqual(['10', '-2'])
  expect(await rundenZellen(page, 2)).toEqual(['5', '5'])
  expect(await summen(page)).toEqual(['15', '3'])
})

test('Abbrechen der Korrektur lässt den Wert unverändert', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut'])
  await erfasseRunde(page, [10])
  await liste(page).getByRole('button', { name: 'Runde 1, HE: 10' }).click()
  const dialog = page.getByRole('dialog', { name: 'Punktwert korrigieren' })
  await tippe(dialog, 5)
  await dialog.getByRole('button', { name: 'Abbrechen' }).click()
  expect(await summen(page)).toEqual(['10'])
})

test('löscht eine Runde nach Rückfrage', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  await erfasseRunde(page, [1, 2])
  await erfasseRunde(page, [30, 40])
  await erfasseRunde(page, [5, 6])

  page.once('dialog', (d) => d.dismiss())
  await liste(page).getByRole('button', { name: 'Runde 2 löschen' }).click()
  await expect(liste(page).locator('tbody tr')).toHaveCount(3)

  page.once('dialog', (d) => d.accept())
  await liste(page).getByRole('button', { name: 'Runde 2 löschen' }).click()
  await expect(liste(page).locator('tbody tr')).toHaveCount(2)
  expect(await rundenZellen(page, 2)).toEqual(['5', '6'])
  expect(await summen(page)).toEqual(['6', '8'])
})
