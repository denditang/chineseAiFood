'use client'

import { useState, useRef, KeyboardEvent } from 'react'

interface Props {
  onSend: (message: string) => void
  onStop: () => void
  isLoading: boolean
  placeholder?: string
}

export default function InputBar({
  onSend,
  onStop,
  isLoading,
  placeholder = '请问有什么想做的菜？',
}: Props) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    const trimmed = value.trim()
    if (!trimmed || isLoading) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInput = () => {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = Math.min(el.scrollHeight, 120) + 'px'
    }
  }

  const canSend = value.trim().length > 0 && !isLoading

  return (
    <div
      className="flex items-end gap-2.5 rounded-2xl px-4 py-3 input-focus"
      style={{
        background: 'rgba(255,255,255,0.9)',
        border: '1.5px solid rgba(193,127,36,0.2)',
        boxShadow: '0 2px 12px rgba(26,26,46,0.06)',
      }}
    >
      {/* Textarea */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder={placeholder}
        rows={1}
        disabled={isLoading}
        className="
          flex-1 resize-none bg-transparent border-none outline-none
          text-sm text-gray-800 leading-relaxed
          placeholder:text-gray-400/70
          disabled:text-gray-400
          max-h-[120px] overflow-y-auto
          py-0.5
        "
        style={{ fontFamily: 'inherit' }}
      />

      {/* Action button */}
      {isLoading ? (
        <button
          onClick={onStop}
          className="
            flex-shrink-0 w-9 h-9 rounded-xl
            flex items-center justify-center
            transition-all duration-200 hover:scale-105 active:scale-95
          "
          style={{
            background: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
            boxShadow: '0 2px 8px rgba(220,38,38,0.2)',
          }}
          title="停止生成"
        >
          <svg className="w-3.5 h-3.5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        </button>
      ) : (
        <button
          onClick={handleSend}
          disabled={!canSend}
          className="
            flex-shrink-0 w-9 h-9 rounded-xl
            flex items-center justify-center
            transition-all duration-200
            disabled:opacity-40 disabled:cursor-not-allowed
            hover:scale-105 active:scale-95
          "
          style={canSend ? {
            background: 'linear-gradient(135deg, #8B1A1A 0%, #6B1010 100%)',
            boxShadow: '0 3px 12px rgba(139,26,26,0.35)',
          } : {
            background: '#e5e7eb',
          }}
          title="发送 (Enter)"
        >
          <svg
            className={`w-4 h-4 ${canSend ? 'text-white' : 'text-gray-400'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        </button>
      )}
    </div>
  )
}
