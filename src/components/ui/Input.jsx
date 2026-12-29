export function Input({
  label,
  error,
  id,
  className = "",
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-[12px] font-medium uppercase tracking-[0.08em] text-muted"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={[
          "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-espresso placeholder:text-muted/60 transition-colors focus:border-espresso focus:outline-none",
          error ? "border-terracotta-dark" : "",
          className,
        ].join(" ")}
        {...props}
      />
      {error && <p className="text-[13px] text-terracotta-dark">{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  error,
  id,
  rows = 4,
  className = "",
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-[12px] font-medium uppercase tracking-[0.08em] text-muted"
        >
          {label}
        </label>
      )}
      <textarea
        id={id}
        rows={rows}
        className={[
          "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-espresso placeholder:text-muted/60 transition-colors focus:border-espresso focus:outline-none resize-y",
          error ? "border-terracotta-dark" : "",
          className,
        ].join(" ")}
        {...props}
      />
      {error && <p className="text-[13px] text-terracotta-dark">{error}</p>}
    </div>
  );
}

export function Select({
  label,
  error,
  id,
  children,
  className = "",
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-[12px] font-medium uppercase tracking-[0.08em] text-muted"
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className={[
          "w-full rounded-xl border border-line bg-surface px-4 py-3 text-[15px] text-espresso transition-colors focus:border-espresso focus:outline-none",
          error ? "border-terracotta-dark" : "",
          className,
        ].join(" ")}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-[13px] text-terracotta-dark">{error}</p>}
    </div>
  );
}
