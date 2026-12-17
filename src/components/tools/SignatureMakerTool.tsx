"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Download, Eraser, PenTool, Upload } from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import { validateImageUpload } from "@/lib/media/file-security";
import {
  processSignatureOutput,
  SIGNATURE_PRESETS,
  type SignatureInkColor,
  type SignaturePresetId,
  type SignatureResult,
} from "@/lib/media/signature-canvas";
import { ObjectUrlRegistry } from "@/lib/object-url";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

type SigMode = "draw" | "upload";

export function SignatureMakerTool() {
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const registryRef = useRef<ObjectUrlRegistry | null>(null);
  const isDrawingRef = useRef(false);

  const [mode, setMode] = useState<SigMode>("upload");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [hasInkStroke, setHasInkStroke] = useState(false);

  const [presetId, setPresetId] = useState<SignaturePresetId>("fpsc-nts");
  const [threshold, setThreshold] = useState(195);
  const [transparentBg, setTransparentBg] = useState(false);
  const [inkColor, setInkColor] = useState<SignatureInkColor>("black");
  const [targetKb, setTargetKb] = useState(20);

  const [result, setResult] = useState<SignatureResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRegistry = () => {
    if (!registryRef.current) {
      registryRef.current = new ObjectUrlRegistry();
    }
    return registryRef.current;
  };

  useRestoredToolPrefs(
    "signature-maker",
    {
      presetId: "fpsc-nts" as SignaturePresetId,
      threshold: 195,
      transparentBg: false,
      inkColor: "black" as SignatureInkColor,
      targetKb: 20,
    },
    (saved) => {
      if (SIGNATURE_PRESETS.some((p) => p.id === saved.presetId)) {
        setPresetId(saved.presetId);
      }
      if (
        Number.isFinite(saved.threshold) &&
        saved.threshold >= 80 &&
        saved.threshold <= 245
      ) {
        setThreshold(saved.threshold);
      }
      if (typeof saved.transparentBg === "boolean") {
        setTransparentBg(saved.transparentBg);
      }
      if (
        saved.inkColor === "black" ||
        saved.inkColor === "blue" ||
        saved.inkColor === "original"
      ) {
        setInkColor(saved.inkColor);
      }
      if (
        Number.isFinite(saved.targetKb) &&
        saved.targetKb >= 5 &&
        saved.targetKb <= 200
      ) {
        setTargetKb(saved.targetKb);
      }
    },
  );

  useEffect(() => {
    return () => {
      registryRef.current?.revokeAll();
    };
  }, []);

  useEffect(() => {
    saveToolPrefs("signature-maker", {
      presetId,
      threshold,
      transparentBg,
      inkColor,
      targetKb,
    });
  }, [presetId, threshold, transparentBg, inkColor, targetKb]);

  const clearPad = () => {
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx?.clearRect(0, 0, c.width, c.height);
    setHasInkStroke(false);
    setResult(null);
  };

  const runClean = async (
    overrideSource?: File | HTMLCanvasElement,
    overrides?: Partial<{
      presetId: SignaturePresetId;
      threshold: number;
      transparentBg: boolean;
      inkColor: SignatureInkColor;
      targetKb: number;
    }>,
  ) => {
    const src =
      overrideSource ??
      (mode === "upload" ? uploadedFile : drawCanvasRef.current);
    if (!src) return;
    if (mode === "draw" && !overrideSource && !hasInkStroke) {
      setError("Draw your signature on the pad first.");
      return;
    }

    setIsWorking(true);
    setError(null);
    const registry = getRegistry();
    try {
      const processed = await processSignatureOutput({
        source: src,
        presetId: overrides?.presetId ?? presetId,
        threshold: overrides?.threshold ?? threshold,
        transparentBg: overrides?.transparentBg ?? transparentBg,
        inkColor: overrides?.inkColor ?? inkColor,
        targetKb: overrides?.targetKb ?? targetKb,
      });
      const url = registry.create(processed.blob);
      if (previewUrl) registry.revoke(previewUrl);
      setResult(processed);
      setPreviewUrl(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to clean signature.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  const handleSelectFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    const check = await validateImageUpload(file);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setUploadedFile(file);
    await runClean(file);
  };

  const getPadPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = drawCanvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * c.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * c.height,
    };
  };

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Signature input mode"
        className="studio-card inline-flex rounded-2xl p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          onClick={() => {
            setMode("upload");
            setError(null);
          }}
          className={`min-h-9 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            mode === "upload"
              ? "bg-[var(--accent-primary)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Upload Photo of Signature
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "draw"}
          onClick={() => {
            setMode("draw");
            setError(null);
          }}
          className={`min-h-9 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            mode === "draw"
              ? "bg-[var(--accent-primary)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Draw Signature on Screen
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          {mode === "upload" ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleSelectFile(e.dataTransfer.files?.[0]);
              }}
              className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5"
            >
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Upload signature photo"
                onChange={(e) => {
                  void handleSelectFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
                className="sr-only"
              />
              <div className="flex items-start gap-3">
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
                  <Upload className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                    Upload Signature or Stamp Photo
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                    {uploadedFile
                      ? `${uploadedFile.name} (${formatBytes(uploadedFile.size)})`
                      : "Snap your signature on white paper; grey shadows are removed automatically."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <PenTool className="h-4 w-4" aria-hidden="true" />
                {uploadedFile ? "Change Photo" : "Select Photo"}
              </button>
            </div>
          ) : (
            <div className="studio-card rounded-2xl p-5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  Draw Inside Box Below
                </span>
                <button
                  type="button"
                  onClick={clearPad}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--accent-primary)]"
                >
                  <Eraser className="h-3 w-3" aria-hidden="true" />
                  Clear Pad
                </button>
              </div>
              <canvas
                ref={drawCanvasRef}
                width={720}
                height={240}
                onPointerDown={(e) => {
                  const c = drawCanvasRef.current;
                  const ctx = c?.getContext("2d");
                  if (!c || !ctx) return;
                  c.setPointerCapture(e.pointerId);
                  isDrawingRef.current = true;
                  const { x, y } = getPadPos(e);
                  ctx.beginPath();
                  ctx.moveTo(x, y);
                  ctx.lineWidth = 6;
                  ctx.lineCap = "round";
                  ctx.lineJoin = "round";
                  ctx.strokeStyle =
                    inkColor === "blue" ? "#1d4ed8" : "#0f172a";
                  setHasInkStroke(true);
                }}
                onPointerMove={(e) => {
                  if (!isDrawingRef.current) return;
                  const ctx = drawCanvasRef.current?.getContext("2d");
                  if (!ctx) return;
                  const { x, y } = getPadPos(e);
                  ctx.lineTo(x, y);
                  ctx.stroke();
                }}
                onPointerUp={() => {
                  isDrawingRef.current = false;
                  void runClean();
                }}
                className="h-44 w-full touch-none cursor-crosshair rounded-lg border border-dashed border-[var(--border-strong)] bg-white"
              />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="studio-card flex flex-col items-center justify-center rounded-2xl p-6">
            <span className="mb-3 self-start text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Cleaned Form Signature Preview
            </span>
            {result && previewUrl ? (
              <>
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[repeating-conic-gradient(#e5e7eb_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px] p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob: signature preview */}
                  <img
                    src={previewUrl}
                    alt="Cleaned and resized form signature preview"
                    className="max-h-36 object-contain"
                  />
                </div>
                <p className="mt-3 text-xs text-[var(--text-secondary)] tabular-nums">
                  {result.width} × {result.height} px ·{" "}
                  {formatBytes(result.outputBytes)} ·{" "}
                  {transparentBg ? "Transparent PNG" : "White-Bg JPEG"}
                </p>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(result.blob, result.filename)}
                  className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Signature
                </button>
              </>
            ) : (
              <p className="py-12 text-center text-xs text-[var(--text-secondary)]">
                Upload a signature photo or draw above to preview clean white or
                transparent output.
              </p>
            )}
          </div>
        </div>

        <aside className="studio-card space-y-4 rounded-2xl p-5">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Cleanup &amp; Size Controls
          </h2>

          <div className="space-y-2">
            {SIGNATURE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={presetId === p.id}
                onClick={() => {
                  setPresetId(p.id);
                  void runClean(undefined, { presetId: p.id });
                }}
                className={`w-full rounded-lg border p-2.5 text-left text-xs ${
                  presetId === p.id
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                }`}
              >
                <div className="font-semibold text-[var(--text-primary)]">
                  {p.label}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                  {p.sizeLabel}
                </div>
              </button>
            ))}
          </div>

          <label className="block text-xs">
            <div className="flex justify-between tabular-nums">
              <span className="font-semibold">Paper Cleanup Threshold</span>
              <span>{threshold}</span>
            </div>
            <input
              type="range"
              min={120}
              max={240}
              step={5}
              value={threshold}
              onChange={(e) => {
                const v = Number(e.target.value);
                setThreshold(v);
                void runClean(undefined, { threshold: v });
              }}
              className="mt-1 w-full accent-[var(--accent-primary)]"
            />
          </label>

          <div>
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Ink Color
            </span>
            <div className="mt-1.5 flex gap-1.5">
              {(
                [
                  { id: "black", label: "Deep Black" },
                  { id: "blue", label: "Ballpoint Blue" },
                  { id: "original", label: "Original" },
                ] satisfies { id: SignatureInkColor; label: string }[]
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={inkColor === c.id}
                  onClick={() => {
                    setInkColor(c.id);
                    void runClean(undefined, { inkColor: c.id });
                  }}
                  className={`min-h-11 flex-1 rounded-lg border px-2 text-xs font-medium ${
                    inkColor === c.id
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={transparentBg}
              onChange={(e) => {
                const checked = e.target.checked;
                setTransparentBg(checked);
                void runClean(undefined, { transparentBg: checked });
              }}
              className="accent-[var(--accent-primary)]"
            />
            <span>Export transparent PNG (for PDF signing)</span>
          </label>

          {!transparentBg && (
            <label className="block text-xs">
              <span className="font-semibold">Target Size Limit (KB)</span>
              <input
                type="number"
                min={5}
                max={200}
                value={targetKb}
                onChange={(e) =>
                  setTargetKb(Math.max(5, Math.min(200, Number(e.target.value) || 20)))
                }
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs tabular-nums"
              />
            </label>
          )}

          <button
            type="button"
            disabled={isWorking}
            onClick={() => void runClean()}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            {isWorking ? "Processing…" : "Clean & Resize Signature"}
          </button>
        </aside>
      </div>

      {result && (
        <MobileStickyDownloadBar
          filename={result.filename}
          sizeLabel={`${result.width} × ${result.height} px · ${formatBytes(result.outputBytes)}`}
          buttonLabel="Download Signature"
          shareMessage="Clean and resize signatures under 20 KB or transparent PNG locally with Docly:"
          onDownload={() => triggerBlobDownload(result.blob, result.filename)}
        />
      )}
    </div>
  );
}
