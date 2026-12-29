import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, liste, summenZeilen, waehleAnsicht } from './helfer'

test('zeigt die Summe nach Rang und hebt den Führenden hervor', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna', 'Kurt'])
  await erfasseRunde(page, [10, 25, 5])
  await erfasseRunde(page, [10, 15, 5])

  await expect(liste(page).getByRole('columnheader', { name: /AN.*führt/ })).toBeVisible()

  await waehleAnsicht(page, 'Summe')
  await expect(page.getByRole('group', { name: 'Ansicht' }).getByRole('button', { name: 'Summe' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  expect(await summenZeilen(page)).toEqual(['1. AN (führt) 40', '2. HE 20', '3. KU 10'])
})

test('vergibt bei Gleichstand denselben Rang', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna', 'Kurt'])
  await erfasseRunde(page, [20, 20, 5])
  await waehleAnsicht(page, 'Summe')
  expect(await summenZeilen(page)).toEqual(['1. HE (führt) 20', '1. AN (führt) 20', '3. KU 5'])
})

test('merkt sich die Ansicht pro Partie über ein Neuladen hinweg', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  await erfasseRunde(page, [1, 2])
  await waehleAnsicht(page, 'Summe')
  await page.reload()
  await expect(page.getByRole('list', { name: 'Stand nach Rang' })).toBeVisible()

  await legePartieAn(page, 'Freies Spiel', ['Kurt'])
  await expect(liste(page)).toBeVisible()
})
