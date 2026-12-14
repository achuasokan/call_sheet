export function Header() {
  return (
    <header className="border-b border-rule bg-paper">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 sm:px-8 lg:px-10">
        <div className="flex items-baseline gap-3.5">
          <span className="text-lg font-bold tracking-tight text-ink sm:text-xl">
            CALLSHEET.
          </span>
          <span className="hidden h-3.5 w-px bg-rule-strong sm:inline-block" aria-hidden="true" />
          <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase">
            PRODUCTION SCHEDULER
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="border border-rule bg-paper-elevated px-2.5 py-1 font-mono text-[11px] tracking-[0.12em] text-ink-secondary uppercase">
            Draft Sheet
          </span>
        </div>
      </div>
    </header>
  );
}
