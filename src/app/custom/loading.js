export default function CustomLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
        <div className="warm-shimmer mx-auto h-3 w-28 rounded-full" />
        <div className="warm-shimmer mx-auto h-11 w-72 rounded-2xl" />
        <div className="warm-shimmer mx-auto h-4 w-96 max-w-full rounded-full" />
      </div>
      <div className="warm-shimmer mx-auto h-[480px] max-w-2xl rounded-2xl" />
    </div>
  );
}
