const TONE_CLASSES = {
  sage: "bg-sage-soft/95 text-sage-dark border border-sage/20",
  sand: "bg-linen/95 text-espresso border border-line/80",
  terracotta: "bg-terracotta/15 text-terracotta-dark border border-terracotta/25",
  espresso: "bg-espresso text-cream border border-espresso",
};

export default function Badge({ children, tone = "sage", className = "" }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] backdrop-blur-[2px] sm:text-[11px]",
        TONE_CLASSES[tone] || TONE_CLASSES.sage,
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}
