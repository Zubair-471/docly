"use client";

import { useEffect, useState } from "react";
import { AlertCircle, Download, FileDown, Upload } from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import { validatePdfUpload } from "@/lib/media/file-security";
import {
  compressPdfFile,
  type PdfCompressResult,
} from "@/lib/media/pdf-compress";
import { formatFriendlyDocError, saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

type DpiPreset = 96 | 130 | 170;

export function PdfCompressorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [dpi, setDpi] = useState<DpiPreset>(130);
  const [quality, setQuality] = useState(0.68);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(
    null,
  );
  const [result, setResult] = useState<PdfCompressResult | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useRestoredToolPrefs(
    "pdf-compressor",
    {
      dpi: 130 as DpiPreset,
      quality: 0.68,
    },
    (saved) => {
      if (saved.dpi === 96 || saved.dpi === 130 || saved.dpi === 170) {
        setDpi(saved.dpi);
      }
      if (
        Number.isFinite(saved.quality) &&
        saved.quality >= 0.4 &&
        saved.quality <= 0.9
      ) {
        setQuality(saved.quality);
      }
    },
  );

  useEffect(() => {
    saveToolPrefs("pdf-compressor", { dpi, quality });
  }, [dpi, quality]);

  const handleSelectFile = async (selected?: File) => {
    if (!selected) return;
    setError(null);
    setResult(null);
    const check = await validatePdfUpload(selected);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setFile(selected);
  };

  const handleCompress = async () => {
    if (!file) return;
    setIsWorking(true);
    setError(null);
    setResult(null);
    setProgress({ current: 1, total: 1 });
    try {
      const output = await compressPdfFile({
        file,
        dpi,
        jpegQuality: quality,
        onProgress: (current, total) => setProgress({ current, total }),
      });
      setResult(output);
    } catch (err) {
      setError(formatFriendlyDocError(err, "pdf"));
    } finally {
      setIsWorking(false);
      setProgress(null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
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
            void handleSelectFile(e.dataTransfer.files?.[0]);
          }}
          className={`studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5 transition-colors ${
            isDragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/35"
              : ""
          }`}
        >
          <div className="flex items-start gap-3">
            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
              <Upload className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Select Scanned or Heavy PDF
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                {file
                  ? `${file.name} · Original ${formatBytes(file.size)}`
                  : "Drop a PDF up to 100 MB here. Processed 100% locally in your browser."}
              </p>
            </div>
          </div>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
            <FileDown className="h-4 w-4" aria-hidden="true" />
            {file ? "Change PDF" : "Select PDF"}
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                void handleSelectFile(e.target.files?.[0]);
                e.target.value = "";
              }}
              className="sr-only"
            />
          </label>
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

        <div className="studio-card rounded-2xl p-6">
          {result ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-center tabular-nums">
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-[var(--text-secondary)]">
                    Original
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                    {formatBytes(result.originalBytes)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-[var(--text-secondary)]">
                    Compressed
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-[var(--accent-primary)]">
                    {formatBytes(result.outputBytes)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] uppercase tracking-wide text-[var(--text-secondary)]">
                    Saved
                  </div>
                  <div className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                    {result.savedPercent}% ({result.pageCount} pages)
                  </div>
                </div>
              </div>

              {result.outputBytes >= result.originalBytes && (
                <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-200">
                  This PDF is already compact vector text/data, so rasterizing at{" "}
                  {dpi} DPI did not shrink it. Try 96 DPI or keep your original
                  file.
                </div>
              )}

              <button
                type="button"
                onClick={() => triggerBlobDownload(result.blob, result.filename)}
                className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Compressed PDF ({formatBytes(result.outputBytes)})
              </button>
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-[var(--text-secondary)]">
              {progress
                ? `Optimizing page ${progress.current} of ${progress.total} locally…`
                : "Select a PDF, choose a compression level, and click Compress PDF. Best for scanned documents, degrees, and certificates."}
            </div>
          )}
        </div>
      </div>

      <aside className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Compression Preset
        </h2>

        <div className="space-y-2">
          {(
            [
              {
                dpi: 96,
                q: 0.55,
                label: "Maximum Compression (96 DPI)",
                note: "Smallest file for strict 1 MB / 2 MB form limits",
              },
              {
                dpi: 130,
                q: 0.68,
                label: "Balanced Form Upload (130 DPI)",
                note: "Sharp readable scans at 50–80% lower file size",
              },
              {
                dpi: 170,
                q: 0.8,
                label: "High Clarity Print (170 DPI)",
                note: "Keeps crisp fine print on certificates",
              },
            ] satisfies { dpi: DpiPreset; q: number; label: string; note: string }[]
          ).map((preset) => (
            <button
              key={preset.dpi}
              type="button"
              aria-pressed={dpi === preset.dpi}
              onClick={() => {
                setDpi(preset.dpi);
                setQuality(preset.q);
              }}
              className={`w-full rounded-lg border p-3 text-left transition-colors ${
                dpi === preset.dpi
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              }`}
            >
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                {preset.label}
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                {preset.note}
              </div>
            </button>
          ))}
        </div>

        <label className="block text-xs">
          <div className="flex justify-between tabular-nums">
            <span className="font-semibold">JPEG Quality</span>
            <span>{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.4}
            max={0.9}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="mt-1 w-full accent-[var(--accent-primary)]"
          />
        </label>

        <button
          type="button"
          disabled={!file || isWorking}
          onClick={() => void handleCompress()}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
        >
          {isWorking ? "Compressing PDF…" : "Compress PDF Locally"}
        </button>
      </aside>

      {result && (
        <div className="lg:col-span-2">
          <MobileStickyDownloadBar
            filename={result.filename}
            sizeLabel={`${formatBytes(result.outputBytes)} (${result.savedPercent}% saved · ${result.pageCount} pages)`}
            buttonLabel="Download PDF"
            shareMessage={`I shrunk a ${result.pageCount}-page PDF to ${formatBytes(result.outputBytes)} locally in my browser with Docly:`}
            onDownload={() => triggerBlobDownload(result.blob, result.filename)}
          />
        </div>
      )}
    </div>
  );
}
