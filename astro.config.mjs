// @ts-check
import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://akirasane.github.io',
  output: 'static',
  // The résumé (/resume/, plus the old /resume.html redirect) repeats the home page: keep it out of the sitemap.
  integrations: [sitemap({ filter: (page) => !/\/resume(\.html|\/)$/.test(page) })],
  vite: {
    plugins: [tailwindcss()],
  },
})
