import type { APIRoute } from 'astro'
import { RESUME_PATH } from '@/lib/site'

// The résumé used to live at /resume.html; keep old links working (static hosting: no server redirects).
export const GET: APIRoute = () =>
  new Response(
    `<!doctype html><meta charset="utf-8"><title>Résumé</title><meta name="robots" content="noindex"><link rel="canonical" href="${RESUME_PATH}"><meta http-equiv="refresh" content="0; url=${RESUME_PATH}"><a href="${RESUME_PATH}">Résumé</a>`,
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )
