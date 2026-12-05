// @ts-check
import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://akirasane.github.io',
  output: 'static',
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/terminal') })],
  vite: {
    plugins: [tailwindcss()],
  },
})
