export default function StoryLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-16 px-4 py-12 sm:px-6 md:py-20 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12">
        <div className="space-y-4 md:col-span-6">
          <div className="warm-shimmer h-3 w-24 rounded-full" />
          <div className="warm-shimmer h-11 w-4/5 rounded-2xl" />
          <div className="warm-shimmer h-4 w-full rounded-full" />
          <div className="warm-shimmer h-4 w-5/6 rounded-full" />
        </div>
        <div className="md:col-span-6">
          <div className="warm-shimmer aspect-[4/5] w-full rounded-t-full rounded-b-2xl" />
        </div>
      </div>
      <div className="warm-shimmer h-56 w-full rounded-2xl" />
    </div>
  );
}
