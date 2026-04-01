'use client'

import { useState } from 'react'
import { useChat } from '@/hooks/useChat'
import MessageList from '@/components/chat/MessageList'
import InputBar from '@/components/chat/InputBar'
import SourceCards from '@/components/chat/SourceCards'
import SuggestedQuestions from '@/components/chat/SuggestedQuestions'

const DEFAULT_QUESTIONS = [
  '西班牙金枪鱼沙拉怎么做？',
  '用金枪鱼能做什么菜？',
  '推荐几道简单的家常凉菜',
  '西红柿炒鸡蛋的正宗做法',
  '推荐适合新手的中国菜',
  '如何根据现有食材搭配菜肴？',
]

const SIDEBAR_BG = 'linear-gradient(175deg, #7A1515 0%, #8B1A1A 35%, #7D1818 65%, #6B1010 100%)'

function SidebarContent({
  onNewChat,
}: {
  onNewChat: () => void
}) {
  return (
    <>
      {/* Top gold rule */}
      <div className="h-px w-full flex-shrink-0"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(240,208,96,0.4), transparent)' }} />

      {/* Logo */}
      <div className="px-6 pt-8 pb-6 text-center flex-shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="relative inline-flex items-center justify-center mb-4">
          <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
            style={{
              background: 'radial-gradient(circle, rgba(240,208,96,0.15) 0%, rgba(240,208,96,0.05) 70%)',
              border: '1px solid rgba(240,208,96,0.25)',
            }}>
            🍜
          </div>
        </div>
        <h1 className="text-2xl font-bold mb-1 tracking-[0.25em]"
          style={{ color: '#F0D060', textShadow: '0 1px 8px rgba(240,208,96,0.3)' }}>
          中华味道
        </h1>
        <p className="text-xs tracking-widest uppercase mb-4"
          style={{ color: 'rgba(254,240,138,0.45)' }}>
          AI Culinary Assistant
        </p>
        <div className="flex items-center justify-center gap-2">
          <div className="flex-1 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(240,208,96,0.3))' }} />
          <span className="text-xs" style={{ color: 'rgba(240,208,96,0.4)' }}>✦</span>
          <div className="flex-1 h-px"
            style={{ background: 'linear-gradient(90deg, rgba(240,208,96,0.3), transparent)' }} />
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 py-5 flex-1 overflow-y-auto">
        <button
          onClick={onNewChat}
          className="w-full rounded-xl py-3 px-4 flex items-center gap-3 transition-all duration-200 text-sm font-medium"
          style={{
            border: '1px solid rgba(240,208,96,0.15)',
            background: 'rgba(255,255,255,0.04)',
            color: 'rgba(254,240,138,0.75)',
          }}
          onMouseEnter={e => {
            const el = e.currentTarget
            el.style.background = 'rgba(255,255,255,0.09)'
            el.style.borderColor = 'rgba(240,208,96,0.3)'
            el.style.color = 'rgba(254,240,138,1)'
          }}
          onMouseLeave={e => {
            const el = e.currentTarget
            el.style.background = 'rgba(255,255,255,0.04)'
            el.style.borderColor = 'rgba(240,208,96,0.15)'
            el.style.color = 'rgba(254,240,138,0.75)'
          }}
        >
          <span className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(240,208,96,0.12)' }}>
            <svg className="w-3.5 h-3.5" fill="none" stroke="#F0D060" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </span>
          新建对话
        </button>

        <div className="mt-6">
          <p className="text-xs uppercase tracking-widest mb-3 px-1"
            style={{ color: 'rgba(254,240,138,0.28)' }}>使用技巧</p>
          <div className="space-y-2">
            {[
              { icon: '🔍', text: '按食材搜索菜谱' },
              { icon: '🍳', text: '询问烹饪技巧' },
              { icon: '💡', text: '获取搭配建议' },
            ].map((tip, i) => (
              <div key={i} className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg"
                style={{ background: 'rgba(255,255,255,0.03)' }}>
                <span className="text-sm">{tip.icon}</span>
                <span className="text-xs" style={{ color: 'rgba(254,240,138,0.4)' }}>{tip.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="px-6 py-4 flex-shrink-0"
        style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center justify-center gap-2">
          <span className="text-xs" style={{ color: 'rgba(254,240,138,0.22)' }}>GraphRAG</span>
          <span className="text-xs" style={{ color: 'rgba(254,240,138,0.12)' }}>·</span>
          <span className="text-xs" style={{ color: 'rgba(254,240,138,0.22)' }}>智谱 AI</span>
        </div>
      </div>

      {/* Bottom gold rule */}
      <div className="h-px w-full flex-shrink-0"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(240,208,96,0.4), transparent)' }} />
    </>
  )
}

export default function ChatPage() {
  const {
    messages,
    isLoading,
    currentSources,
    suggestedQuestions,
    sendMessage,
    stopGeneration,
    clearMessages,
  } = useChat()

  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #FDF6E3 0%, #F5F0E8 100%)' }}>

      {/* ===== Desktop sidebar (normal flow, always visible) ===== */}
      <aside className="hidden lg:flex flex-col w-72 flex-shrink-0 overflow-hidden"
        style={{ background: SIDEBAR_BG }}>
        <SidebarContent onNewChat={clearMessages} />
      </aside>

      {/* ===== Mobile sidebar overlay ===== */}
      {sidebarOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40 lg:hidden"
            style={{ background: 'rgba(26,26,46,0.5)', backdropFilter: 'blur(4px)' }}
            onClick={() => setSidebarOpen(false)}
          />
          {/* Drawer */}
          <aside
            className="fixed inset-y-0 left-0 z-50 flex flex-col w-72 lg:hidden sidebar-slide-in"
            style={{ background: SIDEBAR_BG }}>
            <SidebarContent onNewChat={() => { clearMessages(); setSidebarOpen(false) }} />
          </aside>
        </>
      )}

      {/* ===== Main content ===== */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Header */}
        <header className="flex-shrink-0 flex items-center gap-3 px-4 sm:px-6 py-3.5"
          style={{
            background: 'linear-gradient(90deg, #8B1A1A 0%, #7D1818 100%)',
            boxShadow: '0 2px 16px rgba(139,26,26,0.3)',
          }}>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-200"
            style={{ background: 'rgba(255,255,255,0.1)' }}
            aria-label="打开菜单"
          >
            <svg className="w-5 h-5" fill="none" stroke="#F0D060" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Brand */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center text-lg flex-shrink-0"
              style={{ background: 'rgba(240,208,96,0.12)', border: '1px solid rgba(240,208,96,0.2)' }}>
              🥢
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-semibold leading-tight tracking-wide truncate"
                style={{ color: '#F0D060', textShadow: '0 1px 6px rgba(240,208,96,0.25)' }}>
                中华味道 · AI菜谱助手
              </h2>
              <p className="text-xs tracking-wide hidden sm:block"
                style={{ color: 'rgba(254,240,138,0.5)' }}>
                智能烹饪建议，传承中华美食文化
              </p>
            </div>
          </div>

          {/* Online status */}
          <div className="flex items-center gap-1.5 flex-shrink-0 mr-1">
            <div className="w-1.5 h-1.5 rounded-full pulse-gold"
              style={{ background: '#2E8B57' }} />
            <span className="text-xs hidden sm:block" style={{ color: 'rgba(254,240,138,0.4)' }}>在线</span>
          </div>

          {/* Mobile new chat */}
          <button
            onClick={clearMessages}
            className="lg:hidden w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors duration-200"
            style={{ background: 'rgba(255,255,255,0.1)' }}
            title="新建对话"
          >
            <svg className="w-4 h-4" fill="none" stroke="#F0D060" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </header>

        {/* Source cards */}
        {currentSources.length > 0 && (
          <div className="px-4 sm:px-6 pt-3 pb-2 flex-shrink-0"
            style={{
              background: 'rgba(255,255,255,0.7)',
              borderBottom: '1px solid rgba(193,127,36,0.1)',
              backdropFilter: 'blur(8px)',
            }}>
            <SourceCards sources={currentSources} />
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5">
            {messages.length === 0 ? (
              <WelcomeScreen onSelectQuestion={sendMessage} />
            ) : (
              <MessageList messages={messages} isLoading={isLoading} />
            )}
          </div>
        </div>

        {/* Suggested questions */}
        {suggestedQuestions.length > 0 && !isLoading && messages.length > 0 && (
          <div className="px-4 sm:px-6 pb-3 flex-shrink-0 max-w-3xl mx-auto w-full">
            <SuggestedQuestions questions={suggestedQuestions} onSelect={sendMessage} />
          </div>
        )}

        {/* Input */}
        <div className="flex-shrink-0 px-4 sm:px-6 py-4"
          style={{
            background: 'rgba(255,255,255,0.88)',
            backdropFilter: 'blur(12px)',
            borderTop: '1px solid rgba(193,127,36,0.12)',
            boxShadow: '0 -4px 20px rgba(26,26,46,0.04)',
          }}>
          <div className="max-w-3xl mx-auto">
            <InputBar
              onSend={sendMessage}
              onStop={stopGeneration}
              isLoading={isLoading}
              placeholder="请问有什么想做的菜？例如：西红柿炒鸡蛋怎么做？"
            />
            <p className="text-xs mt-2 text-center tracking-wide" style={{ color: 'rgba(156,163,175,0.7)' }}>
              按{' '}
              <kbd className="px-1.5 py-0.5 rounded text-xs font-mono"
                style={{ background: '#f3f4f6', color: '#6b7280' }}>Enter</kbd>
              {' '}发送 · {' '}
              <kbd className="px-1.5 py-0.5 rounded text-xs font-mono"
                style={{ background: '#f3f4f6', color: '#6b7280' }}>Shift+Enter</kbd>
              {' '}换行
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function WelcomeScreen({ onSelectQuestion }: { onSelectQuestion: (q: string) => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-8 py-12"
      style={{ minHeight: 'calc(100vh - 13rem)' }}>

      {/* Hero emblem */}
      <div className="text-center">
        <div className="relative inline-flex items-center justify-center mb-6">
          <div className="w-24 h-24 rounded-full flex items-center justify-center text-5xl"
            style={{
              background: 'radial-gradient(circle, rgba(139,26,26,0.08) 0%, rgba(193,127,36,0.05) 60%, transparent 100%)',
              border: '2px solid rgba(193,127,36,0.18)',
              boxShadow: '0 0 40px rgba(139,26,26,0.08)',
            }}>
            🍜
          </div>
          <div className="absolute inset-0 rounded-full pointer-events-none"
            style={{ border: '1px solid rgba(193,127,36,0.07)', transform: 'scale(1.3)' }} />
        </div>

        <h3 className="text-2xl sm:text-3xl font-bold mb-3 tracking-wide"
          style={{ color: '#8B1A1A', textShadow: '0 1px 4px rgba(139,26,26,0.08)' }}>
          您好，欢迎使用中华味道
        </h3>
        <p className="text-sm sm:text-base max-w-md mx-auto leading-relaxed"
          style={{ color: '#6b7280' }}>
          我可以帮您查找菜谱、提供烹饪建议，<br className="hidden sm:block" />
          让您轻松掌握中国美食的烹饪技巧
        </p>
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4 w-full max-w-md">
        <div className="flex-1 h-px"
          style={{ background: 'linear-gradient(90deg, transparent, rgba(193,127,36,0.3))' }} />
        <span className="text-sm" style={{ color: 'rgba(193,127,36,0.45)' }}>✦</span>
        <div className="flex-1 h-px"
          style={{ background: 'linear-gradient(90deg, rgba(193,127,36,0.3), transparent)' }} />
      </div>

      <p className="text-xs tracking-widest uppercase" style={{ color: '#9ca3af' }}>
        选择一个问题开始对话
      </p>

      {/* Question cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {DEFAULT_QUESTIONS.map((q, i) => (
          <button
            key={i}
            onClick={() => onSelectQuestion(q)}
            className="welcome-card text-left px-5 py-4 rounded-2xl group"
            style={{
              background: 'rgba(255,255,255,0.82)',
              border: '1px solid rgba(193,127,36,0.15)',
              boxShadow: '0 2px 12px rgba(26,26,46,0.05)',
            }}
          >
            <div className="flex items-start gap-3">
              <span className="w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: 'rgba(139,26,26,0.08)' }}>
                <span className="text-xs font-bold" style={{ color: '#8B1A1A' }}>›</span>
              </span>
              <span className="text-sm leading-snug" style={{ color: '#374151' }}>{q}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Badges */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {['GraphRAG 检索', '智谱 GLM 模型', '中华菜谱数据库'].map((badge, i) => (
          <span key={i} className="text-xs px-3 py-1 rounded-full"
            style={{
              background: 'rgba(193,127,36,0.08)',
              border: '1px solid rgba(193,127,36,0.18)',
              color: 'rgba(139,26,26,0.6)',
            }}>
            {badge}
          </span>
        ))}
      </div>
    </div>
  )
}
