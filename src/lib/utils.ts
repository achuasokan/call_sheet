import type { CallSheet, CastMember, Scene } from "@/types/call-sheet";

/**
 * Generates a unique identifier string, with an optional prefix.
 */
export function generateId(prefix?: string): string {
  const rawId =
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  return prefix ? `${prefix}_${rawId}` : rawId;
}

interface TimeParts {
  hours: number;
  minutes: number;
}

/**
 * Parses an "HH:mm" time string into validated hour and minute parts.
 */
function parseTimeParts(time: string): TimeParts | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) {
    return null;
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);

  if (
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }

  return { hours, minutes };
}

/**
 * Parses an "HH:mm" time string into minutes since midnight.
 * Returns Infinity for empty or invalid values so unscheduled items sort last.
 */
function parseTimeToMinutes(time: string): number {
  const parts = parseTimeParts(time);
  if (!parts) {
    return Number.POSITIVE_INFINITY;
  }

  return parts.hours * 60 + parts.minutes;
}

/**
 * Returns a new array sorted chronologically by an "HH:mm" time selector
 * without mutating the source array.
 */
function sortByTime<T>(
  items: readonly T[],
  getTime: (item: T) => string,
): T[] {
  return [...items].sort((a, b) => {
    const aMinutes = parseTimeToMinutes(getTime(a));
    const bMinutes = parseTimeToMinutes(getTime(b));

    if (aMinutes === bMinutes) {
      return 0;
    }

    if (!Number.isFinite(aMinutes)) {
      return 1;
    }

    if (!Number.isFinite(bMinutes)) {
      return -1;
    }

    return aMinutes - bMinutes;
  });
}

/**
 * Returns a chronologically sorted copy of scenes based on their "HH:mm" time.
 */
export function sortScenesByTime(scenes: readonly Scene[]): Scene[] {
  return sortByTime(scenes, (scene) => scene.time);
}

/**
 * Returns a chronologically sorted copy of cast members based on their "HH:mm" callTime.
 */
export function sortCastByCallTime(cast: readonly CastMember[]): CastMember[] {
  return sortByTime(cast, (member) => member.callTime);
}

/**
 * Formats an ISO "YYYY-MM-DD" date string into a readable label without timezone shifts.
 */
export function formatDisplayDate(dateString: string): string {
  const trimmed = dateString.trim();
  if (!trimmed) {
    return "Not set";
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    return trimmed;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));

  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return trimmed;
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(utcDate);
}

/**
 * Formats an "HH:mm" 24-hour time string into a readable 12-hour label.
 */
export function formatDisplayTime(timeString: string): string {
  const trimmed = timeString.trim();
  if (!trimmed) {
    return "Not set";
  }

  const parts = parseTimeParts(trimmed);
  if (!parts) {
    return trimmed;
  }

  const period = parts.hours >= 12 ? "PM" : "AM";
  const displayHour = parts.hours % 12 === 0 ? 12 : parts.hours % 12;

  return `${String(displayHour).padStart(2, "0")}:${String(parts.minutes).padStart(2, "0")} ${period}`;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isValidScene(value: unknown): value is Scene {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.sceneNumber === "string" &&
    typeof value.description === "string" &&
    typeof value.time === "string"
  );
}

export function isValidCastMember(value: unknown): value is CastMember {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.character === "string" &&
    typeof value.callTime === "string"
  );
}

export function isValidCallSheet(value: unknown): value is CallSheet {
  if (!isPlainObject(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.shootDate === "string" &&
    typeof value.location === "string" &&
    typeof value.generalCallTime === "string" &&
    Array.isArray(value.scenes) &&
    value.scenes.every(isValidScene) &&
    Array.isArray(value.cast) &&
    value.cast.every(isValidCastMember)
  );
}

/**
 * Returns a clean CallSheet object with scenes and cast sorted chronologically.
 */
export function normalizeCallSheet(sheet: CallSheet): CallSheet {
  return {
    id: sheet.id,
    shootDate: sheet.shootDate,
    location: sheet.location,
    generalCallTime: sheet.generalCallTime,
    scenes: sortScenesByTime(sheet.scenes),
    cast: sortCastByCallTime(sheet.cast),
  };
}

/**
 * Returns true when the call sheet contains any meaningful user-entered data.
 */
export function hasCallSheetContent(sheet: CallSheet): boolean {
  return (
    sheet.shootDate.trim().length > 0 ||
    sheet.location.trim().length > 0 ||
    sheet.generalCallTime.trim().length > 0 ||
    sheet.scenes.length > 0 ||
    sheet.cast.length > 0
  );
}
