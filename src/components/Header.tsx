import Link from "next/link";
import type { ReactNode } from "react";

interface HeaderProps {
  badge?: string | null;
  actions?: ReactNode;
  banner?: ReactNode;
}

export function Header({
  badge = "Draft Sheet",
  actions,
  banner,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 sm:px-8 lg:px-10">
        <div className="flex items-baseline gap-3.5">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-ink transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:text-xl"
          >
            CALLSHEET.
          </Link>
          <span
            className="hidden h-3.5 w-px bg-rule-strong sm:inline-block"
            aria-hidden="true"
          />
          <span className="hidden font-mono text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase sm:inline-block">
            PRODUCTION SCHEDULER
          </span>
        </div>

        {badge || actions ? (
          <div className="flex items-center gap-3">
            {badge ? (
              <span className="hidden border border-rule bg-paper-elevated px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] text-ink-secondary uppercase sm:inline-block">
                {badge}
              </span>
            ) : null}
            {actions}
          </div>
        ) : null}
      </div>

      {banner}
    </header>
  );
}
