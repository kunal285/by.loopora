const TONE_CLASSES = {
  sage: "bg-sage-soft text-sage-dark",
  sand: "bg-sand text-espresso",
  terracotta: "bg-terracotta/15 text-terracotta-dark",
  espresso: "bg-espresso text-cream",
};

export default function Badge({ children, tone = "sage", className = "" }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-[0.10em]",
        TONE_CLASSES[tone] || TONE_CLASSES.sage,
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
