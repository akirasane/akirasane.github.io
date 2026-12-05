// @ts-check
import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://akirasane.github.io',
  output: 'static',
  // The résumé (/resume/, plus the old /resume.html redirect) repeats the home page: keep it out of the sitemap.
  integrations: [sitemap({ filter: (page) => !/\/resume(\.html|\/)$/.test(page) })],
  // ~16 KB of CSS: inlining it saves a render-blocking request on first load.
  build: { inlineStylesheets: 'always' },
  // The About photo comes from the admin's upload hosts; it is resized at build time (see About.astro).
  image: { domains: ['files.omelettesalmon.com', 'admin.omelettesalmon.com'] },
  vite: {
    plugins: [tailwindcss()],
  },
})
