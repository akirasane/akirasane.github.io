'use client'

import Navbar from '@/components/layout/Navbar'

interface GuiNavbarProps {
  sections: Array<{ id: string; label: string }>
}

/** Navbar for the GUI page. CLI mode is its own page, so the toggle navigates there. */
export default function GuiNavbar({ sections }: GuiNavbarProps): React.JSX.Element {
  return (
    <Navbar
      sections={sections}
      currentMode="gui"
      setMode={(mode) => {
        if (mode === 'terminal') window.location.assign('/terminal/')
      }}
    />
  )
}
