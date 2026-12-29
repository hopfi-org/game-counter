import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, liste, rundenZellen, summen, rundenZeilen, tippe } from './helfer'

test('schlägt Kürzel vor und verhindert doppelte Kürzel', async ({ page }) => {
  await page.goto('./#/')
  await page.getByRole('link', { name: 'Neue Partie' }).click()
  await page.getByLabel('Spiel', { exact: true }).selectOption({ label: 'Freies Spiel' })
  const formular = page.getByRole('group', { name: 'Spieler' })
  await formular.getByLabel('Name von Spieler 1').fill('Helmut')
  await expect(formular.getByLabel('Kürzel von Spieler 1')).toHaveValue('HE')
  await formular.getByRole('button', { name: 'Spieler hinzufügen' }).click()
  await formular.getByLabel('Name von Spieler 2').fill('Helga')
  await expect(formular.getByLabel('Kürzel von Spieler 2')).toHaveValue('HEL')

  await formular.getByLabel('Kürzel von Spieler 2').fill('he')
  await page.getByRole('button', { name: 'Partie starten' }).click()
  await expect(page.getByRole('alert')).toContainText('bereits vergeben')

  await formular.getByLabel('Kürzel von Spieler 2').fill('HG')
  await page.getByRole('button', { name: 'Partie starten' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Freies Spiel' })).toBeVisible()
  await expect(liste(page).getByRole('columnheader')).toHaveText(['Runde#', 'HE', 'HG', 'Aktionen'])
})

test('erfasst Runden mit Ziffernblock und summiert sie', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna', 'Kurt'])

  await erfasseRunde(page, [12, null, 30])
  await erfasseRunde(page, [-5, 8, 105])

  expect(await rundenZellen(page, 1)).toEqual(['12', '0', '30'])
  expect(await rundenZellen(page, 2)).toEqual(['-5', '8', '105'])
  expect(await summen(page)).toEqual(['7', '8', '135'])
})

test('zeigt in der Eingabe den Spieler groß an und verwirft beim Abbrechen', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  await page.getByRole('button', { name: 'Neue Runde' }).click()
  const dialog = page.getByRole('dialog', { name: 'Neue Runde' })
  await expect(dialog.getByRole('heading', { name: 'HE' })).toBeVisible()
  await tippe(dialog, 42)
  await expect(dialog.getByLabel('Punktwert')).toHaveText('42')
  await dialog.getByRole('button', { name: 'Weiter' }).click()
  await expect(dialog.getByRole('heading', { name: 'AN' })).toBeVisible()
  await dialog.getByRole('button', { name: 'Abbrechen' }).click()

  await expect(dialog).toBeHidden()
  await expect(rundenZeilen(page)).toHaveCount(0)
  expect(await summen(page)).toEqual(['0', '0'])
})

test('zeigt beim Antippen eines Kürzels den vollen Namen', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  const kuerzel = liste(page).getByRole('button', { name: 'AN', exact: true })
  await expect(kuerzel).toHaveAttribute('title', 'Anna')
  await kuerzel.click()
  await expect(page.getByRole('tooltip')).toHaveText('Anna')
  await expect(page.getByRole('tooltip')).toBeHidden({ timeout: 4000 })
})

test('behält Partie und Runden nach dem Neuladen', async ({ page }) => {
  await legePartieAn(page, 'Freies Spiel', ['Helmut', 'Anna'])
  await erfasseRunde(page, [10, -3])
  await page.reload()

  await expect(page.getByRole('heading', { level: 1, name: 'Freies Spiel' })).toBeVisible()
  expect(await rundenZellen(page, 1)).toEqual(['10', '-3'])
  expect(await summen(page)).toEqual(['10', '-3'])
})
