"use client";

import { useCallback, useState } from "react";
import {
  generateId,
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

function createInitialCallSheet(): CallSheet {
  return {
    id: "",
    shootDate: "",
    location: "",
    generalCallTime: "",
    scenes: [],
    cast: [],
  };
}

/**
 * Manages client-side state and CRUD operations for a single call sheet.
 */
export function useCallSheet() {
  const [callSheet, setCallSheet] = useState<CallSheet>(() =>
    createInitialCallSheet(),
  );

  const updateShootInfo = useCallback((updates: ShootInfoUpdate) => {
    setCallSheet((prev) => ({
      ...prev,
      ...updates,
    }));
  }, []);

  const addScene = useCallback((input: SceneInput): Scene => {
    const newScene: Scene = {
      ...input,
      id: generateId("scene"),
    };

    setCallSheet((prev) => ({
      ...prev,
      scenes: sortScenesByTime([...prev.scenes, newScene]),
    }));

    return newScene;
  }, []);

  const editScene = useCallback((id: string, updates: SceneUpdate) => {
    setCallSheet((prev) => ({
      ...prev,
      scenes: sortScenesByTime(
        prev.scenes.map((scene) =>
          scene.id === id ? { ...scene, ...updates } : scene,
        ),
      ),
    }));
  }, []);

  const deleteScene = useCallback((id: string) => {
    setCallSheet((prev) => ({
      ...prev,
      scenes: prev.scenes.filter((scene) => scene.id !== id),
    }));
  }, []);

  const addCastMember = useCallback((input: CastMemberInput): CastMember => {
    const newMember: CastMember = {
      ...input,
      id: generateId("cast"),
    };

    setCallSheet((prev) => ({
      ...prev,
      cast: sortCastByCallTime([...prev.cast, newMember]),
    }));

    return newMember;
  }, []);

  const editCastMember = useCallback(
    (id: string, updates: CastMemberUpdate) => {
      setCallSheet((prev) => ({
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
    setCallSheet((prev) => ({
      ...prev,
      cast: prev.cast.filter((member) => member.id !== id),
    }));
  }, []);

  const resetCallSheet = useCallback(() => {
    setCallSheet(createInitialCallSheet());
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
