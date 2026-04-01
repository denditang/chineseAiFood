import type { RecipeSource } from '@/types/recipe'

interface Props {
  sources: RecipeSource[]
}

export default function SourceCards({ sources }: Props) {
  if (sources.length === 0) return null

  return (
    <div className="mb-1">
      <p className="text-xs text-gray-500/80 mb-2 flex items-center gap-1.5">
        <span className="inline-flex w-4 h-4 rounded-full items-center justify-center"
          style={{ background: 'rgba(139,26,26,0.1)' }}>
          <span className="w-1.5 h-1.5 rounded-full bg-imperial-red opacity-70" />
        </span>
        参考了 <strong className="text-imperial-red/70 font-medium">{sources.length}</strong> 道菜谱
      </p>

      <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
        {sources.map((source, i) => (
          <div
            key={i}
            className="flex-shrink-0 rounded-xl px-3.5 py-2.5 min-w-[150px] max-w-[190px] transition-all duration-200 hover:-translate-y-0.5"
            style={{
              background: 'rgba(255,255,255,0.9)',
              border: '1px solid rgba(193,127,36,0.18)',
              boxShadow: '0 2px 8px rgba(26,26,46,0.06)',
            }}
          >
            {/* Name */}
            <p className="text-imperial-red text-xs font-semibold truncate mb-1">
              {source.name}
            </p>

            {/* Meta */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs px-1.5 py-0.5 rounded-md"
                style={{ background: 'rgba(193,127,36,0.1)', color: 'rgba(139,26,26,0.6)' }}>
                {source.ingredientCount} 种食材
              </span>
            </div>

            {source.author && (
              <p className="text-gray-400/70 text-xs mt-1 truncate">
                {source.author}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
