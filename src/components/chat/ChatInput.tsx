'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Square } from 'lucide-react'

interface ChatInputProps {
  onSend: (content: string) => void
  onStop: () => void
  isLoading: boolean
  isStreaming: boolean
  initialValue?: string
}

export default function ChatInput({
  onSend,
  onStop,
  isLoading,
  isStreaming,
  initialValue,
}: ChatInputProps) {
  const [value, setValue] = useState(initialValue ?? '')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (initialValue !== undefined && initialValue !== value) {
      setValue(initialValue)
    }
  }, [initialValue]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = Math.min(el.scrollHeight, 6 * 24) + 'px'
    }
  }, [value])

  const handleSubmit = () => {
    const trimmed = value.trim()
    if (!trimmed || isLoading || isStreaming) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const isEmpty = value.trim().length === 0

  return (
    <div className="bg-[var(--bg-primary)] border-t border-[var(--border)]">
      <div
        className="mx-auto px-4 py-3 max-sm:px-2"
        style={{ maxWidth: 'var(--chat-max-width)' }}
      >
        <div className="flex items-end gap-2 bg-[var(--bg-hover)] rounded-2xl px-4 py-3 border border-[var(--border)] focus-within:border-[#555] transition-colors">
          <textarea
            ref={textareaRef}
            id="chat-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Tectonic..."
            rows={1}
            className="flex-1 bg-transparent text-[15px] text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none resize-none max-h-[144px] leading-6"
          />
          {isStreaming ? (
            <button
              onClick={onStop}
              className="w-8 h-8 rounded-md bg-white flex items-center justify-center shrink-0 hover:bg-gray-200 transition-colors"
              title="Stop generating"
            >
              <Square className="w-4 h-4 text-[#1a1a1a]" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isEmpty || isLoading}
              className="w-8 h-8 rounded-full bg-[var(--text-primary)] flex items-center justify-center shrink-0 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-white transition-colors"
            >
              <Send className="w-4 h-4 text-[var(--bg-primary)]" />
            </button>
          )}
        </div>
        <p className="text-[11px] text-[#555] text-center mt-2 max-sm:text-[10px]">
          Tectonic can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  )
}
