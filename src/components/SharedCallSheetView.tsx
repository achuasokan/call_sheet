"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { CallSheetPreview } from "@/components/CallSheetPreview";
import { Header } from "@/components/Header";
import { decodeCallSheetHash } from "@/lib/share";

function subscribeToHash(listener: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("hashchange", listener);
  return () => {
    window.removeEventListener("hashchange", listener);
  };
}

function getHashSnapshot(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.location.hash;
}

function getServerHashSnapshot(): string | null {
  return null;
}

export function SharedCallSheetView() {
  const rawHash = useSyncExternalStore(
    subscribeToHash,
    getHashSnapshot,
    getServerHashSnapshot,
  );

  const decoded = useMemo(() => {
    if (rawHash === null) {
      return null;
    }

    return decodeCallSheetHash(rawHash);
  }, [rawHash]);

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink print:min-h-0 print:bg-white">
      <Header
        badge="Read-Only View"
        actions={
          <Link
            href="/"
            className="inline-flex items-center border border-rule-strong bg-paper-elevated px-3.5 py-1.5 text-xs font-medium tracking-wide text-ink transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            Create Call Sheet
          </Link>
        }
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10 sm:px-8 sm:py-12 lg:py-14">
        {decoded === null ? (
          <div
            role="status"
            aria-live="polite"
            className="no-print border border-rule-strong bg-paper-elevated px-6 py-10 text-center"
          >
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">
              Loading Shared Call Sheet
            </p>
            <p className="mt-2 text-sm text-ink-secondary">
              Decoding production schedule from link...
            </p>
          </div>
        ) : null}

        {decoded?.status === "empty" ? (
          <section
            aria-label="No shared call sheet"
            className="no-print border border-dashed border-rule-strong bg-paper-elevated px-6 py-10"
          >
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">
              No Call Sheet Data
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              No schedule found in this URL.
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-secondary">
              Shared call sheets are stored directly in the URL fragment after{" "}
              <code className="font-mono text-xs text-ink">#</code>. Ask the
              producer for the complete share link, or create a new call sheet.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center border border-ink bg-ink px-4 py-2 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Create a Call Sheet
              </Link>
            </div>
          </section>
        ) : null}

        {decoded?.status === "invalid" ? (
          <section
            role="alert"
            aria-label="Invalid call sheet link"
            className="no-print border border-rule-strong bg-paper-elevated px-6 py-10"
          >
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">
              Invalid Link
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
              Unable to open this call sheet.
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-secondary">
              {decoded.reason} Verify that the entire link was copied without
              truncation, or create a new call sheet.
            </p>
            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center border border-ink bg-ink px-4 py-2 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                Go to Builder
              </Link>
            </div>
          </section>
        ) : null}

        {decoded?.status === "ok" ? (
          <div className="space-y-6">
            <div className="no-print flex flex-col gap-4 border-b border-rule pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase">
                  Public Production Schedule
                </p>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  Daily Call Sheet
                </h1>
                <p className="mt-1 text-xs text-ink-muted">
                  Read-only link · Anyone with this URL can view this schedule.
                </p>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                aria-label="Print call sheet or save as PDF"
                className="inline-flex w-full shrink-0 items-center justify-center border border-ink bg-ink px-4 py-2 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
              >
                Print / Save PDF
              </button>
            </div>

            <CallSheetPreview callSheet={decoded.callSheet} mode="shared" />
          </div>
        ) : null}
      </main>
    </div>
  );
}
