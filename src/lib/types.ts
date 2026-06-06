export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: number
  model?: string
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
  model: string
}

export interface AppSettings {
  apiBaseUrl: string
  apiKey: string
  defaultModel: string
  systemPrompt: string
  fontSize: 'small' | 'medium' | 'large'
  messageWidth: number
}
