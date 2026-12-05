// @ts-check
import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://akirasane.github.io',
  output: 'static',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/resume.html') })],
  vite: {
    plugins: [tailwindcss()],
  },
})
