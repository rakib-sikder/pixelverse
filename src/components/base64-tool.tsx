"use client";

import { useCallback, useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Dropzone } from "@/components/dropzone";
import { downloadBlob } from "@/lib/download";
import { formatBytes } from "@/lib/engine/router";
import { cn } from "@/lib/utils";

type Mode = "datauri" | "base64" | "html" | "css";

const MODES: { id: Mode; label: string }[] = [
  { id: "datauri", label: "Data URI" },
  { id: "base64", label: "Base64" },
  { id: "html", label: "<img>" },
  { id: "css", label: "CSS" },
];

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function snippet(dataUri: string, mode: Mode, name = "image"): string {
  switch (mode) {
    case "base64":
      return dataUri.slice(dataUri.indexOf(",") + 1);
    case "html":
      return `<img src="${dataUri}" alt="${name.replace(/"/g, "")}" />`;
    case "css":
      return `background-image: url("${dataUri}");`;
    default:
      return dataUri;
  }
}

/** Accepts a data URI or bare Base64 and returns the image bytes. */
export function decodeBase64Image(input: string): { blob: Blob; mime: string } {
  const text = input.trim().replace(/^url\(["']?|["']?\);?$/g, "");
  const match = text.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
  const mime = match?.[1] ?? "image/png";
  const payload = (match ? match[3] : text).replace(/\s+/g, "");
  if (match && !match[2]) {
    return { blob: new Blob([decodeURIComponent(payload)], { type: mime }), mime };
  }
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return { blob: new Blob([bytes], { type: mime }), mime };
}

export function Base64Tool() {
  const [file, setFile] = useState<File | null>(null);
  const [dataUri, setDataUri] = useState("");
  const [mode, setMode] = useState<Mode>("datauri");
  const [copied, setCopied] = useState(false);
  const [decodeInput, setDecodeInput] = useState("");
  const [decoded, setDecoded] = useState<{ url: string; blob: Blob; mime: string } | null>(null);

  const onFiles = useCallback(async (files: File[]) => {
    const f = files[0];
    setFile(f);
    setDataUri(await readAsDataUrl(f));
  }, []);

  const output = dataUri ? snippet(dataUri, mode, file?.name) : "";

  async function copy() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 1500);
  }

  function decode() {
    try {
      const { blob, mime } = decodeBase64Image(decodeInput);
      if (decoded) URL.revokeObjectURL(decoded.url);
      setDecoded({ url: URL.createObjectURL(blob), blob, mime });
    } catch {
      toast.error("That is not valid Base64 or a data URI.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Dropzone onFiles={onFiles} compact={Boolean(file)} />

      {file ? (
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={dataUri} alt={file.name} className="size-16 rounded border border-border object-contain" />
              <div className="text-sm">
                <p className="font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground" data-testid="b64-sizes">
                  {formatBytes(file.size)} file → {formatBytes(output.length)} of text
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Output format">
              {MODES.map((m) => (
                <Button
                  key={m.id}
                  role="tab"
                  aria-selected={mode === m.id}
                  size="sm"
                  variant={mode === m.id ? "default" : "outline"}
                  onClick={() => setMode(m.id)}
                >
                  {m.label}
                </Button>
              ))}
            </div>
            <textarea
              readOnly
              aria-label="Base64 output"
              value={output}
              className="h-40 w-full resize-y rounded-md border border-input bg-muted/30 p-3 font-mono text-xs break-all"
              data-testid="b64-output"
            />
            <Button onClick={copy}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />} Copy
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="space-y-3">
          <Label htmlFor="b64-decode">Base64 to image</Label>
          <textarea
            id="b64-decode"
            placeholder="Paste a data URI (data:image/png;base64,…) or a Base64 string"
            value={decodeInput}
            onChange={(e) => setDecodeInput(e.target.value)}
            className={cn("h-28 w-full resize-y rounded-md border border-input p-3 font-mono text-xs")}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" onClick={decode} disabled={!decodeInput.trim()}>
              Decode
            </Button>
            {decoded ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={decoded.url} alt="Decoded image" className="size-16 rounded border border-border object-contain" data-testid="b64-decoded" />
                <Button
                  size="sm"
                  onClick={() =>
                    downloadBlob(decoded.blob, `decoded.${decoded.mime.split("/")[1]?.replace("svg+xml", "svg") ?? "png"}`)
                  }
                >
                  <Download className="size-3.5" /> Download
                </Button>
              </>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
