import type { AppSettings } from './types'

const CACHE_KEY = 'Tectonic-models-cache'

function isImageSupportError(text: string): boolean {
  const lower = text.toLowerCase()
  return (
    lower.includes('does not support image') ||
    lower.includes('image input') ||
    lower.includes('image not supported') ||
    (lower.includes('clipboard') && lower.includes('image'))
  )
}

function isVisionModel(model: string): boolean {
  const lower = model.toLowerCase()
  return (
    lower.includes('gemini') ||
    lower.includes('vision') ||
    lower.startsWith('gpt-4o') ||
    lower.startsWith('gpt-4.5') ||
    lower.startsWith('claude-3') ||
    lower.startsWith('claude-4') ||
    lower.startsWith('qwen-vl') ||
    lower.startsWith('llava') ||
    lower.startsWith('cogvlm') ||
    lower.startsWith('internvl')
  )
}

function findVisionModel(models: string[]): string | null {
  for (const m of models) {
    if (isVisionModel(m)) return m
  }
  return null
}

function getCachedModels(): string[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    const entry = JSON.parse(raw)
    if (Date.now() - entry.timestamp > 5 * 60 * 1000) return []
    return entry.models ?? []
  } catch {
    return []
  }
}

const HARDCODED_VISION = ['gemini-2.0-flash-exp', 'gpt-4o', 'gpt-4o-mini']

function getFallbackModel(currentModel: string, errorText?: string): string | null {
  if (errorText && isImageSupportError(errorText)) {
    const availableModels = getCachedModels()

    if (availableModels.length > 0) {
      const visionModel = findVisionModel(availableModels)
      if (visionModel && currentModel !== visionModel) {
        return visionModel
      }
    }

    for (const model of HARDCODED_VISION) {
      if (currentModel !== model) return model
    }

    return 'auto'
  }

  if (currentModel !== 'auto') {
    return 'auto'
  }

  return null
}

export async function fetchModels(settings: AppSettings): Promise<string[]> {
  try {
    const res = await fetch(`${settings.apiBaseUrl}/models`, {
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
      },
    })
    if (!res.ok) return ['auto']
    const data = await res.json()
    return data.data?.map((m: { id: string }) => m.id) ?? ['auto']
  } catch {
    return ['auto']
  }
}

export async function sendMessage(
  messages: { role: string; content: string }[],
  settings: AppSettings,
  isRetry?: boolean
): Promise<{ content: string; model: string }> {
  try {
    const res = await fetch(`${settings.apiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: settings.defaultModel,
        messages,
        stream: false,
      }),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      if (!isRetry) {
        const fallbackModel = getFallbackModel(settings.defaultModel, text)
        if (fallbackModel) {
          return sendMessage(messages, { ...settings, defaultModel: fallbackModel }, true)
        }
      }
      throw new Error(`API error (${res.status}): ${text || res.statusText}`)
    }

    const data = await res.json()
    const choice = data.choices?.[0]
    const content = choice?.message?.content ?? ''

    if (!content) {
      throw new Error('No response received. Try again.')
    }

    return { content, model: data.model ?? settings.defaultModel }
  } catch (err: unknown) {
    if (!isRetry && settings.defaultModel !== 'auto') {
      return sendMessage(messages, { ...settings, defaultModel: 'auto' }, true)
    }
    throw err
  }
}

async function tryRetryAuto(
  messages: { role: string; content: string }[],
  settings: AppSettings,
  onChunk: (fullText: string) => void,
  onDone: (fullText: string, model: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
  isRetry?: boolean,
  errorText?: string
): Promise<boolean> {
  if (isRetry) return false

  const fallbackModel = getFallbackModel(settings.defaultModel, errorText)
  if (!fallbackModel) return false

  streamMessage(messages, { ...settings, defaultModel: fallbackModel }, onChunk, onDone, onError, signal, true)
  return true
}

export async function streamMessage(
  messages: { role: string; content: string }[],
  settings: AppSettings,
  onChunk: (fullText: string) => void,
  onDone: (fullText: string, model: string) => void,
  onError: (error: string) => void,
  signal?: AbortSignal,
  isRetry?: boolean
): Promise<void> {
  let fullText = ''
  let model = settings.defaultModel

  try {
    const res = await fetch(`${settings.apiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${settings.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: settings.defaultModel,
        messages,
        stream: true,
      }),
      signal,
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      if (await tryRetryAuto(messages, settings, onChunk, onDone, onError, signal, isRetry, text)) return
      onError(`API error (${res.status}): ${text || res.statusText}`)
      return
    }

    const reader = res.body?.getReader()
    if (!reader) {
      onError('No response body')
      return
    }

    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const raw = line.slice(6)
          if (raw === '[DONE]') {
            onDone(fullText, model)
            return
          }
          try {
            const parsed = JSON.parse(raw)
            if (parsed.model) model = parsed.model
            const delta = parsed.choices?.[0]?.delta?.content
            if (delta) {
              fullText += delta
              onChunk(fullText)
            }
          } catch {
            // skip malformed lines
          }
        }
      }
    }

    onDone(fullText, model)
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      onDone(fullText, model)
      return
    }
    const message =
      err instanceof Error ? err.message : 'An unexpected error occurred.'
    if (await tryRetryAuto(messages, settings, onChunk, onDone, onError, signal, isRetry, message)) return
    onError(message)
  }
}
