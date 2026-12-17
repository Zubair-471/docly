"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Download, Minimize2, Upload } from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import { validateImageUpload } from "@/lib/media/file-security";
import {
  compressImageToTargetKb,
  type CompressionResult,
  type CompressorFormat,
} from "@/lib/media/image-kb";
import { ObjectUrlRegistry } from "@/lib/object-url";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

const KB_PRESETS = [15, 20, 30, 50, 100, 200] as const;

export function ImageCompressorTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const registryRef = useRef<ObjectUrlRegistry | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState(50);
  const [format, setFormat] = useState<CompressorFormat>("image/jpeg");
  const [maxDimension, setMaxDimension] = useState(1200);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRegistry = () => {
    if (!registryRef.current) {
      registryRef.current = new ObjectUrlRegistry();
    }
    return registryRef.current;
  };

  useRestoredToolPrefs(
    "image-compressor",
    {
      targetKb: 50,
      format: "image/jpeg" as CompressorFormat,
      maxDimension: 1200,
    },
    (saved) => {
      if (
        Number.isFinite(saved.targetKb) &&
        saved.targetKb >= 5 &&
        saved.targetKb <= 2000
      ) {
        setTargetKb(saved.targetKb);
      }
      if (saved.format === "image/jpeg" || saved.format === "image/webp") {
        setFormat(saved.format);
      }
      if ([600, 1200, 1800].includes(saved.maxDimension)) {
        setMaxDimension(saved.maxDimension);
      }
    },
  );

  useEffect(() => {
    return () => {
      registryRef.current?.revokeAll();
    };
  }, []);

  useEffect(() => {
    saveToolPrefs("image-compressor", { targetKb, format, maxDimension });
  }, [targetKb, format, maxDimension]);

  const handleCompress = async (
    targetFile = file,
    overrides?: Partial<{
      targetKb: number;
      format: CompressorFormat;
      maxDimension: number;
    }>,
  ) => {
    if (!targetFile) {
      return;
    }
    setIsCompressing(true);
    setError(null);
    const registry = getRegistry();

    try {
      const securityCheck = await validateImageUpload(targetFile);
      if (!securityCheck.ok) {
        setError(securityCheck.message);
        return;
      }
      const output = await compressImageToTargetKb({
        file: targetFile,
        targetKb: overrides?.targetKb ?? targetKb,
        format: overrides?.format ?? format,
        maxDimension: overrides?.maxDimension ?? maxDimension,
      });
      const url = registry.create(output.blob);
      if (resultUrl) {
        registry.revoke(resultUrl);
      }
      setResult(output);
      setResultUrl(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to compress image.",
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSelectedFile = async (selected: File | null | undefined) => {
    if (!selected) return;
    setError(null);
    const securityCheck = await validateImageUpload(selected);
    if (!securityCheck.ok) {
      setError(securityCheck.message);
      return;
    }
    setFile(selected);
    await handleCompress(selected);
  };

  const savedPercent =
    result && result.originalBytes > 0
      ? Math.max(
          0,
          Math.round(
            ((result.originalBytes - result.outputBytes) /
              result.originalBytes) *
              100,
          ),
        )
      : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleSelectedFile(e.dataTransfer.files?.[0]);
          }}
          className={`studio-card rounded-xl transition-colors p-5 ${
            isDragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/35"
              : ""
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Upload image to compress"
            onChange={(e) => {
              void handleSelectedFile(e.target.files?.[0]);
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
                  Select Photo or Scanned Document
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                  {file
                    ? `${file.name} · Original ${formatBytes(file.size)}`
                    : "Drop an image here or click Choose Image (JPEG, PNG, WebP · max 40 MB)."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              {file ? "Change Photo" : "Choose Image"}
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

        <div className="studio-card flex flex-col items-center justify-center rounded-2xl p-6">
          {result && resultUrl ? (
            <>
              <div className="mb-4 grid w-full grid-cols-3 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-center tabular-nums">
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-[var(--text-secondary)]">
                    Original
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                    {formatBytes(result.originalBytes)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-[var(--text-secondary)]">
                    Output
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[var(--accent-primary)]">
                    {formatBytes(result.outputBytes)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-[var(--text-secondary)]">
                    Saved
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[var(--text-primary)]">
                    {savedPercent}% ({result.width}×{result.height})
                  </div>
                </div>
              </div>

              {/* eslint-disable-next-line @next/next/no-img-element -- local blob: preview */}
              <img
                src={resultUrl}
                alt="Compressed output preview"
                className="max-h-72 rounded-lg border border-[var(--border-subtle)] object-contain"
              />
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs tabular-nums">
                <span className="rounded-lg bg-[var(--bg-elevated)] px-3 py-1.5 font-semibold text-[var(--text-primary)]">
                  Output: {formatBytes(result.outputBytes)} ({result.width} ×{" "}
                  {result.height})
                </span>
                <span
                  className={`rounded-lg px-3 py-1.5 font-semibold ${
                    result.targetHit
                      ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                      : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                  }`}
                >
                  {result.targetHit
                    ? `Under ${targetKb} KB target`
                    : `Smallest achievable (${formatBytes(result.outputBytes)})`}
                </span>
              </div>
              <button
                type="button"
                onClick={() => triggerBlobDownload(result.blob, result.filename)}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Compressed Image
              </button>
            </>
          ) : (
            <p className="py-16 text-center text-xs text-[var(--text-secondary)]">
              Choose an image and target KB limit to compress it locally.
            </p>
          )}
        </div>
      </div>

      <aside className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Compression Settings
        </h2>

        <div>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Target Size (KB)
          </span>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {KB_PRESETS.map((kb) => (
              <button
                key={kb}
                type="button"
                onClick={() => {
                  setTargetKb(kb);
                  if (file) {
                    void handleCompress(file, { targetKb: kb });
                  }
                }}
                aria-pressed={targetKb === kb}
                className={`min-h-11 rounded-lg border px-2 py-1 text-xs font-medium ${
                  targetKb === kb
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                }`}
              >
                {kb} KB
              </button>
            ))}
          </div>
          <label className="mt-2 block text-xs">
            <span className="text-[var(--text-secondary)]">
              Or enter custom KB (5–2000)
            </span>
            <input
              type="number"
              min={5}
              max={2000}
              value={targetKb}
              onChange={(e) =>
                setTargetKb(Math.max(5, Math.min(2000, Number(e.target.value) || 20)))
              }
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
            />
          </label>
        </div>

        <div>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Output Format
          </span>
          <div className="mt-1.5 flex gap-2">
            {(
              [
                { f: "image/jpeg", label: "JPEG (Most Forms)" },
                { f: "image/webp", label: "WebP (Smallest)" },
              ] satisfies { f: CompressorFormat; label: string }[]
            ).map((item) => (
              <button
                key={item.f}
                type="button"
                onClick={() => {
                  setFormat(item.f);
                  if (file) {
                    void handleCompress(file, { format: item.f });
                  }
                }}
                aria-pressed={format === item.f}
                className={`min-h-11 flex-1 rounded-lg border px-2 py-1 text-xs font-medium ${
                  format === item.f
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <label className="block text-xs">
          <span className="font-semibold text-[var(--text-primary)]">
            Max Width / Height (px)
          </span>
          <select
            value={maxDimension}
            onChange={(e) => setMaxDimension(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
          >
            <option value={600}>600 px (Small form thumbnails)</option>
            <option value={1200}>1200 px (Balanced documents)</option>
            <option value={1800}>1800 px (High-detail scans)</option>
          </select>
        </label>

        <button
          type="button"
          disabled={!file || isCompressing}
          onClick={() => void handleCompress()}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
        >
          {isCompressing ? "Compressing…" : `Compress Under ${targetKb} KB`}
        </button>
      </aside>

      {result && (
        <div className="lg:col-span-2">
          <MobileStickyDownloadBar
            filename={result.filename}
            sizeLabel={`${formatBytes(result.outputBytes)} (${savedPercent}% smaller · ${result.width} × ${result.height} px)`}
            buttonLabel="Download Compressed Image"
            shareMessage={`I shrunk my photo to ${formatBytes(result.outputBytes)} offline in my browser using Docly:`}
            onDownload={() => triggerBlobDownload(result.blob, result.filename)}
          />
        </div>
      )}
    </div>
  );
}
