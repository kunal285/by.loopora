import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-3">
        <div className="warm-shimmer h-3 w-32 rounded-full" />
        <div className="warm-shimmer h-11 w-64 rounded-2xl" />
        <div className="warm-shimmer h-4 w-96 max-w-full rounded-full" />
      </div>

      {/* Filter Bar Skeleton */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="warm-shimmer h-8 w-24 rounded-full" />
          ))}
        </div>
        <div className="flex gap-3">
          <div className="warm-shimmer h-9 w-48 rounded-full" />
          <div className="warm-shimmer h-9 w-32 rounded-full" />
        </div>
      </div>

      <ProductGridSkeleton count={6} />
    </div>
  );
}
