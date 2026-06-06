'use client'

import { useState, useEffect } from 'react'
import { useChatStore } from '@/lib/store'
import { fetchModels } from '@/lib/api'

const CACHE_KEY = 'Tectonic-models-cache'
const TTL = 5 * 60 * 1000

interface CacheEntry {
  models: string[]
  timestamp: number
}

function loadCache(): CacheEntry | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const entry = JSON.parse(raw) as CacheEntry
    if (Date.now() - entry.timestamp > TTL) {
      localStorage.removeItem(CACHE_KEY)
      return null
    }
    return entry
  } catch {
    return null
  }
}

function saveCache(models: string[]) {
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ models, timestamp: Date.now() } as CacheEntry)
    )
  } catch {
    // storage unavailable
  }
}

export function useModels() {
  const settings = useChatStore((s) => s.settings)
  const [models, setModels] = useState<string[]>(['auto'])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const cached = loadCache()
    if (cached) {
      setModels(cached.models)
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError(null)

    fetchModels(settings).then((result) => {
      const unique = Array.from(new Set(result)).sort((a, b) => a.localeCompare(b))
      const withAuto = unique.includes('auto')
        ? unique
        : ['auto', ...unique]
      setModels(withAuto)
      saveCache(withAuto)
      setIsLoading(false)
    }).catch(() => {
      setModels(['auto'])
      setIsLoading(false)
      setError('Failed to load models')
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings.apiBaseUrl, settings.apiKey])

  return { models, isLoading, error }
}
