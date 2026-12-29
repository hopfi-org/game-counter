/// <reference types="vitest/config" />
import preact from '@preact/preset-vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages liefert das Repo unter https://<owner>.github.io/game-counter/ aus.
const base = '/game-counter/'

export default defineConfig({
  base,
  plugins: [
    preact(),
    VitePWA({
      // Neue Versionen übernimmt der Service Worker sofort im Hintergrund
      // (skipWaiting/clientsClaim), ohne die offene Seite neu zu laden; geladen
      // wird die neue Version beim nächsten Start. 'prompt' ohne Callbacks
      // verhindert den automatischen Reload von 'autoUpdate' mitten in einer Partie.
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: 'Game Counter',
        short_name: 'Game Counter',
        description: 'Punktestände bei Karten- und Würfelspielen erfassen',
        lang: 'de',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#1e3a5f',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
