'use client'

import { useState, useCallback, useRef } from 'react'
import type { Message } from '@/types/chat'
import type { RecipeSource } from '@/types/recipe'

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentSources, setCurrentSources] = useState<RecipeSource[]>([])
  const [suggestedQuestions, setSuggestedQuestions] = useState<string[]>([])
  const abortControllerRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || isLoading) return

      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content,
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)
      setCurrentSources([])
      setSuggestedQuestions([])

      const assistantId = (Date.now() + 1).toString()
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          content: '',
          timestamp: new Date(),
          isStreaming: true,
        },
      ])

      abortControllerRef.current = new AbortController()

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: content,
            history: messages.slice(-8).map((m) => ({
              role: m.role,
              content: m.content,
            })),
          }),
          signal: abortControllerRef.current.signal,
        })

        if (!response.ok) throw new Error('API request failed')

        const reader = response.body!.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            try {
              const data = JSON.parse(line.slice(6))

              if (data.type === 'sources') {
                setCurrentSources(data.sources || [])
                setSuggestedQuestions(data.suggestedQuestions || [])
              } else if (data.type === 'text') {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, content: msg.content + data.content }
                      : msg
                  )
                )
              } else if (data.type === 'done') {
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === assistantId
                      ? { ...msg, isStreaming: false }
                      : msg
                  )
                )
              }
            } catch {
              // skip malformed lines
            }
          }
        }
      } catch (error: unknown) {
        if ((error as Error).name !== 'AbortError') {
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId
                ? {
                    ...msg,
                    content: '抱歉，出现了错误，请稍后重试。',
                    isStreaming: false,
                  }
                : msg
            )
          )
        }
      } finally {
        setIsLoading(false)
      }
    },
    [messages, isLoading]
  )

  const stopGeneration = useCallback(() => {
    abortControllerRef.current?.abort()
    setIsLoading(false)
    setMessages((prev) =>
      prev.map((msg) =>
        msg.isStreaming ? { ...msg, isStreaming: false } : msg
      )
    )
  }, [])

  const clearMessages = useCallback(() => {
    setMessages([])
    setCurrentSources([])
    setSuggestedQuestions([])
  }, [])

  return {
    messages,
    isLoading,
    currentSources,
    suggestedQuestions,
    sendMessage,
    stopGeneration,
    clearMessages,
  }
}
