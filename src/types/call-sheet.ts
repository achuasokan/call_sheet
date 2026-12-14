export interface Scene {
  id: string;
  sceneNumber: string;
  description: string;
  time: string;
}

export interface CastMember {
  id: string;
  name: string;
  character: string;
  callTime: string;
}

export interface CallSheet {
  id: string;
  shootDate: string;
  location: string;
  generalCallTime: string;
  scenes: Scene[];
  cast: CastMember[];
}

export type ShootInfoUpdate = Partial<
  Pick<CallSheet, "shootDate" | "location" | "generalCallTime">
>;

export type SceneInput = Omit<Scene, "id">;
export type SceneUpdate = Partial<SceneInput>;

export type CastMemberInput = Omit<CastMember, "id">;
export type CastMemberUpdate = Partial<CastMemberInput>;
