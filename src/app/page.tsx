"use client";

import { CallSheetPreview } from "@/components/CallSheetPreview";
import { CastManager } from "@/components/CastManager";
import { FormSection } from "@/components/FormSection";
import { Header } from "@/components/Header";
import { SceneManager } from "@/components/SceneManager";
import { useCallSheet } from "@/hooks/useCallSheet";

export default function HomePage() {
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
  } = useCallSheet();

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left column: Call sheet builder */}
          <div className="lg:col-span-7">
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
