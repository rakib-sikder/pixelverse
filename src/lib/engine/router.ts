/**
 * Decides whether a single conversion can run.
 *
 * Every encoder and decoder runs in the browser — since TIFF moved to a
 * client-side writer there is no server leg at all, so the site deploys as
 * static files and no image ever leaves the visitor's machine. What remains is
 * refusing pairings the format table cannot do, with advice instead of a
 * generic error.
 *
 * The rule set lives here, alone, so it can be unit-tested without a browser.
 */

import { FORMATS, type FormatId } from "../formats";

export type Route =
  | { engine: "client" }
  | { engine: "blocked"; reason: string; suggestion: string | null };

export interface RouteInput {
  from: FormatId;
  to: FormatId;
  /** Size of the source file in bytes. */
  bytes: number;
}

export function routeConversion({ from, to }: RouteInput): Route {
  const source = FORMATS[from];
  const target = FORMATS[to];

  if (source.decoder === null) {
    return {
      engine: "blocked",
      reason: `${source.label} files cannot be read.`,
      suggestion: null,
    };
  }

  if (target.encoder === null) {
    return {
      engine: "blocked",
      reason: `${target.label} cannot be written.`,
      suggestion: `Try PNG or WebP instead.`,
    };
  }

  return { engine: "client" };
}

/** True when nothing about this pairing forces an upload — now always, when convertible. */
export function staysLocal(input: RouteInput): boolean {
  return routeConversion(input).engine === "client";
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${value >= 10 || Number.isInteger(value) ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}
