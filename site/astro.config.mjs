// @ts-check
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://oriz.in',
  base: '/apps/dev/',
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [
    react(),
    sitemap(),
    AstroPWA({
      base: '/apps/dev/',
      scope: '/apps/dev/',
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: [
        'favicon.svg',
        'icons/icon-192.png',
        'icons/icon-256.png',
        'icons/icon-384.png',
        'icons/icon-512.png',
        'icons/maskable-512.png',
        'icons/icon.svg',
        'icons/maskable.svg',
      ],
      manifest: {
        name: 'Oriz Dev',
        short_name: 'DevTools',
        id: '/apps/dev/',
        start_url: '/apps/dev/',
        scope: '/apps/dev/',
        display: 'standalone',
        orientation: 'any',
        lang: 'en',
        dir: 'ltr',
        categories: ['tools'],
        description:
          'Keyboard-first developer multitool: JSON, base64, JWT, URL, UUID, timestamp, cron, hash, diff, regex — 100% client-side.',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-256.png', sizes: '256x256', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-384.png', sizes: '384x384', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
        screenshots: [
          {
            src: 'screenshots/desktop.png',
            sizes: '1280x800',
            type: 'image/png',
            form_factor: 'wide',
            label: 'oriz DevTools — desktop',
          },
          {
            src: 'screenshots/mobile.png',
            sizes: '390x844',
            type: 'image/png',
            form_factor: 'narrow',
            label: 'oriz DevTools — mobile',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webp,woff,woff2}', 'THIRD-PARTY-NOTICES.txt'],
        navigateFallback: '/apps/dev/',
        navigateFallbackAllowlist: [/^\/apps\/dev\//],
        navigateFallbackDenylist: [/^\/apps\/dev\/\.well-known\//, /^\/apps\/dev\/THIRD-PARTY-NOTICES\.txt(?:\?|$)/],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
      devOptions: { enabled: false },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
})
