import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, liste, rundenZellen, summen, tippe } from './helfer'

test('lässt beim Würfeln nach drei Nullen alles verfallen; Korrektur hebt den Verfall auf', async ({ page }) => {
  await legePartieAn(page, 'Würfeln', ['Helmut', 'Anna'])
  await erfasseRunde(page, [500, 300])
  await erfasseRunde(page, [null, 200])
  await erfasseRunde(page, [null, 0])
  await erfasseRunde(page, [null, 400])

  const verfall = liste(page).getByRole('button', { name: 'Runde 4, HE: 0, Verfall' })
  await expect(verfall).toHaveText('0 ↺')
  await expect(verfall).toHaveCSS('color', /rgb\((179, 38, 30|255, 138, 128)\)/)
  expect(await rundenZellen(page, 1)).toEqual(['500', '300'])
  expect(await summen(page)).toEqual(['0', '900'])

  await liste(page).getByRole('button', { name: 'Runde 2, HE: 0' }).click()
  const dialog = page.getByRole('dialog', { name: 'Punktwert korrigieren' })
  await tippe(dialog, 50)
  await dialog.getByRole('button', { name: 'Speichern' }).click()

  await expect(liste(page).getByRole('button', { name: /Verfall/ })).toHaveCount(0)
  expect(await summen(page)).toEqual(['550', '900'])
})
