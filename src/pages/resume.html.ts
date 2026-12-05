import type { APIRoute } from 'astro'
import { getPortfolioData } from '@/lib/content'
import { buildResumeHTML } from '@/lib/resume'

// Printable résumé, generated from the same config as the site at build time.
export const GET: APIRoute = async ({ site }) => {
  const data = await getPortfolioData()
  const origin = (site ?? new URL('https://akirasane.github.io')).origin
  return new Response(buildResumeHTML(data, origin), {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
