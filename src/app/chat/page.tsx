'use client'

import { useEffect, useCallback, useState } from 'react'
import { X } from 'lucide-react'
import { useChat } from '@/hooks/useChat'
import { useChatStore } from '@/lib/store'
import { useKeyboard } from '@/hooks/useKeyboard'
import MessageList from '@/components/chat/MessageList'
import ChatInput from '@/components/chat/ChatInput'
import EmptyState from '@/components/chat/EmptyState'

export default function ChatPage() {
  const {
    messages,
    isLoading,
    streamingMessageId,
    error,
    sendMessage,
    abortStream,
    dismissError,
    updateMessageContent,
  } = useChat()

  const conversations = useChatStore((s) => s.conversations)
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const createConversation = useChatStore((s) => s.createConversation)
  const [inputInitial, setInputInitial] = useState<string | undefined>()

  useEffect(() => {
    if (!activeConversationId && conversations.length > 0) {
      const mostRecent = conversations.reduce((a, b) =>
        a.updatedAt > b.updatedAt ? a : b
      )
      setActiveConversation(mostRecent.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const activeConv = conversations.find((c) => c.id === activeConversationId)
  const title = activeConv?.title ?? 'Tectonic'

  useEffect(() => {
    document.title = title + ' — Tectonic'
  }, [title])

  const handleNewChat = useCallback(() => {
    const id = createConversation()
    setActiveConversation(id)
  }, [createConversation, setActiveConversation])

  const handleFocusInput = useCallback(() => {
    const el = document.getElementById('chat-input')
    el?.focus()
  }, [])

  const handleEscape = useCallback(() => {
    if (streamingMessageId) {
      abortStream()
    }
  }, [streamingMessageId, abortStream])

  const handleEditLastMessage = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')
    if (lastUser) {
      setInputInitial(lastUser.content)
      setTimeout(() => {
        const el = document.getElementById('chat-input')
        el?.focus()
      }, 0)
    }
  }, [messages])

  useKeyboard({
    onNewChat: handleNewChat,
    onFocusInput: handleFocusInput,
    onEscape: handleEscape,
    onEditLastMessage: handleEditLastMessage,
    hasMessages: messages.length > 0,
    inputEmpty: true,
    settingsOpen: false,
    isStreaming: streamingMessageId !== null,
  })

  const handleEditMessage = useCallback(
    (messageId: string, newContent: string) => {
      updateMessageContent(messageId, newContent)
    },
    [updateMessageContent]
  )

  const handleRegenerate = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')
    if (lastUser) sendMessage(lastUser.content)
  }, [messages, sendMessage])

  const showEmpty = messages.length === 0 && !isLoading

  return (
    <div className="flex flex-col h-full">
      {error && (
        <div className="bg-red-900/60 border-b border-red-700 px-4 py-2.5 flex items-center justify-between shrink-0">
          <span className="text-sm text-red-200">{error}</span>
          <button
            onClick={dismissError}
            className="text-red-300 hover:text-red-100 shrink-0 ml-3"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {showEmpty ? (
        <EmptyState onSend={sendMessage} />
      ) : (
        <MessageList
          messages={messages}
          streamingMessageId={streamingMessageId}
          onEditMessage={handleEditMessage}
          onRegenerate={handleRegenerate}
        />
      )}
      <ChatInput
        onSend={sendMessage}
        onStop={abortStream}
        isLoading={isLoading}
        isStreaming={streamingMessageId !== null}
        initialValue={inputInitial}
      />
    </div>
  )
}
