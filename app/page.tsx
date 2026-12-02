'use client'

import { useEffect, useState } from 'react'
import HomeClient from '@/components/HomeClient'

// HomeClient is bundled with the page (no separate lazy chunk) so there is no
// extra request round-trip. It only mounts after hydration because it reads
// localStorage, which doesn't exist at build time.
export default function Page() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted ? <HomeClient /> : null
}
