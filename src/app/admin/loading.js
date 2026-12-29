export default function AdminLoading() {
  return (
    <div className="max-w-5xl space-y-8">
      <div className="space-y-2">
        <div className="warm-shimmer h-3 w-28 rounded-full" />
        <div className="warm-shimmer h-9 w-64 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="warm-shimmer h-28 rounded-2xl" />
        ))}
      </div>
      <div className="warm-shimmer h-72 w-full rounded-2xl" />
    </div>
  );
}
