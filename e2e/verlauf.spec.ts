import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, liste, summenZeilen } from './helfer'

test('listet offene und beendete Partien; beendete sind schreibgeschützt', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut', 'Anna'])
  await erfasseRunde(page, [30, 50])
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Partie beenden' }).click()

  await expect(page.getByText(/Endstand – beendet am/)).toBeVisible()
  expect(await summenZeilen(page)).toEqual(['1. AN (führt) 50', '2. HE 30'])
  await expect(page.getByRole('button', { name: 'Neue Runde' })).toHaveCount(0)
  await page.getByRole('group', { name: 'Ansicht' }).getByRole('button', { name: 'Liste' }).click()
  await expect(liste(page).getByRole('button', { name: /Runde 1/ })).toHaveCount(0)

  await legePartieAn(page, 'Würfeln', ['Kurt'])
  await page.goto('./')
  const offene = page.getByRole('list', { name: 'Offene Partien' }).getByRole('listitem')
  const beendete = page.getByRole('list', { name: 'Beendete Partien' }).getByRole('listitem')
  await expect(offene).toHaveCount(1)
  await expect(offene).toContainText('Würfeln')
  await expect(offene).toContainText('KU')
  await expect(beendete).toHaveCount(1)
  await expect(beendete).toContainText('Flip 7')
  await expect(beendete).toContainText('HE, AN')
  await expect(beendete).toContainText(/\d{4}/)

  await offene.getByRole('link').click()
  await expect(page.getByRole('heading', { level: 1, name: 'Würfeln' })).toBeVisible()
})

test('löscht eine Partie nach Rückfrage', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut'])
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Partie löschen' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Game Counter' })).toBeVisible()
  await expect(page.getByRole('list', { name: 'Offene Partien' })).toHaveCount(0)
})

test('schlägt die Spieler der letzten Partie desselben Spiels vor', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut', 'Anna', 'Kurt'])
  await legePartieAn(page, 'Würfeln', ['Zoe'])

  await page.goto('./')
  await page.getByRole('link', { name: 'Neue Partie' }).click()
  await page.getByLabel('Spiel', { exact: true }).selectOption({ label: 'Flip 7' })
  const formular = page.getByRole('group', { name: 'Spieler' })
  await expect(formular.getByLabel(/^Name von Spieler/)).toHaveCount(3)
  await expect(formular.getByLabel('Name von Spieler 1')).toHaveValue('Helmut')

  // Phase 10 wurde noch nie gespielt: letzte Partie überhaupt.
  await page.getByLabel('Spiel', { exact: true }).selectOption({ label: 'Phase 10' })
  await expect(formular.getByLabel(/^Name von Spieler/)).toHaveCount(1)
  await expect(formular.getByLabel('Name von Spieler 1')).toHaveValue('Zoe')

  await page.getByLabel('Spiel', { exact: true }).selectOption({ label: 'Flip 7' })
  await formular.getByRole('button', { name: 'Spieler 2 entfernen' }).click()
  await formular.getByRole('button', { name: 'Spieler 2 nach oben' }).click()
  await formular.getByRole('button', { name: 'Spieler hinzufügen' }).click()
  await formular.getByLabel('Name von Spieler 3').fill('Bea')
  await page.getByRole('button', { name: 'Partie starten' }).click()

  await expect(liste(page).getByRole('columnheader')).toHaveText(['Runde#', 'KU', 'HE', 'BE', 'Aktionen'])
})
