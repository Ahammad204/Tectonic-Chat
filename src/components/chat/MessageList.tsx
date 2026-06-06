'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { Bot, ChevronDown } from 'lucide-react'
import MessageBubble from './MessageBubble'
import type { Message } from '@/lib/types'

export default function MessageList({
  messages,
  streamingMessageId,
  onEditMessage,
  onRegenerate,
}: {
  messages: Message[]
  streamingMessageId?: string | null
  onEditMessage?: (messageId: string, newContent: string) => void
  onRegenerate?: () => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const [isAtBottom, setIsAtBottom] = useState(true)
  const prevLength = useRef(messages.length)
  const prevLastContent = useRef(
    messages.length > 0 ? messages[messages.length - 1].content : ''
  )
  const userScrolledUp = useRef(false)

  const checkIfAtBottom = useCallback(() => {
    const el = containerRef.current
    if (!el) return
    const threshold = 60
    const atBottom =
      el.scrollHeight - el.scrollTop - el.clientHeight < threshold
    setIsAtBottom(atBottom)
    if (atBottom) userScrolledUp.current = false
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    el.addEventListener('scroll', checkIfAtBottom)
    return () => el.removeEventListener('scroll', checkIfAtBottom)
  }, [checkIfAtBottom])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    if (messages.length > prevLength.current) {
      if (isAtBottom || prevLength.current === 0) {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      } else {
        userScrolledUp.current = true
      }
    } else if (messages.length > 0) {
      const last = messages[messages.length - 1]
      if (last.content !== prevLastContent.current) {
        if (isAtBottom) {
          bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
        }
        prevLastContent.current = last.content
      }
    }
    prevLength.current = messages.length
  }, [messages, messages.length, isAtBottom])

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    setIsAtBottom(true)
    userScrolledUp.current = false
  }

  const isStreaming = streamingMessageId !== null
  const showJumpButton = !isAtBottom && isStreaming

  const lastAssistantIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') return i
    }
    return -1
  })()

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <div className="w-12 h-12 rounded-full bg-[var(--bg-hover)] flex items-center justify-center mb-6">
          <Bot className="w-6 h-6 text-[var(--text-primary)]" />
        </div>
        <h2 className="text-xl font-medium text-[var(--text-primary)] mb-2">
          How can I help you today?
        </h2>
        <p className="text-sm text-[var(--text-secondary)] text-center max-w-md">
          Ask me questions, write code, analyze documents, or explore
          creative ideas.
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 relative">
      <div
        ref={containerRef}
        className="absolute inset-0 overflow-y-auto"
      >
        <div
          className="mx-auto px-4 py-6 space-y-6"
          style={{ maxWidth: 'var(--chat-max-width)' }}
        >
          {messages.map((msg, i) => (
            <div
              key={msg.id}
              className="animate-fadeIn"
              style={{
                animationDuration:
                  msg.id === streamingMessageId ? '0ms' : undefined,
              }}
            >
              <MessageBubble
                message={msg}
                isStreaming={msg.id === streamingMessageId}
                onEdit={onEditMessage}
                onRegenerate={
                  msg.role === 'assistant' && i === lastAssistantIndex
                    ? onRegenerate
                    : undefined
                }
                isLastAssistant={
                  msg.role === 'assistant' && i === lastAssistantIndex
                }
              />
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {showJumpButton && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--bg-hover)] border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] shadow-lg transition-all animate-fadeIn z-10"
        >
          <ChevronDown className="w-3.5 h-3.5" />
          Jump to bottom
        </button>
      )}
    </div>
  )
}
