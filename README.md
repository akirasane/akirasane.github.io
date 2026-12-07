# akirasane.github.io

Portfolio site of Chatkawin Taola: <https://akirasane.github.io>

A static [Astro](https://astro.build) site with Tailwind CSS 4: one long page plus a printable résumé at `/resume/`.

## Run locally

Needs Node 22.23 or newer.

```bash
npm ci
npm run dev       # http://localhost:4321
npm run check     # type check
npm run build     # static build to ./dist
npm run preview   # serve ./dist
```

## Content

All content comes from one JSON config, read at build time:

1. the admin API (`PORTFOLIO_API_URL`, default `https://admin.omelettesalmon.com/api/config`)
2. if that fails, `public/config.json`
3. if that fails too, the defaults in `lib/defaults.ts`

To build from `public/config.json` only (bash):

```bash
PORTFOLIO_SKIP_API=1 npm run build
```

The config shape is defined in `lib/types.ts`. The admin dashboard validates against its own copy, so change both together.

## Layout

| Path | What is in it |
|------|---------------|
| `src/pages/` | the site, the résumé, `robots.txt` |
| `src/components/` | one component per section |
| `src/layouts/` | HTML shell and SEO metadata |
| `src/styles/` | theme and animations |
| `lib/` | content loading, types, view-model helpers |
| `public/` | fallback config and images |

## Deploy

A push to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

Content saved in the admin dashboard appears only after the next build. Run the workflow by hand to publish it.
