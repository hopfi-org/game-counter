import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn } from './helfer'

test('bringt die mitgelieferten Spiele mit; gelöschte kommen nicht wieder', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Spiele' }).click()
  const spiele = page.getByRole('list', { name: 'Spiele' }).getByRole('listitem')
  await expect(spiele.locator('strong')).toHaveText(['Phase 10', 'Flip 7', 'Würfeln', 'Freies Spiel'])
  await expect(spiele.nth(2)).toContainText('Viel gewinnt · Ziel 10.000 · Nuller-Regel 3')

  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Flip 7 löschen' }).click()
  await expect(spiele.locator('strong')).toHaveText(['Phase 10', 'Würfeln', 'Freies Spiel'])
  await page.reload()
  await expect(spiele.locator('strong')).toHaveText(['Phase 10', 'Würfeln', 'Freies Spiel'])
})

test('zeigt bei Flip 7 einen Hinweis, sobald jemand 200 Punkte erreicht', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut', 'Anna'])
  await erfasseRunde(page, [150, 120])
  await expect(page.getByRole('status')).toBeHidden()
  await erfasseRunde(page, [50, 30])
  await expect(page.getByRole('status')).toContainText('Zielpunktzahl 200 erreicht: HE')
  // Die Partie läuft weiter.
  await erfasseRunde(page, [10, 100])
  await expect(page.getByRole('status')).toContainText('Zielpunktzahl 200 erreicht: HE, AN')
})

test('legt ein eigenes Spiel an und startet daraus eine Partie', async ({ page }) => {
  await page.goto('./')
  await page.getByRole('link', { name: 'Spiele' }).click()
  await page.getByRole('link', { name: 'Neues Spiel' }).click()
  await page.getByLabel('Name').fill('Rommé')
  await page.getByLabel('Wenig gewinnt').check()
  await page.getByLabel('Zielpunktzahl', { exact: true }).check()
  await page.getByLabel('Zielpunktzahl in Punkten').fill('500')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByRole('list', { name: 'Spiele' })).toContainText('Rommé')

  await legePartieAn(page, 'Rommé', ['Helmut', 'Anna'])
  await erfasseRunde(page, [100, 500])
  await expect(page.getByRole('status')).toContainText('Zielpunktzahl 500 erreicht: AN')
})

test('bearbeitet ein Spiel, ohne bestehende Partien zu verändern', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut'])
  const partieUrl = page.url()

  await page.goto('./')
  await page.getByRole('link', { name: 'Spiele' }).click()
  await page.getByRole('link', { name: 'Flip 7 bearbeiten' }).click()
  await page.getByLabel('Zielpunktzahl in Punkten').fill('50')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(page.getByRole('list', { name: 'Spiele' })).toContainText('Ziel 50')

  await page.goto(partieUrl)
  await erfasseRunde(page, [100])
  await expect(page.getByRole('status')).toBeHidden()
})

test('ändert Einstellungen nur für die laufende Partie', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut'])
  await page.getByRole('button', { name: 'Einstellungen' }).click()
  const dialog = page.getByRole('dialog', { name: 'Einstellungen der Partie' })
  await dialog.getByLabel('Zielpunktzahl in Punkten').fill('100')
  await dialog.getByRole('button', { name: 'Speichern' }).click()
  await erfasseRunde(page, [120])
  await expect(page.getByRole('status')).toContainText('Zielpunktzahl 100 erreicht')

  await page.goto('./')
  await page.getByRole('link', { name: 'Spiele' }).click()
  await expect(page.getByRole('list', { name: 'Spiele' }).getByRole('listitem').nth(1)).toContainText('Ziel 200')
})
