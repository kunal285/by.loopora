export function ProductCardSkeleton() {
  return (
    <div className="space-y-3">
      <div className="warm-shimmer aspect-square w-full rounded-2xl" />
      <div className="space-y-2 pt-1">
        <div className="warm-shimmer h-4 w-3/4 rounded-full" />
        <div className="warm-shimmer h-3.5 w-1/3 rounded-full" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-7 md:gap-y-10">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function CategoryStripSkeleton() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mb-8 flex items-end justify-between border-b border-line pb-4">
        <div className="space-y-2">
          <div className="warm-shimmer h-3 w-20 rounded-full" />
          <div className="warm-shimmer h-8 w-44 rounded-full" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="space-y-3">
            <div className="warm-shimmer aspect-[4/5] w-full rounded-t-full rounded-b-2xl" />
            <div className="warm-shimmer mx-auto h-4 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </section>
  );
}

export function SectionBlockSkeleton({ heightClass = "h-64" }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className={`warm-shimmer w-full rounded-2xl ${heightClass}`} />
    </div>
  );
}
