'use client'

import { useState, useEffect } from 'react'
import { useChatStore } from '@/lib/store'
import Sidebar from './Sidebar'
import Header from './Header'
import SettingsPanel from './SettingsPanel'

interface AppShellProps {
  children: React.ReactNode
}

export default function AppShell({ children }: AppShellProps) {
  const settings = useChatStore((s) => s.settings)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    const fontSizeMap = { small: '13px', medium: '14px', large: '16px' }
    const root = document.documentElement
    root.style.setProperty('--font-size', fontSizeMap[settings.fontSize])
    root.style.setProperty('--message-width', `${settings.messageWidth}px`)
  }, [settings.fontSize, settings.messageWidth])

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] font-sans">
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar onSettingsClick={() => setSettingsOpen(true)} />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed left-0 top-0 h-full z-50">
            <Sidebar
              onClose={() => setSidebarOpen(false)}
              onSettingsClick={() => {
                setSidebarOpen(false)
                setSettingsOpen(true)
              }}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuToggle={() => setSidebarOpen((s) => !s)} />
        <main className="flex-1 flex flex-col min-h-0">{children}</main>
      </div>

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  )
}
