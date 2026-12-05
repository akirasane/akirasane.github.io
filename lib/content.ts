// Build-time content loader. Runs only during `astro build` / `astro dev`, never in the browser.
// Source order: admin API (live content in KV) → public/config.json (repo fallback) → DEFAULT_DATA.
import { readFile } from 'node:fs/promises'
import type { PortfolioData } from './types'
import { DEFAULT_DATA } from './defaults'
import { sanitizeConfig } from './safeUrl'

const API_URL = import.meta.env.PORTFOLIO_API_URL || 'https://admin.omelettesalmon.com/api/config'
const LOCAL_CONFIG = new URL('../public/config.json', import.meta.url)

async function fromApi(): Promise<PortfolioData | null> {
  if (import.meta.env.PORTFOLIO_SKIP_API === '1') return null
  try {
    const res = await fetch(API_URL, { signal: AbortSignal.timeout(10_000) })
    if (!res.ok) {
      console.warn(`[content] admin API returned ${res.status}, using public/config.json`)
      return null
    }
    return (await res.json()) as PortfolioData
  } catch (err) {
    console.warn(`[content] admin API unreachable (${(err as Error).message}), using public/config.json`)
    return null
  }
}

async function fromFile(): Promise<PortfolioData | null> {
  try {
    return JSON.parse(await readFile(LOCAL_CONFIG, 'utf-8')) as PortfolioData
  } catch {
    return null
  }
}

let cached: Promise<PortfolioData> | null = null

/** Portfolio content for this build, sanitized. Fetched once per build. */
export function getPortfolioData(): Promise<PortfolioData> {
  cached ??= (async () => {
    const raw = (await fromApi()) ?? (await fromFile()) ?? DEFAULT_DATA
    return sanitizeConfig({ ...DEFAULT_DATA, ...raw })
  })()
  return cached
}
