import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { Conversation, AppSettings, Message } from './types'

function truncateTitle(text: string, max = 40): string {
  if (text.length <= max) return text
  const trimmed = text.slice(0, max)
  const lastSpace = trimmed.lastIndexOf(' ')
  return (lastSpace > 0 ? trimmed.slice(0, lastSpace) : trimmed) + '...'
}

interface ChatStore {
  conversations: Conversation[]
  activeConversationId: string | null
  settings: AppSettings

  setActiveConversation: (id: string | null) => void
  createConversation: () => string
  addConversation: (conversation: Conversation) => void
  renameConversation: (id: string, newTitle: string) => void
  updateConversation: (id: string, updates: Partial<Conversation>) => void
  deleteConversation: (id: string) => void
  updateSettings: (settings: Partial<AppSettings>) => void
  addMessage: (conversationId: string, message: Message) => void
  updateMessage: (
    conversationId: string,
    messageId: string,
    updates: Partial<Message>
  ) => void
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      conversations: [],
      activeConversationId: null,
      settings: {
        apiBaseUrl: 'https://freellmapi-morning-water-1642.fly.dev/v1',
        apiKey: '',
        defaultModel: 'auto',
        systemPrompt: 'You are a helpful, harmless, and honest AI assistant.',
        fontSize: 'medium',
        messageWidth: 760,
      },

      setActiveConversation: (id) => set({ activeConversationId: id }),

      createConversation: () => {
        const id = uuidv4()
        const conv: Conversation = {
          id,
          title: 'New Chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          model: useChatStore.getState().settings.defaultModel,
        }
        set((state) => ({
          conversations: [...state.conversations, conv],
        }))
        return id
      },

      addConversation: (conversation) =>
        set((state) => ({
          conversations: [...state.conversations, conversation],
        })),

      renameConversation: (id, newTitle) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, title: newTitle } : c
          ),
        })),

      updateConversation: (id, updates) =>
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        })),

      deleteConversation: (id) =>
        set((state) => {
          const filtered = state.conversations.filter((c) => c.id !== id)
          let nextId = state.activeConversationId
          if (state.activeConversationId === id) {
            nextId =
              filtered.length > 0
                ? filtered.reduce((a, b) =>
                    a.updatedAt > b.updatedAt ? a : b
                  ).id
                : null
          }
          return { conversations: filtered, activeConversationId: nextId }
        }),

      updateSettings: (newSettings) =>
        set((state) => ({
          settings: { ...state.settings, ...newSettings },
        })),

      addMessage: (conversationId, message) =>
        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== conversationId) return c

            const isFirstUserMessage =
              c.messages.length === 0 && message.role === 'user'
            const title = isFirstUserMessage
              ? truncateTitle(message.content)
              : c.title

            return {
              ...c,
              title,
              messages: [...c.messages, message],
              updatedAt: Date.now(),
            }
          }),
        })),

      updateMessage: (conversationId, messageId, updates) =>
        set((state) => ({
          conversations: state.conversations.map((c) => {
            if (c.id !== conversationId) return c
            return {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, ...updates } : m
              ),
              updatedAt: Date.now(),
            }
          }),
        })),
    }),
    { name: 'Tectonic-storage', version: 1 }
  )
)
