'use client'

import { useState, useEffect } from 'react'
import { X, Eye, EyeOff, Download, Trash2, Loader2 } from 'lucide-react'
import { useChatStore } from '@/lib/store'
import { useModels } from '@/hooks/useModels'
import { useToast } from '@/lib/toast'
import ModelSelector from '@/components/ui/ModelSelector'

interface SettingsPanelProps {
  open: boolean
  onClose: () => void
}

export default function SettingsPanel({ open, onClose }: SettingsPanelProps) {
  const { settings, updateSettings, conversations, deleteConversation } =
    useChatStore()
  const { models } = useModels()
  const showToast = useToast((s) => s.show)

  const [local, setLocal] = useState(settings)
  const [showKey, setShowKey] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState<
    'idle' | 'testing' | 'success' | 'error'
  >('idle')
  const [connectionMsg, setConnectionMsg] = useState('')
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [clearLoading, setClearLoading] = useState(false)

  useEffect(() => {
    if (open) setLocal(settings)
  }, [open, settings])

  if (!open) return null

  const apply = (patch: Partial<typeof settings>) => {
    const merged = { ...local, ...patch }
    setLocal(merged)
    updateSettings(patch)
    showToast('Settings saved', 'success')
  }

  const testConnection = async () => {
    setConnectionStatus('testing')
    setConnectionMsg('')
    try {
      const res = await fetch(`${local.apiBaseUrl}/models`, {
        headers: { Authorization: `Bearer ${local.apiKey}` },
      })
      if (res.ok) {
        setConnectionStatus('success')
        setConnectionMsg('Connected')
      } else {
        const text = await res.text().catch(() => '')
        setConnectionStatus('error')
        setConnectionMsg(`Failed (${res.status}): ${text || res.statusText}`)
      }
    } catch {
      setConnectionStatus('error')
      setConnectionMsg('Cannot reach server. Check the URL.')
    }
  }

  const exportData = () => {
    const data = JSON.stringify({ conversations, settings }, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Tectonic-export-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Conversations exported', 'success')
  }

  const clearAll = () => {
    setClearLoading(true)
    const ids = conversations.map((c) => c.id)
    ids.forEach((id) => deleteConversation(id))
    setClearLoading(false)
    setShowClearConfirm(false)
    showToast('All conversations cleared', 'info')
  }

  const fontSizeOptions = [
    { value: 'small', label: 'Small' },
    { value: 'medium', label: 'Medium' },
    { value: 'large', label: 'Large' },
  ] as const

  const widthOptions = [
    { value: 600, label: 'Narrow (600px)' },
    { value: 760, label: 'Normal (760px)' },
    { value: 900, label: 'Wide (900px)' },
  ] as const

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />

      <div className="relative ml-auto w-full max-w-[420px] h-full bg-[var(--bg-secondary)] border-l border-[var(--border)] shadow-2xl flex flex-col animate-slideInRight">
        <div className="flex items-center justify-between px-5 h-14 border-b border-[var(--border)] shrink-0">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Settings
          </h2>
          <button
            onClick={onClose}
            className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
          <section>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
              API Configuration
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#aaa] mb-1.5">
                  API Base URL
                </label>
                <input
                  type="text"
                  value={local.apiBaseUrl}
                  onChange={(e) => apply({ apiBaseUrl: e.target.value })}
                  className="w-full bg-[var(--bg-hover)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg border border-[#3d3d3d] placeholder-[#666] outline-none focus:border-[#555] transition-colors"
                  placeholder="https://freellmapi-morning-water-1642.fly.dev/v1"
                />
              </div>
              <div>
                <label className="block text-xs text-[#aaa] mb-1.5">
                  API Key
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={local.apiKey}
                    onChange={(e) => apply({ apiKey: e.target.value })}
                    className="w-full bg-[var(--bg-hover)] text-[var(--text-primary)] text-sm px-3 py-2 pr-10 rounded-lg border border-[#3d3d3d] placeholder-[#666] outline-none focus:border-[#555] transition-colors"
                    placeholder="sk-..."
                  />
                  <button
                    onClick={() => setShowKey((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={testConnection}
                  disabled={connectionStatus === 'testing'}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-hover)] text-xs text-[#ccc] hover:bg-[#3d3d3d] border border-[#3d3d3d] transition-colors disabled:opacity-50"
                >
                  {connectionStatus === 'testing' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : null}
                  Test Connection
                </button>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      connectionStatus === 'idle'
                        ? 'bg-[#555]'
                        : connectionStatus === 'success'
                          ? 'bg-green-500'
                          : connectionStatus === 'error'
                            ? 'bg-red-500'
                            : 'bg-yellow-400'
                    }`}
                  />
                  <span className="text-xs text-[var(--text-secondary)]">
                    {connectionStatus === 'idle'
                      ? 'Not tested'
                      : connectionMsg}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
              Default Model
            </h3>
            <ModelSelector
              value={local.defaultModel}
              onChange={(model) => apply({ defaultModel: model })}
              models={models}
            />
          </section>

          <section>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
              System Prompt
            </h3>
            <div>
              <textarea
                value={local.systemPrompt}
                onChange={(e) => apply({ systemPrompt: e.target.value })}
                rows={4}
                className="w-full bg-[var(--bg-hover)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg border border-[#3d3d3d] placeholder-[#666] outline-none focus:border-[#555] transition-colors resize-none"
                placeholder="You are a helpful assistant..."
              />
              <p className="text-[11px] text-[var(--text-secondary)] mt-1 text-right">
                {local.systemPrompt.length} characters
              </p>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
              Appearance
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-[#aaa] mb-1.5">
                  Font Size
                </label>
                <div className="flex gap-2">
                  {fontSizeOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => apply({ fontSize: opt.value })}
                      className={`flex-1 px-3 py-2 rounded-lg text-xs transition-colors ${
                        local.fontSize === opt.value
                          ? 'bg-[#3d3d3d] text-[var(--text-primary)] border border-[#555]'
                          : 'bg-[var(--bg-hover)] text-[var(--text-secondary)] border border-[#3d3d3d] hover:bg-[#333]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#aaa] mb-1.5">
                  Message Width
                </label>
                <select
                  value={local.messageWidth}
                  onChange={(e) => apply({ messageWidth: Number(e.target.value) })}
                  className="w-full bg-[var(--bg-hover)] text-[var(--text-primary)] text-sm px-3 py-2 rounded-lg border border-[#3d3d3d] outline-none focus:border-[#555] transition-colors"
                >
                  {widthOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
              Data
            </h3>
            <div className="space-y-2">
              <button
                onClick={exportData}
                className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-[#ccc] bg-[var(--bg-hover)] hover:bg-[#333] border border-[#3d3d3d] transition-colors"
              >
                <Download className="w-4 h-4" />
                Export Conversations
              </button>
              {showClearConfirm ? (
                <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-red-900/30 border border-red-800">
                  <span className="text-xs text-red-300 flex-1">
                    Delete all conversations?
                  </span>
                  <button
                    onClick={clearAll}
                    disabled={clearLoading}
                    className="text-xs font-medium text-red-400 hover:text-red-300 disabled:opacity-50"
                  >
                    {clearLoading ? 'Deleting...' : 'Yes'}
                  </button>
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="text-xs font-medium text-[var(--text-secondary)] hover:text-[#ccc]"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs text-[var(--error)] bg-[var(--bg-hover)] hover:bg-[#333] border border-[#3d3d3d] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear All Conversations
                </button>
              )}
            </div>
          </section>

          <div className="h-4" />
        </div>
      </div>
    </div>
  )
}
