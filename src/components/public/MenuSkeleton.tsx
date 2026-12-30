export default function MenuSkeleton() {
  return (
    <div className="min-h-screen bg-[#f8efdc]">
      {/* Hero Skeleton */}
      <div className="bg-[#7c2627]/85 py-14 px-4 flex flex-col items-center">
        <div className="w-64 sm:w-80 h-20 rounded-2xl bg-white/15 animate-pulse mb-4" />
        <div className="w-56 h-7 rounded-full bg-white/10 animate-pulse" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-pulse">
        {/* Category nav skeleton */}
        <div className="flex gap-2 mb-8 overflow-hidden">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="h-9 w-24 public-skeleton rounded-full flex-shrink-0" />
          ))}
        </div>

        {/* Cards skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#1a1a1a]/10 shadow-sm overflow-hidden flex flex-col h-full"
            >
              <div className="w-full h-28 sm:h-48 public-skeleton flex-shrink-0" />
              <div className="flex-1 p-3 sm:p-5 flex flex-col">
                <div className="h-3 w-20 public-skeleton rounded mb-2" />
                <div className="h-5 w-3/4 public-skeleton rounded mb-2" />
                <div className="h-3 w-full public-skeleton rounded mb-1" />
                <div className="h-3 w-2/3 public-skeleton rounded mb-4 flex-1" />
                <div className="h-6 w-16 public-skeleton rounded mt-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
