import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { erfasseRunde, legePartieAn, rundenZellen, summen } from './helfer'

test('stellt den Stand aus einer exportierten Datei wieder her', async ({ page }, testInfo) => {
  await legePartieAn(page, 'Flip 7', ['Helmut', 'Anna'])
  await erfasseRunde(page, [30, -5])
  const partieUrl = page.url()

  await page.goto('./#/')
  await page.getByRole('link', { name: 'Datensicherung' }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportieren' }).click()
  const datei = testInfo.outputPath('sicherung.json')
  await (await download).saveAs(datei)
  const dokument = JSON.parse(await readFile(datei, 'utf8'))
  expect(dokument.schemaVersion).toBe(1)
  expect(dokument.spiele).toHaveLength(4)
  expect(dokument.partien).toHaveLength(1)

  // Daten ändern: Partie löschen.
  await page.goto(partieUrl)
  page.once('dialog', (d) => d.accept())
  await page.getByRole('button', { name: 'Partie löschen' }).click()
  await expect(page.getByRole('list', { name: 'Offene Partien' })).toHaveCount(0)

  await page.getByRole('link', { name: 'Datensicherung' }).click()
  page.once('dialog', (d) => d.accept())
  await page.getByLabel('Sicherung importieren').setInputFiles(datei)
  await expect(page.getByRole('status')).toHaveText('Sicherung importiert: 4 Spiele, 1 Partie.')

  await page.goto(partieUrl)
  expect(await rundenZellen(page, 1)).toEqual(['30', '-5'])
  expect(await summen(page)).toEqual(['30', '-5'])
})

test('lehnt eine ungültige Datei ab und lässt die Daten unverändert', async ({ page }) => {
  await legePartieAn(page, 'Flip 7', ['Helmut'])
  await page.goto('./#/')
  await page.getByRole('link', { name: 'Datensicherung' }).click()
  await page.getByLabel('Sicherung importieren').setInputFiles({
    name: 'kaputt.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"hallo": "welt"}'),
  })
  await expect(page.getByRole('alert')).toContainText('keine Game-Counter-Sicherung')

  await page.goto('./#/')
  await expect(page.getByRole('list', { name: 'Offene Partien' }).getByRole('listitem')).toHaveCount(1)
})
