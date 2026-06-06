'use client'

import { Bot } from 'lucide-react'

const suggestions = [
  'Explain a complex topic simply',
  'Write code for me',
  'Help me brainstorm ideas',
  'Summarize a document',
]

export default function EmptyState({
  onSend,
}: {
  onSend: (content: string) => void
}) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-4">
      <div className="w-12 h-12 rounded-full bg-[var(--bg-hover)] flex items-center justify-center mb-6">
        <Bot className="w-6 h-6 text-[var(--text-primary)]" />
      </div>
      <h2 className="text-xl font-medium text-[var(--text-primary)] mb-8">
        How can I help you today?
      </h2>
      <div className="grid grid-cols-2 gap-3 max-w-[480px] w-full">
        {suggestions.map((text) => (
          <button
            key={text}
            onClick={() => onSend(text)}
            className="bg-[var(--bg-tertiary)] hover:bg-[#303030] border border-[var(--border)] hover:border-[#444] rounded-xl px-4 py-3 text-sm text-[#ccc] hover:text-[var(--text-primary)] text-left transition-all duration-200"
          >
            {text}
          </button>
        ))}
      </div>
    </div>
  )
}
