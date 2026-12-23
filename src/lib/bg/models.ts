/**
 * Background-removal models. Both are permissively licensed so the site can
 * use them commercially; both are fetched from the Hugging Face CDN on first
 * use and cached by the browser. The image itself never leaves the device.
 */
export type BgModelId = "standard" | "hd";

export const BG_MODELS: Record<
  BgModelId,
  { repo: string; dtype: string; device: "wasm" | "webgpu"; label: string; size: string; licence: string }
> = {
  standard: {
    repo: "onnx-community/ormbg-ONNX",
    dtype: "uint8",
    device: "wasm",
    label: "Standard",
    size: "44 MB",
    licence: "Apache-2.0",
  },
  // BiRefNet needs more memory than the 4 GB WebAssembly heap allows at full
  // resolution, so it is only offered where WebGPU is available.
  hd: {
    repo: "onnx-community/BiRefNet_lite-ONNX",
    dtype: "fp16",
    device: "webgpu",
    label: "HD (WebGPU)",
    size: "115 MB",
    licence: "MIT",
  },
};

export const TRANSFORMERS_CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
