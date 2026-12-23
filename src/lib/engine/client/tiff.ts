/**
 * A baseline TIFF writer, so TIFF output runs in the browser like every other
 * format instead of needing a server.
 *
 * Deflate (compression 8) with the horizontal predictor is what makes this
 * worth having: an uncompressed RGBA TIFF of a 12 MP photo is ~48 MB, and the
 * predictor alone typically shaves another third off what deflate manages on
 * photographic content. Everything that reads TIFF — libtiff, Photoshop,
 * Preview, Windows Photos, GIMP — reads this combination.
 *
 * Fully opaque images are written as 3-sample RGB; anything with transparency
 * keeps a 4th unassociated-alpha sample.
 */

import { deflate } from "pako";
import type { Pixels } from "./pixels";

const SHORT = 3;
const LONG = 4;
const RATIONAL = 5;

/** Strips of roughly this many uncompressed bytes keep readers' memory flat. */
const STRIP_TARGET_BYTES = 256 * 1024;

interface Entry {
  tag: number;
  type: number;
  values: number[];
}

function hasAlpha(data: Uint8ClampedArray | Uint8Array): boolean {
  for (let i = 3; i < data.length; i += 4) if (data[i] !== 255) return true;
  return false;
}

export function encodeTiff(image: Pixels): ArrayBuffer {
  const { width, height, data } = image;
  if (width <= 0 || height <= 0) throw new Error("Cannot write an empty TIFF.");

  const alpha = hasAlpha(data);
  const spp = alpha ? 4 : 3;
  const rowBytes = width * spp;
  const rowsPerStrip = Math.max(1, Math.min(height, Math.floor(STRIP_TARGET_BYTES / rowBytes)));
  const stripCount = Math.ceil(height / rowsPerStrip);

  // Pack, predict and compress each strip.
  const strips: Uint8Array[] = [];
  for (let s = 0; s < stripCount; s++) {
    const y0 = s * rowsPerStrip;
    const rows = Math.min(rowsPerStrip, height - y0);
    const raw = new Uint8Array(rows * rowBytes);
    for (let r = 0; r < rows; r++) {
      const src = (y0 + r) * width * 4;
      const dst = r * rowBytes;
      // Horizontal differencing (predictor 2), walking right to left so each
      // sample subtracts its untouched left neighbour.
      for (let x = width - 1; x >= 0; x--) {
        for (let c = 0; c < spp; c++) {
          const v = data[src + x * 4 + c];
          const left = x > 0 ? data[src + (x - 1) * 4 + c] : 0;
          raw[dst + x * spp + c] = (v - left) & 0xff;
        }
      }
    }
    strips.push(deflate(raw));
  }

  const entries: Entry[] = [
    { tag: 256, type: LONG, values: [width] },
    { tag: 257, type: LONG, values: [height] },
    { tag: 258, type: SHORT, values: Array(spp).fill(8) },
    { tag: 259, type: SHORT, values: [8] }, // Adobe deflate
    { tag: 262, type: SHORT, values: [2] }, // RGB
    { tag: 273, type: LONG, values: Array(stripCount).fill(0) }, // patched below
    { tag: 277, type: SHORT, values: [spp] },
    { tag: 278, type: LONG, values: [rowsPerStrip] },
    { tag: 279, type: LONG, values: strips.map((s) => s.byteLength) },
    { tag: 282, type: RATIONAL, values: [72, 1] },
    { tag: 283, type: RATIONAL, values: [72, 1] },
    { tag: 284, type: SHORT, values: [1] }, // chunky
    { tag: 296, type: SHORT, values: [2] }, // inches
    { tag: 317, type: SHORT, values: [2] }, // horizontal predictor
  ];
  if (alpha) entries.push({ tag: 338, type: SHORT, values: [2] }); // unassociated alpha

  const unit = (type: number) => (type === SHORT ? 2 : type === LONG ? 4 : 8);
  const count = (e: Entry) => (e.type === RATIONAL ? e.values.length / 2 : e.values.length);
  const outOfLine = (e: Entry) => count(e) * unit(e.type) > 4;

  const HEADER = 8;
  const ifdSize = 2 + entries.length * 12 + 4;
  let cursor = HEADER + ifdSize;
  const extraOffset = new Map<Entry, number>();
  for (const e of entries) {
    if (!outOfLine(e)) continue;
    cursor += cursor & 1; // word-align
    extraOffset.set(e, cursor);
    cursor += count(e) * unit(e.type);
  }
  cursor += cursor & 1;

  const stripOffsets: number[] = [];
  for (const strip of strips) {
    stripOffsets.push(cursor);
    cursor += strip.byteLength;
  }
  entries.find((e) => e.tag === 273)!.values = stripOffsets;

  const buffer = new ArrayBuffer(cursor);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  view.setUint8(0, 0x49); // 'I'
  view.setUint8(1, 0x49); // 'I'
  view.setUint16(2, 42, true);
  view.setUint32(4, HEADER, true);

  const write = (at: number, type: number, values: number[]) => {
    for (let i = 0; i < values.length; i++) {
      if (type === SHORT) view.setUint16(at + i * 2, values[i], true);
      else view.setUint32(at + i * 4, values[i], true);
    }
  };

  let at = HEADER;
  view.setUint16(at, entries.length, true);
  at += 2;
  for (const e of entries) {
    view.setUint16(at, e.tag, true);
    view.setUint16(at + 2, e.type, true);
    view.setUint32(at + 4, count(e), true);
    const offset = extraOffset.get(e);
    if (offset !== undefined) {
      view.setUint32(at + 8, offset, true);
      write(offset, e.type === RATIONAL ? LONG : e.type, e.values);
    } else {
      write(at + 8, e.type, e.values);
    }
    at += 12;
  }
  view.setUint32(at, 0, true); // no next IFD

  strips.forEach((strip, i) => bytes.set(strip, stripOffsets[i]));
  return buffer;
}
