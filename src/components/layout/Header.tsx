'use client'

import { Menu } from 'lucide-react'
import { useChatStore } from '@/lib/store'
import { useModels } from '@/hooks/useModels'
import ModelSelector from '@/components/ui/ModelSelector'

interface HeaderProps {
  onMenuToggle: () => void
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const {
    conversations,
    activeConversationId,
    settings,
    updateConversation,
    updateSettings,
  } = useChatStore()

  const { models } = useModels()

  const activeConversation = conversations.find(
    (c) => c.id === activeConversationId
  )
  const title = activeConversation?.title ?? 'New Chat'
  const currentModel = activeConversation?.model ?? settings.defaultModel

  const handleModelChange = (model: string) => {
    if (activeConversationId) {
      updateConversation(activeConversationId, { model })
    }
    updateSettings({ defaultModel: model })
  }

  return (
    <header className="flex items-center justify-between h-14 px-4 bg-[var(--bg-primary)] border-b border-[var(--border)] shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuToggle}
          className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] md:hidden shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm font-medium text-[var(--text-primary)] truncate">
          {title}
        </h1>
      </div>
      <ModelSelector
        value={currentModel}
        onChange={handleModelChange}
        models={models}
      />
    </header>
  )
}
