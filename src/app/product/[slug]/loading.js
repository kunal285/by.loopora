export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-16 lg:px-8">
      <div className="warm-shimmer mb-8 h-4 w-28 rounded-full" />

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        {/* Gallery Skeleton */}
        <div className="space-y-4 lg:col-span-7">
          <div className="warm-shimmer aspect-square w-full rounded-2xl" />
          <div className="grid grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="warm-shimmer aspect-square w-full rounded-xl"
              />
            ))}
          </div>
        </div>

        {/* Details Skeleton */}
        <div className="space-y-6 lg:col-span-5">
          <div className="space-y-3 border-b border-line pb-6">
            <div className="warm-shimmer h-6 w-28 rounded-full" />
            <div className="warm-shimmer h-10 w-4/5 rounded-xl" />
            <div className="warm-shimmer h-7 w-24 rounded-full" />
          </div>
          <div className="space-y-2">
            <div className="warm-shimmer h-4 w-full rounded-full" />
            <div className="warm-shimmer h-4 w-5/6 rounded-full" />
            <div className="warm-shimmer h-4 w-2/3 rounded-full" />
          </div>
          <div className="space-y-3 pt-2">
            <div className="warm-shimmer h-12 w-full rounded-full" />
            <div className="warm-shimmer h-12 w-full rounded-full" />
          </div>
          <div className="space-y-3 border-y border-line py-4">
            <div className="warm-shimmer h-4 w-full rounded-full" />
            <div className="warm-shimmer h-4 w-full rounded-full" />
            <div className="warm-shimmer h-4 w-3/4 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
