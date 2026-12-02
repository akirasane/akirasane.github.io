'use client'

import { useState, useEffect } from 'react'
import { PortfolioData } from './types'
import { DEFAULT_DATA } from './defaults'
import { sanitizeConfig } from './safeUrl'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://admin.omelettesalmon.com/api/config'

interface PortfolioStore {
  data: PortfolioData
  loading: boolean
}

async function fetchJson(url: string, timeoutMs: number): Promise<PortfolioData | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
    return res.ok ? await res.json() : null
  } catch {
    return null
  }
}

// Kick off the same-origin config request as soon as this module is evaluated
// (in parallel with React hydration) instead of waiting for the component to mount.
const staticConfigPromise: Promise<PortfolioData | null> | null =
  typeof window !== 'undefined' ? fetchJson('/config.json', 5000) : null

export function usePortfolioStore(): PortfolioStore {
  const [data, setData] = useState<PortfolioData>(DEFAULT_DATA)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const apply = (loaded: PortfolioData) => {
      const config = sanitizeConfig(loaded)
      if (cancelled) return
      setData(config)
      try {
        localStorage.setItem('portfolio_data', JSON.stringify(config))
      } catch {
        // storage unavailable / full — ignore
      }
    }

    const loadConfig = async () => {
      // 1. Render instantly from the last cached copy (stale-while-revalidate).
      let hasCache = false
      try {
        const cached = localStorage.getItem('portfolio_data')
        if (cached) {
          setData(sanitizeConfig(JSON.parse(cached)))
          hasCache = true
        }
      } catch {
        // corrupt cache — ignore
      }

      // 2. No cache (first visit): show the fast same-origin static config right away
      //    instead of blocking on the remote admin API.
      if (!hasCache) {
        const local = await (staticConfigPromise ?? fetchJson('/config.json', 5000))
        if (local) apply(local)
      }
      if (!cancelled) setLoading(false)

      // 3. Refresh from the admin API in the background; update when it arrives.
      const remote = await fetchJson(API_URL, 5000)
      if (remote) apply(remote)
    }

    loadConfig()
    return () => {
      cancelled = true
    }
  }, [])

  return { data, loading }
}
