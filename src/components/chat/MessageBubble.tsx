'use client'

import { useState } from 'react'
import {
  Bot,
  Copy,
  Check,
  Pencil,
  RefreshCw,
  ThumbsUp,
  ThumbsDown,
} from 'lucide-react'
import MarkdownRenderer from './MarkdownRenderer'
import type { Message } from '@/lib/types'

function formatTime(timestamp: number) {
  const d = new Date(timestamp)
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

interface MessageBubbleProps {
  message: Message
  isStreaming?: boolean
  onEdit?: (messageId: string, newContent: string) => void
  onRegenerate?: () => void
  isLastAssistant?: boolean
}

export default function MessageBubble({
  message,
  isStreaming,
  onEdit,
  onRegenerate,
  isLastAssistant,
}: MessageBubbleProps) {
  const isError = message.content.startsWith('⚠️')
  const [copied, setCopied] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(message.content)
  const [thumb, setThumb] = useState<'up' | 'down' | null>(null)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  const handleEditSave = () => {
    const trimmed = editText.trim()
    if (trimmed && onEdit) {
      onEdit(message.id, trimmed)
    }
    setEditing(false)
  }

  return (
    <div
      className={`flex gap-3 group/message ${
        message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
      }`}
    >
      {message.role === 'assistant' && !isError && (
        <div className="w-7 h-7 rounded-full bg-[var(--bg-hover)] flex items-center justify-center shrink-0 mt-1">
          <Bot className="w-4 h-4 text-[var(--text-primary)]" />
        </div>
      )}

      <div
        className={`flex flex-col ${
          message.role === 'user' ? 'items-end' : 'items-start'
        } max-w-[70%] md:max-w-[70%] ${
          message.role === 'assistant' ? 'max-w-[85%] md:max-w-[85%]' : ''
        }`}
      >
        <div
          className={
            message.role === 'user'
              ? 'bg-[var(--bg-hover)] text-white rounded-2xl px-4 py-3 leading-relaxed'
              : isError
                ? 'bg-red-900/40 text-red-200 rounded-2xl px-4 py-3 leading-relaxed border border-red-800'
                : 'text-[var(--text-primary)] leading-relaxed w-full'
          }
          style={{ fontSize: 'var(--chat-font-size)' }}
        >
          {message.role === 'assistant' && !isError ? (
            <MarkdownRenderer content={message.content} />
          ) : editing ? (
            <div>
              <textarea
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleEditSave()
                  }
                  if (e.key === 'Escape') {
                    setEditing(false)
                    setEditText(message.content)
                  }
                }}
                className="w-full bg-[var(--bg-secondary)] text-[var(--text-primary)] rounded-lg px-3 py-2 text-sm border border-[var(--border)] outline-none resize-none min-h-[60px]"
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleEditSave}
                  className="text-xs px-3 py-1 rounded-lg bg-[var(--accent)] text-white hover:opacity-90"
                >
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditing(false)
                    setEditText(message.content)
                  }}
                  className="text-xs px-3 py-1 rounded-lg bg-[var(--bg-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <span className="whitespace-pre-wrap">{message.content}</span>
          )}
          {isStreaming && message.role === 'assistant' && !message.content && (
            <span className="inline-flex items-center gap-1 h-[1em]">
              <span className="typing-dot" />
              <span className="typing-dot" />
              <span className="typing-dot" />
            </span>
          )}
          {isStreaming &&
            message.role === 'assistant' &&
            message.content && (
              <span className="inline-block w-[2px] h-[1em] bg-current ml-0.5 animate-blink align-middle" />
            )}
        </div>

        <div className="flex items-center gap-1 mt-1">
          <span className="text-[11px] text-[var(--text-secondary)]">
            {formatTime(message.timestamp)}
          </span>
          {message.role === 'assistant' && message.model && !isStreaming && (
            <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-hover)] text-[var(--text-secondary)]">
              {message.model}
            </span>
          )}
        </div>

        {!isStreaming && (
          <div className="flex items-center gap-0.5 mt-0.5 opacity-0 group-hover/message:opacity-100 transition-opacity duration-150">
            <button
              onClick={handleCopy}
              className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
              title="Copy message"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-green-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>

            {message.role === 'user' && (
              <button
                onClick={() => {
                  setEditing(true)
                  setEditText(message.content)
                }}
                className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
                title="Edit message"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}

            {message.role === 'assistant' &&
              isLastAssistant &&
              onRegenerate && (
                <button
                  onClick={onRegenerate}
                  className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition-colors"
                  title="Regenerate"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              )}

            {message.role === 'assistant' && !isError && (
              <>
                <button
                  onClick={() =>
                    setThumb((t) => (t === 'up' ? null : 'up'))
                  }
                  className={`p-1 rounded transition-colors ${
                    thumb === 'up'
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                  title="Good response"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() =>
                    setThumb((t) => (t === 'down' ? null : 'down'))
                  }
                  className={`p-1 rounded transition-colors ${
                    thumb === 'down'
                      ? 'text-[var(--accent)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                  }`}
                  title="Bad response"
                >
                  <ThumbsDown className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
