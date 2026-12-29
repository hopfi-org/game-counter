import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, liste, rundenZellen, summen } from './helfer'

test('fügt einen Nachzügler hinzu; frühere Runden gelten als nicht teilgenommen', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  await erfasseRunde(page, [10, 20])

  await page.getByRole('button', { name: 'Spieler', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Spieler verwalten' })
  await dialog.getByLabel('Name des neuen Spielers').fill('Kurt')
  await expect(dialog.getByLabel('Kürzel des neuen Spielers')).toHaveValue('KU')
  await dialog.getByRole('button', { name: 'Hinzufügen' }).click()
  await dialog.getByRole('button', { name: 'Fertig' }).click()

  await expect(liste(page).getByRole('columnheader', { name: 'KU' })).toBeVisible()
  await expect(liste(page).getByLabel('Runde 1, KU: nicht teilgenommen')).toHaveText('–')

  await erfasseRunde(page, [5, 5, 0])
  expect(await rundenZellen(page, 1)).toEqual(['10', '20', '–'])
  expect(await rundenZellen(page, 2)).toEqual(['5', '5', '0'])
  expect(await summen(page)).toEqual(['15', '25', '0'])
})

test('verweigert das Entfernen eines Spielers mit Punktwerten', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  await erfasseRunde(page, [10, 20])

  await page.getByRole('button', { name: 'Spieler', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Spieler verwalten' })
  await dialog.getByRole('button', { name: 'Anna entfernen' }).click()
  await expect(dialog.getByRole('alert')).toHaveText('Anna hat bereits Punktwerte und kann nicht entfernt werden.')

  await dialog.getByLabel('Name des neuen Spielers').fill('Kurt')
  await dialog.getByRole('button', { name: 'Hinzufügen' }).click()
  await dialog.getByRole('button', { name: 'Kurt entfernen' }).click()
  await expect(dialog.getByRole('list', { name: 'Spieler der Partie' }).getByRole('listitem')).toHaveCount(2)
})
