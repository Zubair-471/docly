"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CreditCard, Download, Printer, Upload } from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import {
  renderCnicA4Sheet,
  type CnicExportFormat,
  type CnicPrintLayout,
  type CnicPrintResult,
} from "@/lib/media/cnic-print";
import { validateImageUpload } from "@/lib/media/file-security";
import { ObjectUrlRegistry } from "@/lib/object-url";
import { saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

export function CnicPrintTool() {
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const registryRef = useRef<ObjectUrlRegistry | null>(null);

  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [layout, setLayout] = useState<CnicPrintLayout>("stacked");
  const [exportFormat, setExportFormat] =
    useState<CnicExportFormat>("image/jpeg");
  const [watermarkEnabled, setWatermarkEnabled] = useState(true);
  const [watermarkText, setWatermarkText] = useState("FOR VERIFICATION ONLY");
  const [watermarkDate, setWatermarkDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [showCutGuides, setShowCutGuides] = useState(true);
  const [grayscale, setGrayscale] = useState(false);

  const combinedWatermark = watermarkEnabled
    ? [watermarkText.trim(), watermarkDate.trim()].filter(Boolean).join(" · ")
    : "";

  const [result, setResult] = useState<CnicPrintResult | null>(null);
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
    "cnic-print",
    {
      layout: "stacked" as CnicPrintLayout,
      exportFormat: "image/jpeg" as CnicExportFormat,
      grayscale: false,
    },
    (saved) => {
      if (
        saved.layout === "stacked" ||
        saved.layout === "side-by-side" ||
        saved.layout === "two-sets"
      ) {
        setLayout(saved.layout);
      }
      if (
        saved.exportFormat === "image/jpeg" ||
        saved.exportFormat === "application/pdf"
      ) {
        setExportFormat(saved.exportFormat);
      }
      if (typeof saved.grayscale === "boolean") {
        setGrayscale(saved.grayscale);
      }
    },
  );

  useEffect(() => {
    return () => {
      registryRef.current?.revokeAll();
    };
  }, []);

  useEffect(() => {
    saveToolPrefs("cnic-print", { layout, exportFormat, grayscale });
  }, [layout, exportFormat, grayscale]);

  const runRender = async (
    nextFront: File | null,
    nextBack: File | null,
    overrides?: Partial<{
      layout: CnicPrintLayout;
      exportFormat: CnicExportFormat;
      watermarkText: string;
      showCutGuides: boolean;
      grayscale: boolean;
    }>,
  ) => {
    if (!nextFront) return;
    setIsWorking(true);
    setError(null);
    const registry = getRegistry();

    try {
      const rendered = await renderCnicA4Sheet({
        frontFile: nextFront,
        backFile: nextBack,
        layout: overrides?.layout ?? layout,
        watermarkText:
          overrides?.watermarkText !== undefined
            ? overrides.watermarkText
            : combinedWatermark,
        showCutGuides: overrides?.showCutGuides ?? showCutGuides,
        grayscale: overrides?.grayscale ?? grayscale,
        exportFormat: overrides?.exportFormat ?? exportFormat,
      });

      const nextUrl = registry.create(rendered.previewBlob);
      if (previewUrl) registry.revoke(previewUrl);
      setResult(rendered);
      setPreviewUrl(nextUrl);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to build CNIC A4 print layout.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  useEffect(() => {
    if (!frontFile) return;
    const timer = window.setTimeout(() => {
      void runRender(frontFile, backFile, { watermarkText: combinedWatermark });
    }, 250);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce live watermark typing only
  }, [combinedWatermark]);

  const handleSelectSide = async (side: "front" | "back", file?: File) => {
    if (!file) return;
    setError(null);
    const check = await validateImageUpload(file);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    if (side === "front") {
      setFrontFile(file);
      await runRender(file, backFile);
    } else {
      setBackFile(file);
      if (frontFile) {
        await runRender(frontFile, file);
      }
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          {(["front", "back"] as const).map((side) => {
            const file = side === "front" ? frontFile : backFile;
            const ref = side === "front" ? frontInputRef : backInputRef;
            return (
              <div
                key={side}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void handleSelectSide(side, e.dataTransfer.files?.[0]);
                }}
                className="studio-card flex flex-col justify-between gap-3 rounded-2xl p-4"
              >
                <input
                  ref={ref}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  aria-label={`Upload CNIC ${side} photo`}
                  onChange={(e) => {
                    void handleSelectSide(side, e.target.files?.[0]);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-link)]">
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                      {side === "front"
                        ? "1. Card Front Side"
                        : "2. Card Back Side (Optional)"}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                      {file
                        ? `${file.name} (${formatBytes(file.size)})`
                        : "Drop photo or click Upload"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => ref.current?.click()}
                  className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  {file ? `Change ${side}` : `Upload ${side}`}
                </button>
              </div>
            );
          })}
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

        <div className="studio-card flex flex-col items-center justify-center rounded-2xl p-5">
          <div className="mb-3 flex w-full items-center justify-between text-xs">
            <span className="font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              300 DPI A4 Sheet Preview
            </span>
            {result && (
              <span className="text-[var(--text-secondary)] tabular-nums">
                {result.width} × {result.height} px ·{" "}
                {formatBytes(result.blob.size)}
              </span>
            )}
          </div>

          {result && previewUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob: A4 CNIC preview */}
              <img
                src={previewUrl}
                alt="CNIC front and back aligned on printable A4 page"
                className="max-h-[420px] rounded-lg border border-[var(--border-subtle)] object-contain shadow-sm"
              />
              <button
                type="button"
                disabled={isWorking}
                onClick={() => triggerBlobDownload(result.blob, result.filename)}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download Printable{" "}
                {exportFormat === "application/pdf" ? "PDF" : "A4 Image"}
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center py-16 text-center">
              <Printer
                className="h-8 w-8 text-[var(--text-secondary)]"
                aria-hidden="true"
              />
              <p className="mt-2 max-w-xs text-xs text-[var(--text-secondary)]">
                Upload CNIC or ID card front and back photos to generate an exact
                real-size (85.6 × 54 mm) A4 page.
              </p>
            </div>
          )}
        </div>
      </div>

      <aside className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Layout &amp; Privacy Options
        </h2>

        <div>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            A4 Arrangement
          </span>
          <div className="mt-2 space-y-2">
            {(
              [
                {
                  id: "stacked",
                  label: "Stacked (Front over Back)",
                  note: "Best for bank & university forms",
                },
                {
                  id: "side-by-side",
                  label: "Side by Side (2 Columns)",
                  note: "Fits neatly at top of A4 sheet",
                },
                {
                  id: "two-sets",
                  label: "2 Sets (4 Cards on 1 Page)",
                  note: "Save paper at photostat shops",
                },
              ] satisfies { id: CnicPrintLayout; label: string; note: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={layout === opt.id}
                onClick={() => {
                  setLayout(opt.id);
                  void runRender(frontFile, backFile, { layout: opt.id });
                }}
                className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                  layout === opt.id
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                }`}
              >
                <div className="text-xs font-semibold text-[var(--text-primary)]">
                  {opt.label}
                </div>
                <div className="text-[11px] text-[var(--text-secondary)]">
                  {opt.note}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Export File Format
          </span>
          <div className="mt-1.5 flex gap-2">
            {(
              [
                { f: "image/jpeg", label: "A4 JPG Image" },
                { f: "application/pdf", label: "A4 PDF" },
              ] satisfies { f: CnicExportFormat; label: string }[]
            ).map((item) => (
              <button
                key={item.f}
                type="button"
                aria-pressed={exportFormat === item.f}
                onClick={() => {
                  setExportFormat(item.f);
                  void runRender(frontFile, backFile, { exportFormat: item.f });
                }}
                className={`min-h-9 flex-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  exportFormat === item.f
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55 p-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <input
              type="checkbox"
              checked={watermarkEnabled}
              onChange={(e) => setWatermarkEnabled(e.target.checked)}
              className="accent-[var(--accent-primary)]"
            />
            <span>Add privacy watermark (upper corner)</span>
          </label>
          {watermarkEnabled && (
            <div className="space-y-2">
              <label className="block text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Purpose Text
                </span>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  placeholder="e.g. FOR SIM VERIFICATION ONLY"
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </label>
              <label className="block text-xs">
                <span className="font-medium text-[var(--text-secondary)]">
                  Date
                </span>
                <input
                  type="date"
                  value={watermarkDate}
                  onChange={(e) => setWatermarkDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)]"
                />
              </label>
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={grayscale}
            onChange={(e) => {
              const checked = e.target.checked;
              setGrayscale(checked);
              void runRender(frontFile, backFile, { grayscale: checked });
            }}
            className="accent-[var(--accent-primary)]"
          />
          <span>Black &amp; white (grayscale) print</span>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--text-primary)]">
          <input
            type="checkbox"
            checked={showCutGuides}
            onChange={(e) => {
              const checked = e.target.checked;
              setShowCutGuides(checked);
              void runRender(frontFile, backFile, { showCutGuides: checked });
            }}
            className="accent-[var(--accent-primary)]"
          />
          <span>Show dashed scissors cut guides</span>
        </label>

        <button
          type="button"
          disabled={!frontFile || isWorking}
          onClick={() => void runRender(frontFile, backFile)}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
        >
          {isWorking ? "Rendering A4…" : "Refresh A4 Preview"}
        </button>
      </aside>

      {result && (
        <div className="lg:col-span-2">
          <MobileStickyDownloadBar
            filename={result.filename}
            sizeLabel={`${result.width} × ${result.height} px · ${formatBytes(result.blob.size)}`}
            buttonLabel={
              exportFormat === "application/pdf"
                ? "Download CNIC PDF"
                : "Download CNIC A4"
            }
            shareMessage="Format CNIC front & back at exact 85.6 × 54 mm size on A4 without uploading your ID card:"
            onDownload={() => triggerBlobDownload(result.blob, result.filename)}
          />
        </div>
      )}
    </div>
  );
}
