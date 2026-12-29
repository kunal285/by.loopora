import {
  CategoryStripSkeleton,
  ProductGridSkeleton,
} from "@/components/ui/Skeleton";

export default function HomeLoading() {
  return (
    <div>
      {/* Hero Skeleton */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-5 lg:col-span-6">
            <div className="warm-shimmer h-3 w-44 rounded-full" />
            <div className="warm-shimmer h-12 w-4/5 rounded-2xl" />
            <div className="warm-shimmer h-12 w-3/5 rounded-2xl" />
            <div className="warm-shimmer h-4 w-full max-w-md rounded-full" />
            <div className="warm-shimmer h-4 w-4/5 max-w-md rounded-full" />
            <div className="flex gap-3 pt-2">
              <div className="warm-shimmer h-12 w-36 rounded-full" />
              <div className="warm-shimmer h-12 w-40 rounded-full" />
            </div>
          </div>
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="warm-shimmer aspect-[4/5] w-full max-w-[440px] rounded-t-full rounded-b-2xl" />
          </div>
        </div>
      </section>

      <CategoryStripSkeleton />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ProductGridSkeleton count={3} />
      </section>
    </div>
  );
}
