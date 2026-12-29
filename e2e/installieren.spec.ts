import { expect, test } from '@playwright/test'

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'

/** Stellt das Installationsangebot eines Chromium-Browsers nach. */
async function bieteInstallationAn(page: import('@playwright/test').Page) {
  await page.evaluate(() => {
    const angebot = new Event('beforeinstallprompt', { cancelable: true }) as Event & Record<string, unknown>
    angebot.prompt = () => {
      ;(window as unknown as Record<string, unknown>).installationsdialog = true
      return Promise.resolve()
    }
    angebot.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' })
    window.dispatchEvent(angebot)
  })
}

const knopf = (page: import('@playwright/test').Page) => page.getByRole('button', { name: 'App installieren' })

test.describe('Chromium', () => {
  test('zeigt ohne Installationsangebot keinen Knopf', async ({ page }) => {
    await page.goto('./#/')
    await expect(page.getByRole('link', { name: 'Neue Partie' })).toBeVisible()
    await expect(knopf(page)).toHaveCount(0)
  })

  test('löst über den Knopf den Installationsdialog aus', async ({ page }) => {
    await page.goto('./#/')
    await bieteInstallationAn(page)
    await knopf(page).click()
    expect(await page.evaluate(() => (window as unknown as Record<string, unknown>).installationsdialog)).toBe(true)
    await expect(knopf(page)).toHaveCount(0)
  })

  test('zeigt keinen Knopf, wenn die App installiert läuft', async ({ page }) => {
    await page.addInitScript(() => {
      const original = window.matchMedia.bind(window)
      window.matchMedia = (query: string) =>
        query.includes('display-mode: standalone') ? ({ ...original(query), matches: true } as MediaQueryList) : original(query)
    })
    await page.goto('./#/')
    await bieteInstallationAn(page)
    await expect(page.getByRole('link', { name: 'Neue Partie' })).toBeVisible()
    await expect(knopf(page)).toHaveCount(0)
  })
})

test.describe('iPhone', () => {
  test.use({ userAgent: IPHONE })

  test('erklärt die Installation über „Zum Home-Bildschirm“', async ({ page }) => {
    await page.goto('./#/')
    await knopf(page).click()
    const hinweis = page.getByRole('dialog', { name: 'App installieren' })
    await expect(hinweis).toContainText('Zum Home-Bildschirm')
    await hinweis.getByRole('button', { name: 'Schließen' }).click()
    await expect(hinweis).toBeHidden()
  })
})
