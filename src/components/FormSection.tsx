import type { ReactNode } from "react";

interface FormSectionProps {
  index: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}

export function FormSection({
  index,
  title,
  description,
  action,
  children,
}: FormSectionProps) {
  return (
    <section
      aria-labelledby={`section-${index}`}
      className="border-t border-rule pt-7 pb-8"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs tracking-[0.14em] text-ink-muted">
              {index}
            </span>
            <h2
              id={`section-${index}`}
              className="text-base font-semibold tracking-tight text-ink sm:text-lg"
            >
              {title}
            </h2>
          </div>
          {description ? (
            <p className="text-sm text-ink-secondary">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      {children}
    </section>
  );
}
