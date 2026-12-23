import { describe, expect, it } from "vitest";
import pako from "pako";
import UTIF from "utif2";
import { encodeTiff } from "./tiff";

// UTIF finds pako through a global, exactly as the worker installs it.
(globalThis as unknown as { pako: typeof pako }).pako = pako;

function pixels(width: number, height: number, alpha: (x: number, y: number) => number) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      data[i] = (x * 7) & 255;
      data[i + 1] = (y * 13) & 255;
      data[i + 2] = (x * y) & 255;
      data[i + 3] = alpha(x, y);
    }
  }
  return { width, height, data };
}

function roundTrip(image: ReturnType<typeof pixels>) {
  const bytes = encodeTiff(image);
  const [page] = UTIF.decode(bytes);
  UTIF.decodeImage(bytes, page);
  return { page, rgba: UTIF.toRGBA8(page), bytes };
}

describe("encodeTiff", () => {
  it("writes a little-endian TIFF header", () => {
    const view = new Uint8Array(encodeTiff(pixels(2, 2, () => 255)));
    expect([...view.slice(0, 4)]).toEqual([0x49, 0x49, 42, 0]);
  });

  it("round-trips an opaque image as RGB, pixel for pixel", () => {
    const image = pixels(37, 23, () => 255);
    const { page, rgba } = roundTrip(image);
    expect(page.width).toBe(37);
    expect(page.height).toBe(23);
    expect(page["t277"]).toEqual([3]);
    expect([...rgba]).toEqual([...image.data]);
  });

  it("keeps transparency as a fourth sample", () => {
    const image = pixels(16, 9, (x) => (x * 16) & 255);
    const { page, rgba } = roundTrip(image);
    expect(page["t277"]).toEqual([4]);
    expect([...rgba]).toEqual([...image.data]);
  });

  it("splits tall images into several strips and still decodes", () => {
    const image = pixels(300, 700, () => 255);
    const { page, rgba } = roundTrip(image);
    expect((page["t273"] as number[]).length).toBeGreaterThan(1);
    expect([...rgba]).toEqual([...image.data]);
  });

  it("compresses flat content far below raw size", () => {
    const flat = { width: 500, height: 500, data: new Uint8ClampedArray(500 * 500 * 4).fill(255) };
    expect(encodeTiff(flat).byteLength).toBeLessThan(500 * 500 * 3 * 0.05);
  });
});
