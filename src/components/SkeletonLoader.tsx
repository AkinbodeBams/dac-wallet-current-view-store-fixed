// app/wallet/components/SkeletonLoader.tsx

export default function SkeletonLoader() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 glass-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="h-8 w-32 bg-surface-soft animate-pulse rounded-lg" />
          <div className="h-8 w-8 bg-surface-soft animate-pulse rounded-full" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 pb-24 space-y-6">
        {/* Balance card skeleton */}
        <div className="glass-card rounded-3xl p-6 animate-pulse">
          <div className="h-4 w-24 bg-surface-soft rounded mb-2" />
          <div className="h-10 w-48 bg-surface-soft rounded mb-4" />
          <div className="flex gap-4">
            <div className="h-10 w-24 bg-surface-soft rounded-full" />
            <div className="h-10 w-24 bg-surface-soft rounded-full" />
          </div>
        </div>

        {/* Top cryptos skeleton */}
        <div>
          <div className="h-6 w-40 bg-surface-soft rounded mb-3 animate-pulse" />
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="glass-card rounded-xl p-4 flex items-center justify-between animate-pulse"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-surface-soft rounded-full" />
                  <div>
                    <div className="h-5 w-24 bg-surface-soft rounded mb-1" />
                    <div className="h-4 w-12 bg-surface-soft rounded" />
                  </div>
                </div>
                <div className="text-right">
                  <div className="h-5 w-20 bg-surface-soft rounded mb-1" />
                  <div className="h-4 w-16 bg-surface-soft rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 glass-card border-t border-border px-4 py-2">
        <div className="max-w-md mx-auto flex justify-around">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center p-2">
              <div className="h-6 w-6 bg-surface-soft rounded animate-pulse" />
              <div className="h-3 w-10 bg-surface-soft rounded mt-1 animate-pulse" />
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
