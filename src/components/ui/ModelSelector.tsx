'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { ChevronDown, Check, Search } from 'lucide-react'

interface ModelSelectorProps {
  value: string
  onChange: (model: string) => void
  models: string[]
}

export default function ModelSelector({
  value,
  onChange,
  models,
}: ModelSelectorProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const filtered = useMemo(() => {
    const sorted = [...models].sort((a, b) => {
      if (a === 'auto') return -1
      if (b === 'auto') return 1
      return a.localeCompare(b)
    })
    if (!search) return sorted
    return sorted.filter((m) =>
      m.toLowerCase().includes(search.toLowerCase())
    )
  }, [models, search])

  useEffect(() => {
    if (open) {
      setSearch('')
      setFocusedIndex(-1)
      setTimeout(() => searchRef.current?.focus(), 0)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  useEffect(() => {
    const el = listRef.current?.children[focusedIndex] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [focusedIndex])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        setOpen(true)
      }
      return
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setFocusedIndex((i) => (i < filtered.length - 1 ? i + 1 : 0))
        break
      case 'ArrowUp':
        e.preventDefault()
        setFocusedIndex((i) => (i > 0 ? i - 1 : filtered.length - 1))
        break
      case 'Enter':
        e.preventDefault()
        if (focusedIndex >= 0) {
          onChange(filtered[focusedIndex])
          setOpen(false)
        }
        break
      case 'Escape':
        setOpen(false)
        break
    }
  }

  const displayValue = value === 'auto' ? 'Auto (Best Available)' : value

  return (
    <div ref={containerRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onKeyDown={handleKeyDown}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#2d2d2d] text-xs text-[#aaa] hover:bg-[#3d3d3d] hover:text-[#ccc] border border-transparent hover:border-[#4a4a4a] transition-all"
      >
        <span className="max-w-[120px] truncate">{displayValue}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          className="absolute bottom-full right-0 mb-2 w-[240px] bg-[#252525] border border-[#3d3d3d] rounded-xl shadow-2xl overflow-hidden animate-fadeIn"
          onKeyDown={handleKeyDown}
        >
          <div className="p-2 border-b border-[#333]">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#666]" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setFocusedIndex(-1)
                }}
                placeholder="Search models..."
                className="w-full bg-[#2d2d2d] text-[#ccc] text-xs pl-8 pr-3 py-2 rounded-lg border border-[#3d3d3d] placeholder-[#666] outline-none focus:border-[#555] transition-colors"
              />
            </div>
          </div>

          <div
            ref={listRef}
            className="max-h-[260px] overflow-y-auto py-1"
          >
            {filtered.map((model, i) => {
              const isActive = model === value
              const isFocused = i === focusedIndex
              const label =
                model === 'auto' ? 'Auto (Best Available)' : model

              return (
                <button
                  key={model}
                  onClick={() => {
                    onChange(model)
                    setOpen(false)
                  }}
                  onMouseEnter={() => setFocusedIndex(i)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors ${
                    isFocused
                      ? 'bg-[#333] text-[#e5e5e5]'
                      : isActive
                        ? 'text-[#e5e5e5]'
                        : 'text-[#888] hover:bg-[#2a2a2a] hover:text-[#ccc]'
                  }`}
                >
                  <span className="truncate">{label}</span>
                  {isActive && <Check className="w-3.5 h-3.5 text-[#a78bfa] shrink-0 ml-2" />}
                </button>
              )
            })}

            {filtered.length === 0 && (
              <div className="px-3 py-4 text-xs text-[#666] text-center">
                No models match &quot;{search}&quot;
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
