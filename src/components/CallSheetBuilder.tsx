"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CallSheetPreview } from "@/components/CallSheetPreview";
import { CastManager } from "@/components/CastManager";
import { FormSection } from "@/components/FormSection";
import { Header } from "@/components/Header";
import { SceneManager } from "@/components/SceneManager";
import { useCallSheet } from "@/hooks/useCallSheet";
import { buildShareUrl, MAX_SHARE_HASH_LENGTH } from "@/lib/share";
import { hasCallSheetContent } from "@/lib/utils";

type BannerNotice =
  | { kind: "empty" }
  | { kind: "cleared" }
  | { kind: "share"; copied: boolean; copyError: boolean };

export function CallSheetBuilder() {
  const {
    callSheet,
    shootDate,
    generalCallTime,
    location,
    scenes,
    cast,
    updateShootInfo,
    addScene,
    editScene,
    deleteScene,
    addCastMember,
    editCastMember,
    deleteCastMember,
    resetCallSheet,
  } = useCallSheet();

  const hasContent = hasCallSheetContent(callSheet);

  const [banner, setBanner] = useState<BannerNotice | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function clearScheduledTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function scheduleBannerClear() {
    clearScheduledTimer();
    timerRef.current = setTimeout(() => {
      setBanner(null);
      timerRef.current = null;
    }, 4000);
  }

  const shareUrl = useMemo(() => {
    if (banner?.kind !== "share" || !hasContent) {
      return null;
    }

    return buildShareUrl(callSheet);
  }, [banner?.kind, hasContent, callSheet]);

  const isShareTooLarge = useMemo(() => {
    if (!shareUrl) {
      return false;
    }

    const hashPayload = shareUrl.split("#")[1] ?? "";
    return hashPayload.length > MAX_SHARE_HASH_LENGTH;
  }, [shareUrl]);

  async function copyUrlToClipboard(url: string): Promise<boolean> {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      return false;
    }

    try {
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      return false;
    }
  }

  async function handleShare() {
    clearScheduledTimer();

    if (!hasContent) {
      setBanner({ kind: "empty" });
      scheduleBannerClear();
      return;
    }

    const generatedUrl = buildShareUrl(callSheet);
    const hashPayload = generatedUrl.split("#")[1] ?? "";

    if (hashPayload.length > MAX_SHARE_HASH_LENGTH) {
      setBanner({ kind: "share", copied: false, copyError: false });
      return;
    }

    const copied = await copyUrlToClipboard(generatedUrl);
    setBanner({ kind: "share", copied, copyError: !copied });
  }

  async function handleCopyClick() {
    if (!shareUrl || isShareTooLarge) {
      return;
    }

    clearScheduledTimer();
    const copied = await copyUrlToClipboard(shareUrl);
    setBanner({ kind: "share", copied, copyError: !copied });

    if (copied) {
      timerRef.current = setTimeout(() => {
        setBanner((prev) =>
          prev?.kind === "share" ? { ...prev, copied: false } : prev,
        );
        timerRef.current = null;
      }, 2500);
    }
  }

  function handleReset() {
    resetCallSheet();
    setBanner({ kind: "cleared" });
    scheduleBannerClear();
  }

  function renderSimpleNotice(role: "alert" | "status", message: string) {
    return (
      <div role={role} className="border-t border-rule bg-paper-elevated">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-3 sm:px-8 lg:px-10">
          <p className="text-xs text-ink">{message}</p>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="shrink-0 font-mono text-[11px] font-medium tracking-[0.1em] text-ink-muted uppercase underline-offset-4 hover:text-ink hover:underline"
          >
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  function renderHeaderBanner() {
    if (!banner) {
      return null;
    }

    if (banner.kind === "empty") {
      return renderSimpleNotice(
        "alert",
        "Enter shoot details, a scene, or cast information before sharing.",
      );
    }

    if (banner.kind === "cleared") {
      return renderSimpleNotice("status", "Call sheet draft cleared.");
    }

    if (!hasContent || !shareUrl) {
      return null;
    }

    if (isShareTooLarge) {
      return renderSimpleNotice(
        "alert",
        "This call sheet is too large to share in a single URL. Reduce text length or items and try again.",
      );
    }

    return (
      <div role="status" className="border-t border-rule bg-paper-elevated">
        <div className="mx-auto max-w-7xl space-y-2.5 px-6 py-3.5 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border border-rule-strong px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-ink uppercase">
                {banner.copied ? "Copied" : "Share Link"}
              </span>
              <p className="text-xs text-ink-secondary">
                {banner.copyError
                  ? "Clipboard unavailable — tap the link or copy icon below."
                  : "Anyone with this link can view this read-only call sheet."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Close share link bar"
              className="shrink-0 font-mono text-[11px] font-medium tracking-[0.1em] text-ink-muted uppercase underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Close
            </button>
          </div>

          <div className="flex flex-wrap items-stretch gap-2 sm:flex-nowrap">
            <div className="flex min-w-0 flex-1 items-center border border-rule-strong bg-paper">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Shareable call sheet URL"
                onClick={(e) => e.currentTarget.select()}
                onFocus={(e) => e.currentTarget.select()}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-xs text-ink focus:outline-none"
              />

              <button
                type="button"
                onClick={handleCopyClick}
                aria-label={banner.copied ? "Link copied" : "Copy share link"}
                title={banner.copied ? "Copied" : "Copy link"}
                className="inline-flex h-full shrink-0 items-center justify-center border-l border-rule-strong px-3 text-ink-secondary transition-colors hover:bg-paper-muted/60 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ink"
              >
                {banner.copied ? (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-ink"
                  >
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <rect x="5.5" y="5.5" width="8" height="8" rx="1" />
                    <path d="M3.5 10.5H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h6.5a1 1 0 0 1 1 1v.5" />
                  </svg>
                )}
              </button>
            </div>

            <a
              href={shareUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open shared call sheet in a new tab"
              className="inline-flex w-full shrink-0 items-center justify-center gap-1.5 border border-ink bg-ink px-3.5 py-2 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink sm:w-auto"
            >
              <span>Open Link</span>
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
                <path d="M6.5 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3" />
                <path d="M9.5 2.5h4v4" />
                <path d="M13.5 2.5 7 9" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink print:min-h-0 print:bg-white">
      <Header
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasContent}
              aria-label="Reset call sheet draft"
              className="inline-flex items-center border border-rule-strong bg-transparent px-3 py-1.5 text-xs font-medium tracking-wide text-ink-secondary transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print call sheet or save as PDF"
              className="inline-flex items-center border border-rule-strong bg-paper-elevated px-3 py-1.5 text-xs font-medium tracking-wide text-ink transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              <span className="sm:hidden">Print</span>
              <span className="hidden sm:inline">Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center border border-ink bg-ink px-4 py-1.5 text-xs font-medium tracking-wide text-paper transition-colors hover:bg-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              Share
            </button>
          </div>
        }
        banner={renderHeaderBanner()}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column: Call sheet builder */}
          <div className="no-print lg:col-span-7">
            <div className="mb-10 max-w-xl space-y-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase">
                Daily Production Schedule
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Create a call sheet.
              </h1>
              <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                Organize your daily production schedule in one place—set shoot
                details, break down scheduled scenes, and coordinate cast call
                times before distributing to unit.
              </p>
            </div>

            <FormSection
              index="01"
              title="Shoot Information"
              description="Core unit logistics for this shooting day."
            >
              <form
                aria-label="Shoot information"
                onSubmit={(e) => e.preventDefault()}
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label
                      htmlFor="shoot-date"
                      className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
                    >
                      Shoot Date
                    </label>
                    <input
                      id="shoot-date"
                      name="shootDate"
                      type="date"
                      value={shootDate}
                      onChange={(e) =>
                        updateShootInfo({ shootDate: e.target.value })
                      }
                      className="w-full border border-rule-strong bg-paper-elevated px-3.5 py-2.5 font-mono text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="general-call-time"
                      className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
                    >
                      General Call Time
                    </label>
                    <input
                      id="general-call-time"
                      name="generalCallTime"
                      type="time"
                      value={generalCallTime}
                      onChange={(e) =>
                        updateShootInfo({ generalCallTime: e.target.value })
                      }
                      className="w-full border border-rule-strong bg-paper-elevated px-3.5 py-2.5 font-mono text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2 sm:col-span-2">
                    <label
                      htmlFor="shoot-location"
                      className="block font-mono text-[11px] font-medium tracking-[0.12em] text-ink-secondary uppercase"
                    >
                      Location
                    </label>
                    <input
                      id="shoot-location"
                      name="location"
                      type="text"
                      value={location}
                      onChange={(e) =>
                        updateShootInfo({ location: e.target.value })
                      }
                      placeholder="e.g. Stage 4, Culver Studios — 9336 Washington Blvd"
                      className="w-full border border-rule-strong bg-paper-elevated px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-ink-muted focus:border-ink focus:outline-none"
                    />
                  </div>
                </div>
              </form>
            </FormSection>

            <FormSection
              index="02"
              title="Scenes"
              description="Order of shooting, interior/exterior status, and page counts."
            >
              <SceneManager
                scenes={scenes}
                onAddScene={addScene}
                onEditScene={editScene}
                onDeleteScene={deleteScene}
              />
            </FormSection>

            <FormSection
              index="03"
              title="Cast"
              description="Principal talent, character assignments, and individual call times."
            >
              <CastManager
                cast={cast}
                onAddCastMember={addCastMember}
                onEditCastMember={editCastMember}
                onDeleteCastMember={deleteCastMember}
              />
            </FormSection>
          </div>

          {/* Right column: Live call sheet document preview */}
          <div className="lg:col-span-5">
            <CallSheetPreview callSheet={callSheet} />
          </div>
        </div>
      </main>
    </div>
  );
}
