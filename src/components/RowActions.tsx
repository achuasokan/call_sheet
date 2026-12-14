interface RowActionsProps {
  itemLabel: string;
  onEdit: () => void;
  onDelete: () => void;
}

export function RowActions({ itemLabel, onEdit, onDelete }: RowActionsProps) {
  return (
    <div className="inline-flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Edit ${itemLabel}`}
        title={`Edit ${itemLabel}`}
        className="inline-flex items-center justify-center p-1.5 text-ink-secondary transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5"
        >
          <path d="M11.5 2.5a1.414 1.414 0 0 1 2 2L5.25 12.75 2 13.5l.75-3.25L11.5 2.5Z" />
        </svg>
      </button>

      <button
        type="button"
        onClick={onDelete}
        aria-label={`Delete ${itemLabel}`}
        title={`Delete ${itemLabel}`}
        className="inline-flex items-center justify-center p-1.5 text-ink-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3.5 w-3.5"
        >
          <path d="M2.5 4h11" />
          <path d="M6 4V2.75a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75V4" />
          <path d="M4 4l.75 8.5a1 1 0 0 0 1 .9h4.5a1 1 0 0 0 1-.9L12 4" />
        </svg>
      </button>
    </div>
  );
}
