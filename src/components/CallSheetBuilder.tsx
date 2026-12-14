"use client";

import { useEffect, useRef, useState } from "react";
import { CallSheetPreview } from "@/components/CallSheetPreview";
import { CastManager } from "@/components/CastManager";
import { FormSection } from "@/components/FormSection";
import { Header } from "@/components/Header";
import { SceneManager } from "@/components/SceneManager";
import { useCallSheet } from "@/hooks/useCallSheet";
import { hasCallSheetContent } from "@/lib/utils";

interface ShareFeedback {
  type: "success" | "error";
  badge: string;
  message: string;
  fallbackUrl?: string;
}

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

  const [shareFeedback, setShareFeedback] = useState<ShareFeedback | null>(
    null,
  );
  const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) {
        clearTimeout(clearTimerRef.current);
      }
    };
  }, []);

  function scheduleClearFeedback() {
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
    }

    clearTimerRef.current = setTimeout(() => {
      setShareFeedback(null);
      clearTimerRef.current = null;
    }, 6000);
  }

  async function handleShare() {
    if (clearTimerRef.current) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = null;
    }

    if (!hasContent) {
      setShareFeedback({
        type: "error",
        badge: "Share",
        message:
          "Enter shoot details, a scene, or cast information before sharing.",
      });
      return;
    }

    const { buildShareUrl, MAX_SHARE_HASH_LENGTH } = await import(
      "@/lib/share"
    );
    const shareUrl = buildShareUrl(callSheet);
    const hashPayload = shareUrl.split("#")[1] ?? "";

    if (hashPayload.length > MAX_SHARE_HASH_LENGTH) {
      setShareFeedback({
        type: "error",
        badge: "Share",
        message:
          "This call sheet is too large to share in a single URL. Reduce text length or items and try again.",
      });
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof navigator.clipboard.writeText !== "function"
    ) {
      setShareFeedback({
        type: "error",
        badge: "Share",
        message:
          "Clipboard access is unavailable. Copy the shareable link below:",
        fallbackUrl: shareUrl,
      });
      return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareFeedback({
        type: "success",
        badge: "Link Copied",
        message:
          "Share link copied. Anyone with this link can view this call sheet.",
      });
      scheduleClearFeedback();
    } catch {
      setShareFeedback({
        type: "error",
        badge: "Share",
        message:
          "Unable to copy to clipboard automatically. Copy the shareable link below:",
        fallbackUrl: shareUrl,
      });
    }
  }

  function handleReset() {
    resetCallSheet();
    setShareFeedback({
      type: "success",
      badge: "Cleared",
      message: "Call sheet draft cleared.",
    });
    scheduleClearFeedback();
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
        banner={
          shareFeedback ? (
            <div
              role={shareFeedback.type === "error" ? "alert" : "status"}
              className="border-t border-rule bg-paper-elevated"
            >
              <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
                <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                  <span className="inline-block w-fit border border-rule-strong px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.12em] text-ink uppercase">
                    {shareFeedback.badge}
                  </span>
                  <p className="text-xs text-ink">{shareFeedback.message}</p>
                  {shareFeedback.fallbackUrl ? (
                    <input
                      type="text"
                      readOnly
                      value={shareFeedback.fallbackUrl}
                      aria-label="Shareable call sheet URL"
                      onFocus={(e) => e.currentTarget.select()}
                      className="w-full min-w-0 border border-rule-strong bg-paper px-2.5 py-1 font-mono text-xs text-ink focus:border-ink focus:outline-none sm:w-auto sm:flex-1"
                    />
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => setShareFeedback(null)}
                  className="w-fit shrink-0 font-mono text-[11px] font-medium tracking-[0.1em] text-ink-muted uppercase underline-offset-4 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ) : null
        }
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
