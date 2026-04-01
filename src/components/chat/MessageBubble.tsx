import type { Message } from '@/types/chat'
import ReactMarkdown from 'react-markdown'

interface Props {
  message: Message
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 mb-6 message-fade-in ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>

      {/* Avatar */}
      <div className="flex-shrink-0">
        {isUser ? (
          <div
            className="w-9 h-9 rounded-2xl flex items-center justify-center text-white text-xs font-bold"
            style={{
              background: 'linear-gradient(135deg, #C17F24 0%, #A86B1A 100%)',
              boxShadow: '0 3px 10px rgba(193,127,36,0.35)',
            }}
          >
            我
          </div>
        ) : (
          <div
            className="w-9 h-9 rounded-2xl flex items-center justify-center text-white text-xs font-bold"
            style={{
              background: 'linear-gradient(135deg, #8B1A1A 0%, #6B1010 100%)',
              boxShadow: '0 3px 10px rgba(139,26,26,0.3)',
            }}
          >
            厨
          </div>
        )}
      </div>

      {/* Bubble */}
      <div className={`max-w-[80%] sm:max-w-[75%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${isUser ? 'rounded-tr-sm' : 'rounded-tl-sm'}`}
          style={isUser ? {
            background: 'linear-gradient(135deg, #C17F24 0%, #A86B1A 100%)',
            boxShadow: '0 4px 16px rgba(193,127,36,0.25), 0 1px 4px rgba(193,127,36,0.15)',
          } : {
            background: 'rgba(255,255,255,0.95)',
            boxShadow: '0 4px 16px rgba(26,26,46,0.07), 0 1px 3px rgba(26,26,46,0.04)',
            border: '1px solid rgba(193,127,36,0.1)',
          }}
        >
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-white">
              {message.content}
            </p>
          ) : (
            <div className="prose prose-sm max-w-none">
              {message.content ? (
                <ReactMarkdown>{message.content}</ReactMarkdown>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">正在思考</span>
                  <span className="flex gap-1">
                    {[0, 1, 2].map(i => (
                      <span
                        key={i}
                        className="inline-block w-1 h-1 rounded-full bg-golden-yellow"
                        style={{ animation: `blink 1.2s ease-in-out ${i * 0.2}s infinite` }}
                      />
                    ))}
                  </span>
                </div>
              )}
              {message.isStreaming && (
                <span className="inline-block w-0.5 h-4 bg-imperial-red streaming-cursor ml-0.5 align-middle" />
              )}
            </div>
          )}
        </div>

        {/* Timestamp */}
        <time className={`text-xs mt-1.5 px-1 ${isUser ? 'text-golden-yellow/60' : 'text-gray-400/70'}`}>
          {new Date(message.timestamp).toLocaleTimeString('zh-CN', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </time>
      </div>
    </div>
  )
}
