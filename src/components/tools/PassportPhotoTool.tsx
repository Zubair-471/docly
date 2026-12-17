"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  Download,
  Eye,
  EyeOff,
  Grid,
  Move,
  Printer,
  Upload,
} from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import {
  sanitizeDownloadFilename,
  validateImageUpload,
} from "@/lib/media/file-security";
import {
  PASSPORT_PRESETS,
  renderA4PrintSheet,
  renderPassportPhoto,
  type PassportPresetId,
} from "@/lib/media/passport-canvas";
import { ObjectUrlRegistry } from "@/lib/object-url";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

const BG_SWATCHES = [
  { hex: "#ffffff", label: "White" },
  { hex: "#dbeafe", label: "Light Blue" },
  { hex: "#f1f5f9", label: "Off-White" },
] as const;

export function PassportPhotoTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewBoxRef = useRef<HTMLDivElement>(null);
  const dragOriginRef = useRef<{
    pointerId: number;
    clientX: number;
    clientY: number;
    startFx: number;
    startFy: number;
  } | null>(null);
  const registryRef = useRef<ObjectUrlRegistry | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [presetId, setPresetId] = useState<PassportPresetId>("pk-passport");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [focalX, setFocalX] = useState(0.5);
  const [focalY, setFocalY] = useState(0.35);
  const [zoom, setZoom] = useState(1);
  const [brightness, setBrightness] = useState(1);
  const [showGuide, setShowGuide] = useState(true);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [isPanning, setIsPanning] = useState(false);

  const [singleResult, setSingleResult] = useState<{
    blob: Blob;
    url: string;
    width: number;
    height: number;
  } | null>(null);
  const [sheetResult, setSheetResult] = useState<{
    blob: Blob;
    url: string;
    copies: 6 | 8;
  } | null>(null);

  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRegistry = () => {
    if (!registryRef.current) {
      registryRef.current = new ObjectUrlRegistry();
    }
    return registryRef.current;
  };

  useRestoredToolPrefs(
    "passport-photo",
    {
      presetId: "pk-passport" as PassportPresetId,
      backgroundColor: "#ffffff",
    },
    (saved) => {
      if (PASSPORT_PRESETS.some((p) => p.id === saved.presetId)) {
        setPresetId(saved.presetId);
      }
      if (
        typeof saved.backgroundColor === "string" &&
        /^#[0-9a-f]{6}$/i.test(saved.backgroundColor)
      ) {
        setBackgroundColor(saved.backgroundColor);
      }
    },
  );

  useEffect(() => {
    return () => {
      registryRef.current?.revokeAll();
    };
  }, []);

  useEffect(() => {
    saveToolPrefs("passport-photo", { presetId, backgroundColor });
  }, [presetId, backgroundColor]);

  const runRender = async (
    file: File,
    overrides?: Partial<{
      presetId: PassportPresetId;
      backgroundColor: string;
      focalX: number;
      focalY: number;
      zoom: number;
      brightness: number;
    }>,
  ) => {
    setIsWorking(true);
    setError(null);
    const registry = getRegistry();

    try {
      const activePreset = overrides?.presetId ?? presetId;
      const rendered = await renderPassportPhoto(file, {
        presetId: activePreset,
        backgroundColor: overrides?.backgroundColor ?? backgroundColor,
        focalX: overrides?.focalX ?? focalX,
        focalY: overrides?.focalY ?? focalY,
        zoom: overrides?.zoom ?? zoom,
        brightness: overrides?.brightness ?? brightness,
        quality: 0.94,
      });

      const url = registry.create(rendered.blob);
      if (singleResult?.url) {
        registry.revoke(singleResult.url);
      }
      if (sheetResult?.url) {
        registry.revoke(sheetResult.url);
      }
      setSingleResult({ ...rendered, url });
      setSheetResult(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to render passport photo.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setError(null);
    const securityCheck = await validateImageUpload(file);
    if (!securityCheck.ok) {
      setError(securityCheck.message);
      return;
    }
    setSourceFile(file);
    await runRender(file);
  };

  const handlePanStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!sourceFile || !singleResult) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPanning(true);
    dragOriginRef.current = {
      pointerId: e.pointerId,
      clientX: e.clientX,
      clientY: e.clientY,
      startFx: focalX,
      startFy: focalY,
    };
  };

  const handlePanMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    const box = previewBoxRef.current;
    if (!origin || origin.pointerId !== e.pointerId || !box) return;
    const rect = box.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    const dx = (e.clientX - origin.clientX) / width;
    const dy = (e.clientY - origin.clientY) / height;
    const nextFx = Math.max(0, Math.min(1, Number((origin.startFx - dx).toFixed(2))));
    const nextFy = Math.max(0, Math.min(1, Number((origin.startFy - dy).toFixed(2))));
    setFocalX(nextFx);
    setFocalY(nextFy);
  };

  const handlePanEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const origin = dragOriginRef.current;
    if (!origin || origin.pointerId !== e.pointerId) return;
    dragOriginRef.current = null;
    setIsPanning(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (sourceFile) {
      void runRender(sourceFile, { focalX, focalY });
    }
  };

  const handleMakeSheet = async (copies: 6 | 8) => {
    if (!singleResult) {
      return;
    }
    setIsWorking(true);
    setError(null);
    const registry = getRegistry();
    try {
      const sheet = await renderA4PrintSheet(singleResult.blob, copies);
      const url = registry.create(sheet.blob);
      if (sheetResult?.url) {
        registry.revoke(sheetResult.url);
      }
      setSheetResult({ blob: sheet.blob, url, copies });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to build A4 print sheet.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFile(false);
            void handleFileChange(e.dataTransfer.files?.[0]);
          }}
          className={`studio-card rounded-2xl transition-colors p-5 ${
            isDraggingFile
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/35"
              : ""
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Upload portrait photo"
            onChange={(e) => {
              void handleFileChange(e.target.files?.[0]);
              e.target.value = "";
            }}
            className="sr-only"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  1. Upload Portrait Photo
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {sourceFile ? (
                    <span className="tabular-nums">
                      {sourceFile.name} ({formatBytes(sourceFile.size)})
                    </span>
                  ) : (
                    "Drag and drop a portrait here, or click Select Photo (JPEG, PNG, WebP · max 40 MB)."
                  )}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              {sourceFile ? "Change Photo" : "Select Photo"}
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-xs text-red-700 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="studio-card flex flex-col items-center justify-between rounded-2xl p-5">
            <div className="mb-3 flex w-full items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                Single Photo Preview
              </h3>
              {singleResult && (
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  aria-pressed={showGuide}
                  className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {showGuide ? (
                    <Eye className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3 w-3" aria-hidden="true" />
                  )}
                  {showGuide ? "Face Guide On" : "Face Guide Off"}
                </button>
              )}
            </div>
            {singleResult ? (
              <>
                <div
                  ref={previewBoxRef}
                  onPointerDown={handlePanStart}
                  onPointerMove={handlePanMove}
                  onPointerUp={handlePanEnd}
                  onPointerCancel={handlePanEnd}
                  title="Drag on photo to adjust head framing"
                  className={`relative touch-none select-none overflow-hidden rounded-lg border border-[var(--border-subtle)] shadow-sm ${
                    isPanning ? "cursor-grabbing" : "cursor-grab"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob: preview */}
                  <img
                    src={singleResult.url}
                    alt="Cropped passport photo preview"
                    draggable={false}
                    className="max-h-72 select-none object-contain"
                  />
                  {showGuide && (
                    <svg
                      viewBox="0 0 100 130"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <ellipse
                        cx="50"
                        cy="54"
                        rx="27"
                        ry="36"
                        fill="none"
                        stroke="rgba(13, 110, 99, 0.72)"
                        strokeWidth="1.1"
                        strokeDasharray="3 2"
                      />
                      <line
                        x1="22"
                        y1="49"
                        x2="78"
                        y2="49"
                        stroke="rgba(13, 110, 99, 0.45)"
                        strokeWidth="0.7"
                        strokeDasharray="2 2"
                      />
                    </svg>
                  )}
                </div>
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                  <Move className="h-3 w-3" aria-hidden="true" />
                  Drag photo to center face · Guide is not saved to file
                </p>
                <p className="mt-1.5 text-xs text-[var(--text-secondary)] tabular-nums">
                  {singleResult.width} × {singleResult.height} px ·{" "}
                  {formatBytes(singleResult.blob.size)}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    triggerBlobDownload(
                      singleResult.blob,
                      sanitizeDownloadFilename(
                        `passport-${presetId}`,
                        "passport-photo",
                        "jpg",
                      ),
                    )
                  }
                  className="mt-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Single Photo
                </button>
              </>
            ) : (
              <p className="py-16 text-center text-xs text-[var(--text-secondary)]">
                Select or drop a portrait photo to preview your exact crop.
              </p>
            )}
          </div>

          <div className="studio-card flex flex-col items-center justify-center rounded-2xl p-5">
            <h3 className="mb-3 self-start text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Printable A4 Sheet (300 DPI)
            </h3>
            {sheetResult ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob: A4 sheet preview */}
                <img
                  src={sheetResult.url}
                  alt={`Printable A4 sheet with ${sheetResult.copies} photos`}
                  className="max-h-72 rounded-lg border border-[var(--border-subtle)] object-contain shadow-sm"
                />
                <p className="mt-3 text-xs text-[var(--text-secondary)] tabular-nums">
                  2480 × 3508 px · {sheetResult.copies} copies ·{" "}
                  {formatBytes(sheetResult.blob.size)}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        sheetResult.blob,
                        sanitizeDownloadFilename(
                          `a4-sheet-${sheetResult.copies}photos`,
                          "a4-sheet",
                          "jpg",
                        ),
                      )
                    }
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    Download A4 Print Sheet
                  </button>
                  <button
                    type="button"
                    disabled={!singleResult || isWorking}
                    onClick={() =>
                      void handleMakeSheet(sheetResult.copies === 8 ? 6 : 8)
                    }
                    className="min-h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    Switch to {sheetResult.copies === 8 ? 6 : 8} Photos
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center py-10 text-center">
                <Grid
                  className="h-8 w-8 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <p className="mt-2 max-w-[220px] text-xs text-[var(--text-secondary)]">
                  Generate a ready-to-print A4 sheet with cut guides for
                  photostat shops.
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    disabled={!singleResult || isWorking}
                    onClick={() => void handleMakeSheet(6)}
                    className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50"
                  >
                    6 Photos (A4)
                  </button>
                  <button
                    type="button"
                    disabled={!singleResult || isWorking}
                    onClick={() => void handleMakeSheet(8)}
                    className="min-h-11 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] disabled:opacity-50"
                  >
                    8 Photos (A4)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <aside className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          2. Size Preset &amp; Crop Controls
        </h2>

        <div className="space-y-2" role="radiogroup" aria-label="Photo preset">
          {PASSPORT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              role="radio"
              aria-checked={presetId === preset.id}
              onClick={() => {
                setPresetId(preset.id);
                setBackgroundColor(preset.defaultBg);
                if (sourceFile) {
                  void runRender(sourceFile, {
                    presetId: preset.id,
                    backgroundColor: preset.defaultBg,
                  });
                }
              }}
              className={`w-full rounded-xl border p-3 text-left transition-colors ${
                presetId === preset.id
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              }`}
            >
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                {preset.label}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {preset.sizeLabel}
              </div>
            </button>
          ))}
        </div>

        <div>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Background Fill
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {BG_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => {
                  setBackgroundColor(sw.hex);
                  if (sourceFile) {
                    void runRender(sourceFile, { backgroundColor: sw.hex });
                  }
                }}
                className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs ${
                  backgroundColor === sw.hex
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/40 font-semibold"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-slate-400"
                  style={{ backgroundColor: sw.hex }}
                />
                {sw.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-xs">
          <div className="flex justify-between tabular-nums">
            <span className="font-semibold">Zoom</span>
            <span>{zoom.toFixed(2)}×</span>
          </div>
          <input
            type="range"
            min={1}
            max={2.2}
            step={0.05}
            value={zoom}
            onChange={(e) => {
              const v = Number(e.target.value);
              setZoom(v);
              if (sourceFile) void runRender(sourceFile, { zoom: v });
            }}
            className="mt-1 w-full accent-[var(--accent-primary)]"
          />
        </label>

        <label className="block text-xs">
          <div className="flex justify-between tabular-nums">
            <span className="font-semibold">Vertical Alignment</span>
            <span>{Math.round(focalY * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={focalY}
            onChange={(e) => {
              const v = Number(e.target.value);
              setFocalY(v);
              if (sourceFile) void runRender(sourceFile, { focalY: v });
            }}
            className="mt-1 w-full accent-[var(--accent-primary)]"
          />
        </label>

        <label className="block text-xs">
          <div className="flex justify-between tabular-nums">
            <span className="font-semibold">Horizontal Alignment</span>
            <span>{Math.round(focalX * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={focalX}
            onChange={(e) => {
              const v = Number(e.target.value);
              setFocalX(v);
              if (sourceFile) void runRender(sourceFile, { focalX: v });
            }}
            className="mt-1 w-full accent-[var(--accent-primary)]"
          />
        </label>

        <label className="block text-xs">
          <div className="flex justify-between tabular-nums">
            <span className="font-semibold">Brightness</span>
            <span>{Math.round(brightness * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.25}
            step={0.05}
            value={brightness}
            onChange={(e) => {
              const v = Number(e.target.value);
              setBrightness(v);
              if (sourceFile) void runRender(sourceFile, { brightness: v });
            }}
            className="mt-1 w-full accent-[var(--accent-primary)]"
          />
        </label>
      </aside>

      {(sheetResult || singleResult) && (
        <div className="lg:col-span-2">
          <MobileStickyDownloadBar
            filename={
              sheetResult
                ? sanitizeDownloadFilename(
                    `a4-sheet-${sheetResult.copies}photos`,
                    "a4-sheet",
                    "jpg",
                  )
                : sanitizeDownloadFilename(
                    `passport-${presetId}`,
                    "passport-photo",
                    "jpg",
                  )
            }
            sizeLabel={
              sheetResult
                ? `2480 × 3508 px (${sheetResult.copies} copies) · ${formatBytes(sheetResult.blob.size)}`
                : `${singleResult!.width} × ${singleResult!.height} px · ${formatBytes(singleResult!.blob.size)}`
            }
            buttonLabel={sheetResult ? "Download A4 Sheet" : "Download Photo"}
            shareMessage="I formatted my passport/form photo right in my browser with Docly — zero uploads:"
            onDownload={() => {
              if (sheetResult) {
                triggerBlobDownload(
                  sheetResult.blob,
                  sanitizeDownloadFilename(
                    `a4-sheet-${sheetResult.copies}photos`,
                    "a4-sheet",
                    "jpg",
                  ),
                );
              } else if (singleResult) {
                triggerBlobDownload(
                  singleResult.blob,
                  sanitizeDownloadFilename(
                    `passport-${presetId}`,
                    "passport-photo",
                    "jpg",
                  ),
                );
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
