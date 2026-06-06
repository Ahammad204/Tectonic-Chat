'use client'

import { useState, useRef, useEffect } from 'react'
import { Bot, Plus, Search, Pencil, Trash2, Settings, X } from 'lucide-react'
import { useChatStore } from '@/lib/store'

interface SidebarProps {
  onClose?: () => void
  onSettingsClick?: () => void
}

function getDateGroup(timestamp: number): string {
  const now = new Date()
  const date = new Date(timestamp)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round(
    (today.getTime() - target.getTime()) / 86400000
  )
  if (diffDays === 0) return 'Today'
  if (diffDays === 1) return 'Yesterday'
  if (diffDays <= 7) return 'Previous 7 Days'
  return 'Older'
}

const GROUP_ORDER = ['Today', 'Yesterday', 'Previous 7 Days', 'Older']

export default function Sidebar({ onClose, onSettingsClick }: SidebarProps) {
  const {
    conversations,
    activeConversationId,
    setActiveConversation,
    createConversation,
    renameConversation,
    deleteConversation,
  } = useChatStore()

  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const editInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editingId) {
      editInputRef.current?.focus()
      editInputRef.current?.select()
    }
  }, [editingId])

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase())
  )

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    items: filtered.filter((c) => getDateGroup(c.updatedAt) === group),
  })).filter((g) => g.items.length > 0)

  const handleNewChat = () => {
    const id = createConversation()
    setActiveConversation(id)
    onClose?.()
  }

  const handleSelect = (id: string) => {
    if (editingId) return
    setActiveConversation(id)
    onClose?.()
  }

  const handleDoubleClick = (id: string, title: string) => {
    setEditingId(id)
    setEditValue(title)
  }

  const startEdit = (e: React.MouseEvent, id: string, title: string) => {
    e.stopPropagation()
    setEditingId(id)
    setEditValue(title)
  }

  const saveEdit = () => {
    const trimmed = editValue.trim()
    if (editingId && trimmed) renameConversation(editingId, trimmed)
    setEditingId(null)
    setEditValue('')
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditValue('')
  }

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    setConfirmDeleteId(id)
  }

  const confirmDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    deleteConversation(id)
    setConfirmDeleteId(null)
  }

  const cancelDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    setConfirmDeleteId(null)
  }

  return (
    <div className="flex flex-col h-full w-[260px] md:w-[220px] lg:w-[260px] bg-[var(--bg-secondary)]">
      <div className="flex items-center justify-between px-4 h-14 border-b border-[var(--border)] shrink-0">
        <div className="flex items-center gap-2 text-[var(--text-primary)]">
          <Bot className="w-5 h-5" />
          <span className="font-semibold text-sm">Tectonic</span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] md:hidden transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <div className="px-3 pt-3 pb-2 shrink-0">
        <button
          onClick={handleNewChat}
          className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-[var(--bg-hover)] hover:bg-[#3d3d3d] text-[var(--text-primary)] text-sm transition-colors border border-[#3d3d3d]"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      {conversations.length > 0 && (
        <div className="px-3 pb-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full bg-[var(--bg-hover)] text-[#ccc] text-xs pl-8 pr-3 py-2 rounded-lg border border-[#3d3d3d] placeholder-[#666] outline-none focus:border-[#555] transition-colors"
            />
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-2 pb-2">
        {grouped.map(({ group, items }) => (
          <div key={group} className="mb-1">
            <div className="px-3 py-2 text-[11px] font-medium text-[var(--text-secondary)] uppercase tracking-wider">
              {group}
            </div>
            {items.map((conv) => {
              const isEditing = editingId === conv.id
              const showDeleteConfirm = confirmDeleteId === conv.id
              const isActive = conv.id === activeConversationId

              return (
                <div key={conv.id} className="relative group">
                  <button
                    onClick={() => handleSelect(conv.id)}
                    onDoubleClick={() => handleDoubleClick(conv.id, conv.title)}
                    className={`w-full flex items-center gap-1 px-3 py-2.5 rounded-lg text-left text-sm transition-all duration-150 ${
                      isActive
                        ? 'bg-[var(--bg-hover)] text-[var(--text-primary)]'
                        : 'text-[var(--text-secondary)] hover:bg-[#2a2a2a] hover:text-[#ccc]'
                    }`}
                  >
                    {isEditing ? (
                      <input
                        ref={editInputRef}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          e.stopPropagation()
                          if (e.key === 'Enter') saveEdit()
                          if (e.key === 'Escape') cancelEdit()
                        }}
                        onBlur={saveEdit}
                        onClick={(e) => e.stopPropagation()}
                        className="flex-1 bg-[#3d3d3d] text-[var(--text-primary)] text-sm px-2 py-0.5 rounded outline-none border border-[#555] min-w-0"
                      />
                    ) : (
                      <span className="truncate flex-1">{conv.title}</span>
                    )}

                    {!isEditing && (
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shrink-0">
                        <span
                          onClick={(e) => startEdit(e, conv.id, conv.title)}
                          className="p-0.5 rounded text-[var(--text-secondary)] hover:text-[#ccc] hover:bg-[#3d3d3d] transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </span>
                        <span
                          onClick={(e) => handleDeleteClick(e, conv.id)}
                          className="p-0.5 rounded text-[var(--text-secondary)] hover:text-[var(--error)] hover:bg-[#3d3d3d] transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    )}
                  </button>

                  {showDeleteConfirm && (
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5 bg-[#3d3d3d] border border-[#555] rounded-lg px-2.5 py-1.5 shadow-lg">
                      <span className="text-xs text-[#ccc]">Delete?</span>
                      <button
                        onClick={(e) => confirmDelete(e, conv.id)}
                        className="text-xs font-medium text-red-400 hover:text-red-300"
                      >
                        Yes
                      </button>
                      <button
                        onClick={cancelDelete}
                        className="text-xs font-medium text-[var(--text-secondary)] hover:text-[#ccc]"
                      >
                        No
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ))}

        {filtered.length === 0 && conversations.length > 0 && (
          <div className="px-3 py-6 text-center text-xs text-[var(--text-secondary)]">
            No conversations found
          </div>
        )}
      </div>

      <div className="px-3 py-3 border-t border-[var(--border)] shrink-0">
        <button
          onClick={onSettingsClick}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#2a2a2a] text-sm transition-colors"
        >
          <Settings className="w-4 h-4" />
          Settings
        </button>
      </div>
    </div>
  )
}
