"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, Loader2, Trash2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Dropzone } from "@/components/dropzone";
import { RectangleBreak } from "@/components/ad-break";
import { downloadBlob, downloadZip } from "@/lib/download";
import { convertFile } from "@/lib/engine/convert";
import { DEFAULT_OPS } from "@/lib/engine/types";
import { BG_MODELS, type BgModelId } from "@/lib/bg/models";
import { cn } from "@/lib/utils";

/** Larger inputs are scaled down first: the mask is computed at ~1024 px anyway. */
const MAX_SIDE = 4096;

type Background = "transparent" | "white" | "color" | "blur";

type Item = {
  id: number;
  file: File;
  status: "queued" | "working" | "done" | "error";
  stage?: string;
  error?: string;
  /** Original pixels, for the blur background. */
  original?: ImageBitmap;
  /** Cut-out, as RGBA with the background alpha removed. */
  cutout?: ImageData;
};

let nextId = 1;

const noopSubscribe = () => () => {};

async function toBitmap(file: File): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // HEIC, TIFF, AVIF on older browsers… — the converter's own decoders
    // handle them; ask it for a PNG and decode that.
    const out = await convertFile({
      file,
      target: "png",
      ops: { ...DEFAULT_OPS },
      encode: { quality: 100, lossless: true, optimize: false, targetBytes: null },
    });
    return createImageBitmap(out.blob);
  }
}

function bitmapToImageData(bitmap: ImageBitmap): ImageData {
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bitmap, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h);
}

/** Draws the cut-out over the chosen background. */
function compose(item: Item, bg: Background, color: string): HTMLCanvasElement {
  const cut = item.cutout!;
  const canvas = document.createElement("canvas");
  canvas.width = cut.width;
  canvas.height = cut.height;
  const ctx = canvas.getContext("2d")!;
  if (bg === "white" || bg === "color") {
    ctx.fillStyle = bg === "white" ? "#ffffff" : color;
    ctx.fillRect(0, 0, cut.width, cut.height);
  } else if (bg === "blur" && item.original) {
    ctx.filter = `blur(${Math.max(8, Math.round(cut.width / 60))}px)`;
    ctx.drawImage(item.original, 0, 0, cut.width, cut.height);
    ctx.filter = "none";
  }
  const layer = document.createElement("canvas");
  layer.width = cut.width;
  layer.height = cut.height;
  layer.getContext("2d")!.putImageData(cut, 0, 0);
  ctx.drawImage(layer, 0, 0);
  return canvas;
}

function outputName(file: File, bg: Background) {
  const base = file.name.replace(/\.[^.]+$/, "");
  return `${base}-no-bg.${bg === "transparent" ? "png" : "jpg"}`;
}

async function render(item: Item, bg: Background, color: string): Promise<Blob> {
  const canvas = compose(item, bg, color);
  const type = bg === "transparent" ? "image/png" : "image/jpeg";
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode image"))), type, 0.95),
  );
}

export function BgRemover() {
  const [items, setItems] = useState<Item[]>([]);
  const [model, setModel] = useState<BgModelId>("standard");
  const hasGpu = useSyncExternalStore(
    noopSubscribe,
    () => "gpu" in navigator,
    () => false,
  );
  const [bg, setBg] = useState<Background>("transparent");
  const [color, setColor] = useState("#2563eb");
  const [download, setDownload] = useState<{ loaded: number; total: number } | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const busyRef = useRef(false);
  // The queue lives in a ref — the async pump reads it between awaits — and is
  // mirrored into state for rendering.
  const itemsRef = useRef<Item[]>([]);
  const modelRef = useRef<BgModelId>("standard");

  const chooseModel = useCallback((m: BgModelId) => {
    modelRef.current = m;
    setModel(m);
  }, []);

  useEffect(() => () => workerRef.current?.terminate(), []);

  const commit = useCallback((next: Item[]) => {
    itemsRef.current = next;
    setItems(next);
  }, []);

  const patch = useCallback(
    (id: number, p: Partial<Item>) => {
      commit(itemsRef.current.map((i) => (i.id === id ? { ...i, ...p } : i)));
    },
    [commit],
  );

  const worker = useCallback(() => {
    if (!workerRef.current) {
      workerRef.current = new Worker(new URL("../lib/bg/worker.ts", import.meta.url), { type: "module" });
    }
    return workerRef.current;
  }, []);

  const segment = useCallback(
    (id: number, image: ImageData, which: BgModelId) =>
      new Promise<ImageData>((resolve, reject) => {
        const w = worker();
        const onMessage = (event: MessageEvent) => {
          const msg = event.data;
          if (msg.type === "download") {
            setDownload({ loaded: msg.loaded, total: msg.total });
            return;
          }
          if (msg.id !== id) return;
          if (msg.type === "stage") {
            setDownload(null);
            patch(id, { stage: "Removing background…" });
          } else if (msg.type === "done") {
            w.removeEventListener("message", onMessage);
            resolve(new ImageData(new Uint8ClampedArray(msg.data), msg.width, msg.height));
          } else if (msg.type === "error") {
            w.removeEventListener("message", onMessage);
            reject(new Error(msg.message));
          }
        };
        w.addEventListener("message", onMessage);
        const copy = new Uint8ClampedArray(image.data);
        w.postMessage(
          { id, model: which, width: image.width, height: image.height, data: copy.buffer },
          [copy.buffer],
        );
      }),
    [patch, worker],
  );

  const pump = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      for (;;) {
        const next = itemsRef.current.find((i) => i.status === "queued");
        if (!next) break;
        patch(next.id, { status: "working", stage: "Loading AI model…" });
        try {
          const bitmap = await toBitmap(next.file);
          const pixels = bitmapToImageData(bitmap);
          let cutout: ImageData;
          try {
            cutout = await segment(next.id, pixels, modelRef.current);
          } catch (error) {
            if (modelRef.current !== "hd") throw error;
            modelRef.current = "standard";
            toast.warning("HD model could not run on this device — using Standard instead.");
            chooseModel("standard");
            cutout = await segment(next.id, pixels, "standard");
          }
          patch(next.id, { status: "done", cutout, original: bitmap, stage: undefined });
        } catch (error) {
          patch(next.id, {
            status: "error",
            error: error instanceof Error ? error.message : "Background removal failed.",
          });
        }
      }
    } finally {
      busyRef.current = false;
      setDownload(null);
    }
  }, [chooseModel, patch, segment]);

  const onFiles = useCallback(
    (files: File[]) => {
      const added = files.map((file) => ({ id: nextId++, file, status: "queued" as const }));
      commit([...itemsRef.current, ...added]);
      void pump();
    },
    [commit, pump],
  );

  const done = items.filter((i) => i.status === "done");
  const working = items.some((i) => i.status === "working" || i.status === "queued");

  async function downloadAll() {
    try {
      const entries = await Promise.all(
        done.map(async (item) => ({ blob: await render(item, bg, color), filename: outputName(item.file, bg) })),
      );
      await downloadZip(entries, `imgto-no-background-${new Date().toISOString().slice(0, 10)}.zip`);
    } catch {
      toast.error("The ZIP could not be built. Save the images one by one instead.");
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl space-y-3">
        <Dropzone onFiles={onFiles} compact={false} />
        <ModelPicker model={model} setModel={chooseModel} hasGpu={hasGpu} />
      </div>
    );
  }

  return (
    <div className="grid w-full gap-6 lg:grid-cols-[1fr_20rem] lg:items-start">
      <div className="min-w-0 space-y-4">
        <Dropzone onFiles={onFiles} compact />
        {download ? (
          <p className="text-center text-xs text-muted-foreground" role="status">
            Downloading AI model (first time only)… {Math.round((download.loaded / download.total) * 100)}%
          </p>
        ) : null}
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <ResultCard
              key={item.id}
              item={item}
              bg={bg}
              color={color}
              onRemove={() => commit(itemsRef.current.filter((i) => i.id !== item.id))}
            />
          ))}
        </ul>
      </div>

      <div className="space-y-4 lg:sticky lg:top-6">
        <Card>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Background</Label>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Background">
                {(
                  [
                    ["transparent", "Transparent"],
                    ["white", "White"],
                    ["color", "Colour"],
                    ["blur", "Blurred"],
                  ] as [Background, string][]
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    role="radio"
                    aria-checked={bg === value}
                    variant={bg === value ? "default" : "outline"}
                    size="sm"
                    onClick={() => setBg(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
              {bg === "color" ? (
                <input
                  type="color"
                  aria-label="Background colour"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-8 w-full cursor-pointer rounded-md border border-input bg-transparent"
                />
              ) : null}
              <p className="text-xs text-muted-foreground">
                {bg === "transparent" ? "Downloads as PNG with transparency." : "Downloads as JPG."}
              </p>
            </div>
            <ModelPicker model={model} setModel={chooseModel} hasGpu={hasGpu} disabled={working} />
            <div className="space-y-2">
              {done.length > 1 ? (
                <Button className="w-full" onClick={downloadAll}>
                  <Download className="size-4" /> Download all as ZIP
                </Button>
              ) : null}
              <Button variant="ghost" className="w-full" onClick={() => commit([])} disabled={working}>
                <Trash2 className="size-4" /> Clear
              </Button>
            </div>
          </CardContent>
        </Card>
        <RectangleBreak />
      </div>
    </div>
  );
}

function ModelPicker({
  model,
  setModel,
  hasGpu,
  disabled,
}: {
  model: BgModelId;
  setModel: (m: BgModelId) => void;
  hasGpu: boolean;
  disabled?: boolean;
}) {
  if (!hasGpu) {
    return (
      <p className="text-center text-xs text-muted-foreground">
        AI model: {BG_MODELS.standard.label} ({BG_MODELS.standard.size}, downloaded once and cached).
      </p>
    );
  }
  return (
    <div className="space-y-2">
      <Label>AI model</Label>
      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(BG_MODELS) as BgModelId[]).map((id) => (
          <Button
            key={id}
            variant={model === id ? "default" : "outline"}
            size="sm"
            disabled={disabled}
            onClick={() => setModel(id)}
            aria-pressed={model === id}
          >
            {BG_MODELS[id].label}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {BG_MODELS[model].size} download, cached after the first use. HD gives finer hair and edges.
      </p>
    </div>
  );
}

function ResultCard({
  item,
  bg,
  color,
  onRemove,
}: {
  item: Item;
  bg: Background;
  color: string;
  onRemove: () => void;
}) {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (item.status !== "done") return;
    let revoked = false;
    let current: string | null = null;
    render(item, bg, color).then((blob) => {
      if (revoked) return;
      current = URL.createObjectURL(blob);
      setUrl(current);
    });
    return () => {
      revoked = true;
      if (current) URL.revokeObjectURL(current);
    };
  }, [item, bg, color]);

  async function save() {
    downloadBlob(await render(item, bg, color), outputName(item.file, bg));
  }

  return (
    <li className="overflow-hidden rounded-lg border border-border" data-testid="bg-result" data-status={item.status}>
      <div
        className={cn(
          "flex aspect-square items-center justify-center",
          // Checkerboard so transparency is visible.
          "bg-[conic-gradient(#e5e7eb_25%,#fff_0_50%,#e5e7eb_0_75%,#fff_0)] bg-[length:20px_20px]",
        )}
      >
        {item.status === "done" && url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={`${item.file.name} with background removed`} className="max-h-full max-w-full object-contain" />
        ) : item.status === "error" ? (
          <p className="p-4 text-center text-sm text-destructive">{item.error}</p>
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            {item.status === "working" ? <Loader2 className="size-4 animate-spin" /> : <Wand2 className="size-4" />}
            {item.stage ?? "Waiting…"}
          </p>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-border px-3 py-2">
        <span className="truncate text-xs text-muted-foreground" title={item.file.name}>
          {item.file.name}
        </span>
        <div className="flex shrink-0 gap-1">
          {item.status === "done" ? (
            <Button size="sm" onClick={save}>
              <Download className="size-3.5" /> Download
            </Button>
          ) : null}
          <Button size="sm" variant="ghost" onClick={onRemove} aria-label="Remove" disabled={item.status === "working"}>
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </li>
  );
}
