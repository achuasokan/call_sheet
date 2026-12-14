"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
  generateId,
  isValidCallSheet,
  normalizeCallSheet,
  sortCastByCallTime,
  sortScenesByTime,
} from "@/lib/utils";
import type {
  CallSheet,
  CastMember,
  CastMemberInput,
  CastMemberUpdate,
  Scene,
  SceneInput,
  SceneUpdate,
  ShootInfoUpdate,
} from "@/types/call-sheet";

export const DRAFT_STORAGE_KEY = "callsheet-draft";
const SAVE_DEBOUNCE_MS = 250;

const EMPTY_CALL_SHEET: CallSheet = {
  id: "",
  shootDate: "",
  location: "",
  generalCallTime: "",
  scenes: [],
  cast: [],
};

let currentSnapshot: CallSheet | null = null;
let pendingSnapshot: CallSheet | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function isCallSheetEmpty(sheet: CallSheet): boolean {
  return (
    !sheet.id &&
    !sheet.shootDate &&
    !sheet.location &&
    !sheet.generalCallTime &&
    sheet.scenes.length === 0 &&
    sheet.cast.length === 0
  );
}

function loadDraftFromStorage(): CallSheet | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidCallSheet(parsed)) {
      return null;
    }

    return normalizeCallSheet(parsed);
  } catch {
    return null;
  }
}

function saveDraftToStorage(sheet: CallSheet): void {
  if (typeof window === "undefined" || !isValidCallSheet(sheet)) {
    return;
  }

  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(sheet));
  } catch {
    // Ignore storage quota or browser privacy restriction errors.
  }
}

function clearDraftFromStorage(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore browser storage restriction errors.
  }
}

function clearPendingSave(): void {
  if (saveTimer !== null) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
  pendingSnapshot = null;
}

function flushPendingSave(): void {
  if (saveTimer !== null) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }

  if (pendingSnapshot === null) {
    return;
  }

  const sheetToSave = pendingSnapshot;
  pendingSnapshot = null;

  if (isCallSheetEmpty(sheetToSave)) {
    clearDraftFromStorage();
  } else {
    saveDraftToStorage(sheetToSave);
  }
}

function scheduleSave(sheet: CallSheet): void {
  pendingSnapshot = sheet;
  if (saveTimer !== null) {
    clearTimeout(saveTimer);
  }

  saveTimer = setTimeout(() => {
    flushPendingSave();
  }, SAVE_DEBOUNCE_MS);
}

function handleVisibilityChange(): void {
  if (
    typeof document !== "undefined" &&
    document.visibilityState === "hidden"
  ) {
    flushPendingSave();
  }
}

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

function handleStorageEvent(event: StorageEvent): void {
  if (event.key !== null && event.key !== DRAFT_STORAGE_KEY) {
    return;
  }

  clearPendingSave();
  currentSnapshot = loadDraftFromStorage() ?? EMPTY_CALL_SHEET;
  notifyListeners();
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") {
    window.addEventListener("storage", handleStorageEvent);
    window.addEventListener("pagehide", flushPendingSave);
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }

  listeners.add(listener);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      flushPendingSave();
      window.removeEventListener("storage", handleStorageEvent);
      window.removeEventListener("pagehide", flushPendingSave);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    }
  };
}

function getSnapshot(): CallSheet {
  if (currentSnapshot === null) {
    currentSnapshot = loadDraftFromStorage() ?? EMPTY_CALL_SHEET;
  }

  return currentSnapshot;
}

function getServerSnapshot(): CallSheet {
  return EMPTY_CALL_SHEET;
}

function updateCallSheetState(
  updater: (prev: CallSheet) => CallSheet,
): void {
  const prev = getSnapshot();
  const next = updater(prev);

  currentSnapshot = next;
  scheduleSave(next);
  notifyListeners();
}

/**
 * Manages client-side state, CRUD operations, and localStorage draft
 * persistence for a single call sheet.
 */
export function useCallSheet() {
  const callSheet = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const updateShootInfo = useCallback((updates: ShootInfoUpdate) => {
    updateCallSheetState((prev) => ({
      ...prev,
      ...updates,
    }));
  }, []);

  const addScene = useCallback((input: SceneInput): Scene => {
    const newScene: Scene = {
      ...input,
      id: generateId("scene"),
    };

    updateCallSheetState((prev) => ({
      ...prev,
      scenes: sortScenesByTime([...prev.scenes, newScene]),
    }));

    return newScene;
  }, []);

  const editScene = useCallback((id: string, updates: SceneUpdate) => {
    updateCallSheetState((prev) => ({
      ...prev,
      scenes: sortScenesByTime(
        prev.scenes.map((scene) =>
          scene.id === id ? { ...scene, ...updates } : scene,
        ),
      ),
    }));
  }, []);

  const deleteScene = useCallback((id: string) => {
    updateCallSheetState((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((scene) => scene.id !== id),
    }));
  }, []);

  const addCastMember = useCallback((input: CastMemberInput): CastMember => {
    const newMember: CastMember = {
      ...input,
      id: generateId("cast"),
    };

    updateCallSheetState((prev) => ({
      ...prev,
      cast: sortCastByCallTime([...prev.cast, newMember]),
    }));

    return newMember;
  }, []);

  const editCastMember = useCallback(
    (id: string, updates: CastMemberUpdate) => {
      updateCallSheetState((prev) => ({
        ...prev,
        cast: sortCastByCallTime(
          prev.cast.map((member) =>
            member.id === id ? { ...member, ...updates } : member,
          ),
        ),
      }));
    },
    [],
  );

  const deleteCastMember = useCallback((id: string) => {
    updateCallSheetState((prev) => ({
      ...prev,
      cast: prev.cast.filter((member) => member.id !== id),
    }));
  }, []);

  const resetCallSheet = useCallback(() => {
    clearPendingSave();
    clearDraftFromStorage();
    currentSnapshot = EMPTY_CALL_SHEET;
    notifyListeners();
  }, []);

  return {
    callSheet,
    shootDate: callSheet.shootDate,
    location: callSheet.location,
    generalCallTime: callSheet.generalCallTime,
    scenes: callSheet.scenes,
    cast: callSheet.cast,
    updateShootInfo,
    addScene,
    editScene,
    deleteScene,
    addCastMember,
    editCastMember,
    deleteCastMember,
    resetCallSheet,
  };
}
