interface Props {
  questions: string[]
  onSelect: (q: string) => void
}

export default function SuggestedQuestions({ questions, onSelect }: Props) {
  if (questions.length === 0) return null

  return (
    <div>
      <p className="text-xs text-gray-400/70 mb-2.5 flex items-center gap-1.5">
        <span className="text-golden-yellow/60">✦</span>
        猜你想问
      </p>
      <div className="flex flex-wrap gap-2">
        {questions.map((q, i) => (
          <button
            key={i}
            onClick={() => onSelect(q)}
            className="text-xs px-3.5 py-2 rounded-xl transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
            style={{
              background: 'rgba(255,255,255,0.85)',
              border: '1px solid rgba(193,127,36,0.2)',
              color: 'rgba(139,26,26,0.75)',
              boxShadow: '0 1px 6px rgba(26,26,46,0.05)',
            }}
          >
            {q}
          </button>
        ))}
      </div>
    </div>
  )
}
