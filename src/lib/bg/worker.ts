/// <reference lib="webworker" />
/**
 * Runs the segmentation model off the main thread. transformers.js is loaded
 * from jsDelivr at runtime rather than bundled: it drags in onnxruntime-web's
 * own wasm loader, which does not survive the webpack build, and it is only
 * ever needed by visitors who open this one tool.
 */
import { BG_MODELS, TRANSFORMERS_CDN, type BgModelId } from "./models";

type Req = { id: number; model: BgModelId; width: number; height: number; data: ArrayBuffer };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Any = any;

let lib: Any = null;
const pipes = new Map<BgModelId, Promise<Any>>();

async function getPipe(model: BgModelId) {
  if (!lib) lib = await import(/* webpackIgnore: true */ TRANSFORMERS_CDN);
  let pipe: Promise<Any> | undefined = pipes.get(model);
  if (!pipe) {
    const spec = BG_MODELS[model];
    pipe = lib.pipeline("background-removal", spec.repo, {
      dtype: spec.dtype,
      device: spec.device,
      progress_callback: (p: Any) => {
        if (p.status === "progress" && p.total) {
          self.postMessage({ type: "download", loaded: p.loaded, total: p.total, file: p.file });
        }
      },
    });
    const loading: Promise<Any> = pipe!;
    pipes.set(model, loading);
    // A failed load must not be cached, or a retry would get the same error.
    loading.catch(() => pipes.delete(model));
  }
  return pipe;
}

self.onmessage = async (event: MessageEvent<Req>) => {
  const { id, model, width, height, data } = event.data;
  try {
    const seg = await getPipe(model);
    self.postMessage({ type: "stage", id, stage: "inference" });
    const input = new lib.RawImage(new Uint8ClampedArray(data), width, height, 4);
    const out = await seg(input);
    const img = Array.isArray(out) ? out[0] : out;
    const rgba = img.channels === 4 ? img : img.rgba();
    // The model works at its own resolution and resizes the mask back; make
    // sure the alpha lines up with the original pixels.
    const result = rgba.width === width && rgba.height === height ? rgba : await rgba.resize(width, height);
    const buf = new Uint8ClampedArray(result.data).buffer;
    self.postMessage({ type: "done", id, width, height, data: buf }, [buf]);
  } catch (error) {
    self.postMessage({ type: "error", id, message: error instanceof Error ? error.message : String(error) });
  }
};
