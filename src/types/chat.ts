export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  isStreaming?: boolean
}

export interface ChatSource {
  name: string
  dish: string
  author: string
  ingredientCount: number
  score: number
}
