import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";
import { isValidCallSheet, normalizeCallSheet } from "@/lib/utils";
import type { CallSheet } from "@/types/call-sheet";

export const MAX_SHARE_HASH_LENGTH = 32_000;

export type DecodeShareResult =
  | { status: "empty" }
  | { status: "invalid"; reason: string }
  | { status: "ok"; callSheet: CallSheet };

type StringTriple = [string, string, string];
type CompactCallSheet = [
  string,
  string,
  string,
  StringTriple[],
  StringTriple[],
];

function isStringTriple(value: unknown): value is StringTriple {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    typeof value[0] === "string" &&
    typeof value[1] === "string" &&
    typeof value[2] === "string"
  );
}

function isCompactCallSheet(value: unknown): value is CompactCallSheet {
  return (
    Array.isArray(value) &&
    value.length === 5 &&
    typeof value[0] === "string" &&
    typeof value[1] === "string" &&
    typeof value[2] === "string" &&
    Array.isArray(value[3]) &&
    value[3].every(isStringTriple) &&
    Array.isArray(value[4]) &&
    value[4].every(isStringTriple)
  );
}

function inflateCompactCallSheet(compact: CompactCallSheet): CallSheet {
  const [shootDate, location, generalCallTime, rawScenes, rawCast] = compact;

  return normalizeCallSheet({
    id: "",
    shootDate,
    location,
    generalCallTime,
    scenes: rawScenes.map(([sceneNumber, description, time], index) => ({
      id: `scene-${index}`,
      sceneNumber,
      description,
      time,
    })),
    cast: rawCast.map(([name, character, callTime], index) => ({
      id: `cast-${index}`,
      name,
      character,
      callTime,
    })),
  });
}

function base64UrlToBytes(encoded: string): Uint8Array {
  const unpadded = encoded.replace(/=+$/g, "");
  if (!/^[A-Za-z0-9\-_]+$/.test(unpadded) || unpadded.length % 4 === 1) {
    throw new Error("Invalid base64url payload.");
  }

  const base64 = unpadded.replace(/-/g, "+").replace(/_/g, "/");
  const paddingLength = (4 - (base64.length % 4)) % 4;
  const padded = base64 + "=".repeat(paddingLength);

  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }

  return bytes;
}

function tryParseCallSheetJson(json: string): unknown | null {
  try {
    return JSON.parse(json) as unknown;
  } catch {
    return null;
  }
}

function tryDecodeCompressed(payload: string): unknown | null {
  try {
    const decompressed = decompressFromEncodedURIComponent(payload);
    if (!decompressed) {
      return null;
    }

    return tryParseCallSheetJson(decompressed);
  } catch {
    return null;
  }
}

function tryDecodeLegacyBase64Url(payload: string): unknown | null {
  try {
    const bytes = base64UrlToBytes(payload);
    const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return tryParseCallSheetJson(json);
  } catch {
    return null;
  }
}

/**
 * Serializes a CallSheet into a compact positional array and compresses it
 * with lz-string for shorter URL hashes.
 */
export function encodeCallSheet(callSheet: CallSheet): string {
  const normalized = normalizeCallSheet(callSheet);
  const compact: CompactCallSheet = [
    normalized.shootDate,
    normalized.location,
    normalized.generalCallTime,
    normalized.scenes.map((scene) => [
      scene.sceneNumber,
      scene.description,
      scene.time,
    ]),
    normalized.cast.map((member) => [
      member.name,
      member.character,
      member.callTime,
    ]),
  ];

  return compressToEncodedURIComponent(JSON.stringify(compact));
}

/**
 * Generates a full /sheet URL containing the compressed call sheet in the hash.
 */
export function buildShareUrl(callSheet: CallSheet, origin?: string): string {
  const encoded = encodeCallSheet(callSheet);
  const resolvedOrigin =
    origin ?? (typeof window !== "undefined" ? window.location.origin : "");

  return `${resolvedOrigin}/sheet#${encoded}`;
}

/**
 * Decodes and validates a compact compressed (or legacy full-object) URL hash
 * fragment back into a normalized CallSheet.
 */
export function decodeCallSheetHash(rawHash: string): DecodeShareResult {
  const payload = (rawHash.startsWith("#") ? rawHash.slice(1) : rawHash).trim();

  if (!payload) {
    return { status: "empty" };
  }

  if (payload.length > MAX_SHARE_HASH_LENGTH) {
    return {
      status: "invalid",
      reason: "This shared link exceeds the maximum supported size.",
    };
  }

  const parsed =
    tryDecodeCompressed(payload) ?? tryDecodeLegacyBase64Url(payload);

  if (parsed === null) {
    return {
      status: "invalid",
      reason: "This call sheet link is invalid or corrupted.",
    };
  }

  if (isCompactCallSheet(parsed)) {
    return {
      status: "ok",
      callSheet: inflateCompactCallSheet(parsed),
    };
  }

  if (isValidCallSheet(parsed)) {
    return {
      status: "ok",
      callSheet: normalizeCallSheet(parsed),
    };
  }

  return {
    status: "invalid",
    reason: "This call sheet link contains invalid or incomplete data.",
  };
}
