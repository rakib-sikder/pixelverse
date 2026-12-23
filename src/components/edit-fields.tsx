"use client";

import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  NEUTRAL_FILTERS,
  type FilterSpec,
  type WatermarkPosition,
  type WatermarkSpec,
} from "@/lib/engine/types";
import { cn } from "@/lib/utils";
import { useConverterStore } from "@/store/use-converter-store";

/** Which edit section a tool page opens with. */
export type EditFocus = "rotate" | "adjust" | "watermark";

const DEFAULT_WATERMARK: WatermarkSpec = {
  text: "",
  sizeRatio: 0.06,
  color: "#ffffff",
  opacity: 0.6,
  position: "bottom-right",
  marginRatio: 0.03,
};

const POSITIONS: WatermarkPosition[] = [
  "top-left",
  "top-center",
  "top-right",
  "middle-left",
  "middle-center",
  "middle-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

/**
 * The transforms the engine has always supported — rotate, flip, colour
 * filters and a text watermark — exposed as collapsible sections under the
 * format settings. `<details>` rather than a JS accordion: it works before
 * hydration and is keyboard accessible for free.
 */
export function EditFields({ focus }: { focus?: EditFocus }) {
  return (
    <div className="space-y-2">
      <Section title="Rotate & flip" open={focus === "rotate"}>
        <RotateFlip />
      </Section>
      <Section title="Adjust colours & effects" open={focus === "adjust"}>
        <Filters />
      </Section>
      <Section title="Watermark" open={focus === "watermark"}>
        <Watermark />
      </Section>
    </div>
  );
}

function Section({ title, open, children }: { title: string; open: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group rounded-lg border border-border px-3 py-2">
      <summary className="cursor-pointer list-none text-sm font-medium select-none marker:hidden">
        <span className="flex items-center justify-between">
          {title}
          <span aria-hidden className="text-muted-foreground transition-transform group-open:rotate-90">
            ›
          </span>
        </span>
      </summary>
      <div className="mt-3 space-y-4 pb-1">{children}</div>
    </details>
  );
}

function RotateFlip() {
  const ops = useConverterStore((s) => s.settings.ops);
  const patchOps = useConverterStore((s) => s.patchOps);
  const turn = (delta: 90 | -90) =>
    patchOps({ rotate: (((ops.rotate + delta) % 360) + 360) % 360 as 0 | 90 | 180 | 270 });

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => turn(-90)}>
          <RotateCcw className="size-3.5" /> Left
        </Button>
        <Button variant="outline" size="sm" onClick={() => turn(90)}>
          <RotateCw className="size-3.5" /> Right
        </Button>
        <Button
          variant={ops.flipH ? "default" : "outline"}
          size="sm"
          aria-pressed={ops.flipH}
          onClick={() => patchOps({ flipH: !ops.flipH })}
        >
          <FlipHorizontal2 className="size-3.5" /> Mirror
        </Button>
        <Button
          variant={ops.flipV ? "default" : "outline"}
          size="sm"
          aria-pressed={ops.flipV}
          onClick={() => patchOps({ flipV: !ops.flipV })}
        >
          <FlipVertical2 className="size-3.5" /> Flip
        </Button>
      </div>
      <p className="text-xs text-muted-foreground" data-testid="rotate-state">
        Rotation: {ops.rotate}°{ops.flipH ? " · mirrored" : ""}
        {ops.flipV ? " · flipped" : ""}
      </p>
    </div>
  );
}

const FILTER_CONTROLS: { key: keyof FilterSpec; label: string; min: number; max: number }[] = [
  { key: "brightness", label: "Brightness", min: 0, max: 200 },
  { key: "contrast", label: "Contrast", min: 0, max: 200 },
  { key: "saturation", label: "Saturation", min: 0, max: 200 },
  { key: "grayscale", label: "Black & white", min: 0, max: 100 },
  { key: "sepia", label: "Sepia", min: 0, max: 100 },
  { key: "blur", label: "Blur (px)", min: 0, max: 40 },
  { key: "sharpen", label: "Sharpen", min: 0, max: 100 },
];

function Filters() {
  const filters = useConverterStore((s) => s.settings.ops.filters) ?? NEUTRAL_FILTERS;
  const patchOps = useConverterStore((s) => s.patchOps);

  return (
    <div className="space-y-4">
      {FILTER_CONTROLS.map(({ key, label, min, max }) => (
        <div key={key} className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor={`filter-${key}`}>{label}</Label>
            <span className="text-xs tabular-nums text-muted-foreground">{filters[key]}</span>
          </div>
          <Slider
            id={`filter-${key}`}
            min={min}
            max={max}
            value={filters[key]}
            onValueChange={(value) =>
              patchOps({
                filters: { ...filters, [key]: Array.isArray(value) ? value[0] : value },
              })
            }
          />
        </div>
      ))}
    </div>
  );
}

function Watermark() {
  const mark = useConverterStore((s) => s.settings.ops.watermark) ?? DEFAULT_WATERMARK;
  const patchOps = useConverterStore((s) => s.patchOps);
  const patch = (p: Partial<WatermarkSpec>) => patchOps({ watermark: { ...mark, ...p } });

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="watermark-text">Text</Label>
        <Input
          id="watermark-text"
          placeholder="© Your name"
          value={mark.text}
          onChange={(e) => patch({ text: e.target.value })}
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="watermark-color">Colour</Label>
          <input
            id="watermark-color"
            type="color"
            value={mark.color}
            onChange={(e) => patch({ color: e.target.value })}
            className="h-8 w-full cursor-pointer rounded-md border border-input bg-transparent"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="watermark-size">Size</Label>
          <Slider
            id="watermark-size"
            min={2}
            max={20}
            value={Math.round(mark.sizeRatio * 100)}
            onValueChange={(v) => patch({ sizeRatio: (Array.isArray(v) ? v[0] : v) / 100 })}
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="watermark-opacity">Opacity</Label>
          <span className="text-xs tabular-nums text-muted-foreground">
            {Math.round(mark.opacity * 100)}%
          </span>
        </div>
        <Slider
          id="watermark-opacity"
          min={10}
          max={100}
          value={Math.round(mark.opacity * 100)}
          onValueChange={(v) => patch({ opacity: (Array.isArray(v) ? v[0] : v) / 100 })}
        />
      </div>
      <div className="space-y-1.5">
        <span className="text-sm font-medium">Position</span>
        <div className="grid w-28 grid-cols-3 gap-1" role="radiogroup" aria-label="Watermark position">
          {POSITIONS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={mark.position === p}
              aria-label={p.replace("-", " ")}
              onClick={() => patch({ position: p })}
              className={cn(
                "size-8 rounded border border-border transition-colors",
                mark.position === p ? "bg-primary" : "hover:bg-muted",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
