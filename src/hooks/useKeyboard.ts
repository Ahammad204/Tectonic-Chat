'use client'

import { useEffect } from 'react'

interface KeyboardOptions {
  onNewChat: () => void
  onFocusInput: () => void
  onEscape: () => void
  onEditLastMessage?: () => void
  hasMessages: boolean
  inputEmpty: boolean
  settingsOpen: boolean
  isStreaming: boolean
}

export function useKeyboard({
  onNewChat,
  onFocusInput,
  onEscape,
  onEditLastMessage,
  hasMessages,
  inputEmpty,
  settingsOpen,
  isStreaming,
}: KeyboardOptions) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isCmd = e.metaKey || e.ctrlKey

      if (isCmd && e.key === 'n') {
        e.preventDefault()
        onNewChat()
        return
      }

      if (isCmd && e.key === '/') {
        e.preventDefault()
        onFocusInput()
        return
      }

      if (e.key === 'Escape') {
        if (settingsOpen) {
          onEscape()
          return
        }
        if (isStreaming) {
          onEscape()
          return
        }
      }

      if (e.key === 'ArrowUp' && inputEmpty && hasMessages && !isStreaming) {
        e.preventDefault()
        onEditLastMessage?.()
      }
    }

    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onNewChat, onFocusInput, onEscape, onEditLastMessage, hasMessages, inputEmpty, settingsOpen, isStreaming])
}
