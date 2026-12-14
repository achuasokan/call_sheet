import { isValidCallSheet, normalizeCallSheet } from "@/lib/utils";
import type { CallSheet } from "@/types/call-sheet";

export const MAX_SHARE_HASH_LENGTH = 64_000;

export type DecodeShareResult =
  | { status: "empty" }
  | { status: "invalid"; reason: string }
  | { status: "ok"; callSheet: CallSheet };

function bytesToBase64Url(bytes: Uint8Array): string {
  const chunkSize = 0x2000;
  let binary = "";

  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }

  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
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

/**
 * Serializes and UTF-8/base64url-encodes a CallSheet for use in a URL hash.
 */
export function encodeCallSheet(callSheet: CallSheet): string {
  const normalized = normalizeCallSheet(callSheet);
  const json = JSON.stringify(normalized);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/**
 * Generates a full /sheet URL containing the encoded call sheet in the hash.
 */
export function buildShareUrl(callSheet: CallSheet, origin?: string): string {
  const encoded = encodeCallSheet(callSheet);
  const resolvedOrigin =
    origin ?? (typeof window !== "undefined" ? window.location.origin : "");

  return `${resolvedOrigin}/sheet#${encoded}`;
}

/**
 * Decodes and validates a URL hash fragment back into a normalized CallSheet.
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

  try {
    const bytes = base64UrlToBytes(payload);
    const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const parsed: unknown = JSON.parse(json);

    if (!isValidCallSheet(parsed)) {
      return {
        status: "invalid",
        reason: "This call sheet link contains invalid or incomplete data.",
      };
    }

    return {
      status: "ok",
      callSheet: normalizeCallSheet(parsed),
    };
  } catch {
    return {
      status: "invalid",
      reason: "This call sheet link is invalid or corrupted.",
    };
  }
}
