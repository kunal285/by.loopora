export default function CheckoutLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="mb-10 space-y-2">
        <div className="warm-shimmer h-3 w-28 rounded-full" />
        <div className="warm-shimmer h-10 w-64 rounded-2xl" />
      </div>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="warm-shimmer h-[520px] rounded-2xl lg:col-span-7" />
        <div className="warm-shimmer h-80 rounded-2xl lg:col-span-5" />
      </div>
    </div>
  );
}
