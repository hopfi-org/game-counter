import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, liste, summenZeilen, waehleAnsicht } from './helfer'

test('zählt abgehakte Phasen und zeigt sie neben dem Kürzel', async ({ page }) => {
  await legePartieAn(page, 'Phase 10', ['Kühn', 'Anna'])
  await expect(liste(page).getByRole('columnheader', { name: /KÜ · 1/ })).toBeVisible()

  await erfasseRunde(page, [10, 50], [true, false])
  await erfasseRunde(page, [20, 5], [true, true])

  await expect(liste(page).getByRole('columnheader', { name: /KÜ · 3/ })).toBeVisible()
  await expect(liste(page).getByRole('columnheader', { name: /AN · 2/ })).toBeVisible()
  await expect(liste(page).getByRole('button', { name: 'Runde 1, KÜ: 10, Phase geschafft' })).toBeVisible()
})

test('reiht in der Summe nach Phase vor Punkten', async ({ page }) => {
  await legePartieAn(page, 'Phase 10', ['Kühn', 'Anna', 'Bert'])
  await erfasseRunde(page, [60, 5, 30], [true, false, true])
  await erfasseRunde(page, [50, 5, 10], [true, false, false])

  await waehleAnsicht(page, 'Summe')
  expect(await summenZeilen(page)).toEqual(['1. KÜ · 3 (führt) 110', '2. BE · 2 40', '3. AN · 1 10'])
})

test('ändert das Häkchen einer vergangenen Runde', async ({ page }) => {
  await legePartieAn(page, 'Phase 10', ['Kühn'])
  await erfasseRunde(page, [10], [true])
  await liste(page).getByRole('button', { name: 'Runde 1, KÜ: 10, Phase geschafft' }).click()
  const dialog = page.getByRole('dialog', { name: 'Punktwert korrigieren' })
  await expect(dialog.getByLabel('Phase geschafft')).toBeChecked()
  await dialog.getByLabel('Phase geschafft').uncheck()
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await expect(liste(page).getByRole('columnheader', { name: /KÜ · 1/ })).toBeVisible()
})

test('zeigt keinen Phasen-Haken bei Spielen ohne Phasen', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Kühn'])
  await page.getByRole('button', { name: 'Neue Runde' }).click()
  await expect(page.getByRole('dialog', { name: 'Neue Runde' }).getByLabel('Phase geschafft')).toHaveCount(0)
})
