export default function ChatLoading() {
  return (
    <div className="flex h-screen bg-[var(--bg-primary)]">
      <div className="w-[260px] bg-[var(--bg-secondary)] hidden md:block">
        <div className="h-14 border-b border-[var(--border)] flex items-center px-4">
          <div className="w-5 h-5 rounded-full bg-[var(--bg-hover)] animate-pulse" />
          <div className="w-16 h-3 ml-2 rounded bg-[var(--bg-hover)] animate-pulse" />
        </div>
        <div className="p-3 space-y-2">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="h-8 rounded-lg bg-[var(--bg-hover)] animate-pulse"
              style={{ animationDelay: `${i * 100}ms` }}
            />
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        <div className="h-14 border-b border-[var(--border)] flex items-center px-4">
          <div className="w-32 h-3 rounded bg-[var(--bg-hover)] animate-pulse" />
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-[var(--bg-hover)] animate-pulse" />
        </div>
        <div className="p-4">
          <div className="h-12 rounded-2xl bg-[var(--bg-hover)] animate-pulse max-w-[760px] mx-auto" />
        </div>
      </div>
    </div>
  )
}
