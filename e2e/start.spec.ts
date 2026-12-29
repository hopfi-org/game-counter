import { expect, test } from '@playwright/test'
import { legePartieAn } from './helfer'

test('öffnet beim Start direkt die offene Partie', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut'])
  await legePartieAn(page, 'Würfeln', ['Anna'])

  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1, name: 'Würfeln' })).toBeVisible()

  // Die Übersicht bleibt erreichbar.
  await page.getByRole('link', { name: 'Zurück zur Übersicht' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Game Counter' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Game Counter' })).toBeVisible()
})

test('zeigt beim Start die Übersicht, wenn keine Partie offen ist', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut'])
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Partie beenden' }).click()

  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1, name: 'Game Counter' })).toBeVisible()
})
