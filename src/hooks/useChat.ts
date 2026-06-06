'use client'

import { useState, useCallback, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useChatStore } from '@/lib/store'
import { streamMessage } from '@/lib/api'
import type { Message } from '@/lib/types'

export function useChat() {
  const store = useChatStore()

  const [isLoading, setIsLoading] = useState(false)
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(
    null
  )
  const [error, setError] = useState<string | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  const activeConversation = store.conversations.find(
    (c) => c.id === store.activeConversationId
  )
  const messages = activeConversation?.messages ?? []

  const settingsRef = useRef(store.settings)
  settingsRef.current = store.settings

  const messagesRef = useRef(messages)
  messagesRef.current = messages

  const send = useCallback(async (content: string) => {
    const {
      createConversation,
      setActiveConversation,
      addMessage,
      updateMessage,
    } = useChatStore.getState()

    const currentSettings = settingsRef.current
    const currentMessages = messagesRef.current
    let convId = useChatStore.getState().activeConversationId

    setError(null)

    if (!convId) {
      convId = createConversation()
      setActiveConversation(convId)
    }

    // Use the conversation's model if set, otherwise fall back to global default
    const conv = useChatStore
      .getState()
      .conversations.find((c) => c.id === convId)
    const model = conv?.model ?? currentSettings.defaultModel

    const userMessage: Message = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: Date.now(),
    }
    addMessage(convId, userMessage)

    const assistantId = uuidv4()
    const placeholderMessage: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    }
    addMessage(convId, placeholderMessage)
    setStreamingMessageId(assistantId)
    setIsLoading(true)

    const systemMessage = {
      role: 'system' as const,
      content: currentSettings.systemPrompt,
    }
    const apiMessages = [
      systemMessage,
      ...currentMessages.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user' as const, content },
    ]

    const controller = new AbortController()
    abortRef.current = controller

    await streamMessage(
      apiMessages,
      { ...currentSettings, defaultModel: model },
      (fullText) => {
        updateMessage(convId, assistantId, { content: fullText })
      },
      (fullText, model) => {
        if (fullText) {
          updateMessage(convId, assistantId, {
            content: fullText,
            model: model || undefined,
          })
        } else {
          // Aborted — keep partial text if any
        }
        setStreamingMessageId(null)
        setIsLoading(false)
        abortRef.current = null
      },
      (errorMsg) => {
        const isNetwork =
          errorMsg.includes('fetch') ||
          errorMsg.includes('Failed to fetch') ||
          errorMsg.includes('NetworkError')
        const isAuth =
          errorMsg.includes('Invalid API key') ||
          errorMsg.includes('authentication_error') ||
          errorMsg.includes('401')

        if (isNetwork) {
          setError(
            `Cannot connect to the LLM endpoint at ${currentSettings.apiBaseUrl}. Verify the URL and that the proxy is reachable.`
          )
          updateMessage(convId, assistantId, { content: '' })
        } else if (isAuth) {
          setError('Invalid API key. Update it in Settings → API Configuration.')
          updateMessage(convId, assistantId, { content: '' })
        } else {
          const partial = useChatStore
            .getState()
            .conversations.find((c) => c.id === convId)
            ?.messages.find((m) => m.id === assistantId)?.content

          if (partial) {
            updateMessage(convId, assistantId, {
              content: partial + '\n\n⚠️ ' + errorMsg,
            })
          } else {
            updateMessage(convId, assistantId, {
              content: '⚠️ ' + errorMsg,
            })
          }
        }
        setStreamingMessageId(null)
        setIsLoading(false)
        abortRef.current = null
      },
      controller.signal
    )
  }, [])

  const abortStream = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const dismissError = useCallback(() => setError(null), [])

  const updateMessageContent = useCallback(
    (messageId: string, newContent: string) => {
      const { activeConversationId } = useChatStore.getState()
      if (!activeConversationId) return
      useChatStore.getState().updateMessage(activeConversationId, messageId, {
        content: newContent,
      })
    },
    []
  )

  return {
    messages,
    isLoading,
    streamingMessageId,
    error,
    sendMessage: send,
    abortStream,
    dismissError,
    updateMessageContent,
  }
}
