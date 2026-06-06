'use client'

import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { useToast } from '@/lib/toast'

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
}

const colors = {
  success: {
    bg: 'bg-green-900/60',
    border: 'border-green-700',
    text: 'text-green-300',
    icon: 'text-green-400',
  },
  error: {
    bg: 'bg-red-900/60',
    border: 'border-red-700',
    text: 'text-red-300',
    icon: 'text-red-400',
  },
  info: {
    bg: 'bg-blue-900/60',
    border: 'border-blue-700',
    text: 'text-blue-300',
    icon: 'text-blue-400',
  },
}

export default function ToastContainer() {
  const message = useToast((s) => s.message)
  const type = useToast((s) => s.type)
  const dismiss = useToast((s) => s.dismiss)

  if (!message) return null

  const Icon = icons[type]
  const c = colors[type]

  return (
    <div className="fixed bottom-4 right-4 z-[60] pointer-events-none">
      <div
        className={`pointer-events-auto flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg border ${c.bg} ${c.border} shadow-xl animate-slideUp max-w-[360px]`}
      >
        <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${c.icon}`} />
        <p className={`text-xs ${c.text} flex-1`}>{message}</p>
        <button onClick={dismiss} className={`${c.text} hover:opacity-70 shrink-0`}>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
