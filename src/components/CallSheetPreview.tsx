import type { ReactNode } from "react";
import { formatDisplayDate, formatDisplayTime } from "@/lib/utils";
import type { CallSheet } from "@/types/call-sheet";

interface CallSheetPreviewProps {
  callSheet: CallSheet;
  mode?: "preview" | "shared";
  actions?: ReactNode;
}

export function CallSheetPreview({
  callSheet,
  mode = "preview",
  actions,
}: CallSheetPreviewProps) {
  const { shootDate, generalCallTime, location, scenes, cast } = callSheet;

  const isShared = mode === "shared";
  const trimmedDate = shootDate.trim();
  const trimmedCallTime = generalCallTime.trim();
  const trimmedLocation = location.trim();

  const formattedDate = formatDisplayDate(trimmedDate);
  const formattedCallTime = formatDisplayTime(trimmedCallTime);
  const displayLocation = trimmedLocation || "Not set";

  return (
    <aside
      aria-label={isShared ? "Shared call sheet" : "Call sheet preview"}
      className={
        isShared ? "print-sheet" : "print-sheet lg:sticky lg:top-8"
      }
    >
      <div className="no-print mb-3 flex items-center justify-between">
        <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink-muted uppercase">
          {isShared ? "Shared Call Sheet" : "Live Document Preview"}
        </span>
        <span className="font-mono text-[11px] text-ink-muted">
          A4 / US LETTER
        </span>
      </div>

      <div className="print-sheet-frame border border-rule-strong bg-paper-elevated">
        {/* Document masthead */}
        <div className="print-avoid-break border-b border-ink px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.18em] text-ink-muted uppercase">
                Daily Production Call Sheet
              </p>
              <h3 className="mt-1 text-lg font-bold tracking-tight text-ink">
                UNTITLED PRODUCTION
              </h3>
            </div>
            <div className="shrink-0 border border-ink px-2.5 py-1 text-right">
              <p className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
                Shoot Day
              </p>
              <p className="font-mono text-sm font-medium text-ink">DAY 01</p>
            </div>
          </div>
        </div>

        {/* Shoot metadata strip */}
        <dl className="print-avoid-break grid grid-cols-1 divide-y divide-rule border-b border-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0 print:grid-cols-3 print:divide-x print:divide-y-0">
          <div className="px-5 py-3.5">
            <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
              Shoot Date
            </dt>
            <dd
              className={`mt-1 font-mono text-xs ${
                trimmedDate ? "font-medium text-ink" : "text-ink-muted"
              }`}
            >
              {formattedDate}
            </dd>
          </div>

          <div className="px-5 py-3.5">
            <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
              General Call
            </dt>
            <dd
              className={`mt-1 font-mono text-xs ${
                trimmedCallTime ? "font-medium text-ink" : "text-ink-muted"
              }`}
            >
              {formattedCallTime}
            </dd>
          </div>

          <div className="px-5 py-3.5">
            <dt className="font-mono text-[10px] tracking-[0.14em] text-ink-muted uppercase">
              Location
            </dt>
            <dd
              className={`mt-1 text-xs [overflow-wrap:anywhere] ${
                trimmedLocation ? "font-medium text-ink" : "text-ink-muted"
              }`}
            >
              {displayLocation}
            </dd>
          </div>
        </dl>

        {/* Scenes schedule */}
        <div className="border-b border-rule px-6 py-5">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink uppercase">
              Scene Breakdown
            </h4>
            <span className="font-mono text-[10px] text-ink-muted">
              {scenes.length} {scenes.length === 1 ? "SCENE" : "SCENES"}
            </span>
          </div>

          {scenes.length === 0 ? (
            <div className="border border-dashed border-rule bg-paper/60 px-4 py-4">
              <p className="text-xs text-ink-muted">
                No scenes scheduled yet. Add scenes to populate the shooting
                order.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-rule-strong font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Time
                    </th>
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Scene
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Description
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule text-xs">
                  {scenes.map((scene) => (
                    <tr key={scene.id} className="align-top">
                      <td className="py-2.5 pr-3 font-mono whitespace-nowrap text-ink-secondary">
                        {formatDisplayTime(scene.time)}
                      </td>
                      <td className="py-2.5 pr-3 font-mono font-medium whitespace-nowrap text-ink">
                        SC {scene.sceneNumber}
                      </td>
                      <td className="py-2.5 leading-relaxed [overflow-wrap:anywhere] text-ink">
                        {scene.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Cast call list */}
        <div className="border-b border-rule px-6 py-5">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="font-mono text-[11px] font-medium tracking-[0.14em] text-ink uppercase">
              Cast Call Times
            </h4>
            <span className="font-mono text-[10px] text-ink-muted">
              {cast.length} CAST
            </span>
          </div>

          {cast.length === 0 ? (
            <div className="border border-dashed border-rule bg-paper/60 px-4 py-4">
              <p className="text-xs text-ink-muted">
                No cast members added yet. Add cast to assign individual call
                times.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-rule-strong font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Call
                    </th>
                    <th scope="col" className="py-2 pr-3 font-medium">
                      Cast
                    </th>
                    <th scope="col" className="py-2 font-medium">
                      Character
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule text-xs">
                  {cast.map((member) => (
                    <tr key={member.id} className="align-top">
                      <td className="py-2.5 pr-3 font-mono font-medium whitespace-nowrap text-ink">
                        {formatDisplayTime(member.callTime)}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-ink">
                        {member.name}
                      </td>
                      <td className="py-2.5 [overflow-wrap:anywhere] text-ink-secondary">
                        {member.character}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Document footer */}
        <div className="flex items-center justify-between bg-paper-muted/60 px-6 py-3 print:bg-transparent">
          <span className="font-mono text-[10px] tracking-[0.12em] text-ink-muted uppercase">
            {isShared
              ? "Production Office · Read-Only"
              : "Production Office · Preview"}
          </span>
          <span className="no-print font-mono text-[10px] text-ink-muted">
            PAGE 1 OF 1
          </span>
        </div>
      </div>

      {actions ? <div className="no-print mt-4 space-y-3">{actions}</div> : null}
    </aside>
  );
}
