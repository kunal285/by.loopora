import Button from "@/components/ui/Button";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface/60 px-6 py-16 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sand text-espresso">
          <Icon className="h-5 w-5" strokeWidth={1.5} />
        </div>
      )}
      <h3 className="font-serif text-[24px] font-medium text-espresso">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">
          {description}
        </p>
      )}
      {actionLabel && (actionHref || onAction) && (
        <div className="mt-6">
          <Button href={actionHref} onClick={onAction} variant="secondary">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
