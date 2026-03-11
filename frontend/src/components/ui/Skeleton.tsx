export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`bg-white/5 rounded-lg animate-pulse ${className}`} />
}

export function SkeletonText({ lines = 3, className = '' }: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="h-3 bg-white/5 rounded animate-pulse"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  )
}

export function SkeletonAgentCard() {
  return (
    <div className="glass-card p-6 space-y-3 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-xl bg-white/5" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-white/5 rounded w-3/4" />
          <div className="h-3 bg-white/5 rounded w-1/2" />
        </div>
      </div>
      <div className="h-5 bg-white/5 rounded w-24" />
      <div className="flex gap-1.5">
        <div className="h-4 bg-white/5 rounded-full w-12" />
        <div className="h-4 bg-white/5 rounded-full w-16" />
        <div className="h-4 bg-white/5 rounded-full w-10" />
      </div>
      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="flex gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-3 h-3 bg-white/5 rounded" />
          ))}
        </div>
        <div className="h-3 bg-white/5 rounded w-16" />
      </div>
    </div>
  )
}

export function SkeletonAgentGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonAgentCard key={i} />
      ))}
    </div>
  )
}

export function SkeletonDetailPage() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-white/5" />
        <div className="flex-1 space-y-2">
          <div className="h-6 bg-white/5 rounded w-1/3" />
          <div className="h-4 bg-white/5 rounded w-1/2" />
          <div className="flex gap-2">
            <div className="h-6 bg-white/5 rounded w-20" />
            <div className="h-6 bg-white/5 rounded w-16" />
          </div>
        </div>
      </div>
      <div className="flex gap-2 border-b border-white/5 pb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-8 bg-white/5 rounded w-20" />
        ))}
      </div>
      <SkeletonText lines={6} />
    </div>
  )
}
