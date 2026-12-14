interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start justify-between gap-4 border border-dashed border-rule-strong bg-paper-elevated/70 px-5 py-6 sm:flex-row sm:items-center">
      <div className="space-y-1">
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="text-xs leading-relaxed text-ink-muted">{description}</p>
      </div>

      <button
        type="button"
        onClick={onAction}
        className="inline-flex w-full shrink-0 items-center justify-center gap-2 border border-ink bg-ink px-4 py-2.5 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto sm:py-2"
      >
        <span aria-hidden="true" className="text-sm leading-none">
          +
        </span>
        <span>{actionLabel}</span>
      </button>
    </div>
  );
}
