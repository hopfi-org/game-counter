import { expect, test } from '@playwright/test'

test('zeigt die deutschsprachige Startseite', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1, name: 'Game Counter' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
  await expect(page).toHaveTitle('Game Counter')
})

test('liefert ein installierbares Manifest', async ({ page, request }) => {
  await page.goto('./')
  const href = await page.locator('link[rel="manifest"]').getAttribute('href')
  expect(href).toBeTruthy()
  const manifest = await (await request.get(new URL(href!, page.url()).href)).json()
  expect(manifest.name).toBe('Game Counter')
  expect(manifest.lang).toBe('de')
  expect(manifest.display).toBe('standalone')
  expect(manifest.start_url).toBe('/game-counter/')
  expect(manifest.scope).toBe('/game-counter/')
  const sizes = manifest.icons.map((icon: { sizes: string }) => icon.sizes)
  expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']))
  for (const icon of manifest.icons as { src: string }[]) {
    const response = await request.get(new URL(icon.src, new URL(href!, page.url())).href)
    expect(response.ok(), icon.src).toBe(true)
  }
})

test('startet nach einmaligem Laden auch offline', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true }),
      )
    }
  })
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Game Counter' })).toBeVisible()
})

test('folgt der hellen bzw. dunklen Systemeinstellung', async ({ page }) => {
  const hintergrund = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./')
  expect(await hintergrund()).toBe('rgb(255, 255, 255)')
  await page.emulateMedia({ colorScheme: 'dark' })
  expect(await hintergrund()).toBe('rgb(18, 20, 23)')
})
