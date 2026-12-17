"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Copy,
  Download,
  FilePlus2,
  FileText,
  RotateCw,
  Scissors,
  Trash2,
  Upload,
} from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import {
  MAX_PDF_BATCH_FILES,
  validateImageUpload,
  validatePdfUpload,
} from "@/lib/media/file-security";
import {
  extractPdfPages,
  imagesToPdf,
  inspectPdfPageCount,
  mergePdfs,
  reorderAndRotatePdfPages,
  type PdfOutputResult,
  type PdfPageMode,
} from "@/lib/media/pdf-operations";

type PdfTab = "images-to-pdf" | "merge" | "extract" | "reorder";

interface ReorderPageItem {
  uid: string;
  pageNumber: number;
  rotateDeg: 0 | 90 | 180 | 270;
}

export function PdfToolkit() {
  const [activeTab, setActiveTab] = useState<PdfTab>("images-to-pdf");

  // Images -> PDF state
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<PdfPageMode>("a4");

  // Merge PDFs state
  const [mergeFiles, setMergeFiles] = useState<
    { file: File; pages: number }[]
  >([]);

  // Extract pages state
  const [extractFile, setExtractFile] = useState<{
    file: File;
    pages: number;
  } | null>(null);
  const [rangeInput, setRangeInput] = useState("1");

  // Reorder & rotate pages state
  const [reorderFile, setReorderFile] = useState<File | null>(null);
  const [reorderItems, setReorderItems] = useState<ReorderPageItem[]>([]);

  const [isWorking, setIsWorking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<PdfOutputResult | null>(null);

  const handleAddImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const incoming = Array.from(files);
    if (imageFiles.length + incoming.length > MAX_PDF_BATCH_FILES) {
      setError(`Maximum ${MAX_PDF_BATCH_FILES} images can be combined in one batch.`);
      return;
    }
    const accepted: File[] = [];
    for (const file of incoming) {
      const check = await validateImageUpload(file);
      if (!check.ok) {
        setError(check.message);
      } else {
        accepted.push(file);
      }
    }
    if (accepted.length > 0) {
      setImageFiles((prev) => [...prev, ...accepted]);
    }
  };

  const moveItem = <T,>(list: T[], index: number, delta: -1 | 1): T[] => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= list.length) {
      return list;
    }
    const copy = [...list];
    const [removed] = copy.splice(index, 1);
    if (removed !== undefined) {
      copy.splice(targetIdx, 0, removed);
    }
    return copy;
  };

  const handleImagesToPdf = async () => {
    setIsWorking(true);
    setError(null);
    setLastResult(null);
    try {
      const res = await imagesToPdf(imageFiles, pageMode);
      setLastResult(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to build PDF from images.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  const handleAddMergePdfs = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);
    const incoming = Array.from(files);
    if (mergeFiles.length + incoming.length > MAX_PDF_BATCH_FILES) {
      setError(`Maximum ${MAX_PDF_BATCH_FILES} PDFs can be merged in one batch.`);
      return;
    }
    const added: { file: File; pages: number }[] = [];
    for (const file of incoming) {
      const check = await validatePdfUpload(file);
      if (!check.ok) {
        setError(check.message);
        continue;
      }
      try {
        const pages = await inspectPdfPageCount(file);
        added.push({ file, pages });
      } catch {
        setError(`Could not read "${file.name}". Ensure it is a valid, non-encrypted PDF.`);
      }
    }
    if (added.length > 0) {
      setMergeFiles((prev) => [...prev, ...added]);
    }
  };

  const handleMerge = async () => {
    setIsWorking(true);
    setError(null);
    setLastResult(null);
    try {
      const res = await mergePdfs(mergeFiles.map((item) => item.file));
      setLastResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setIsWorking(false);
    }
  };

  const handleSelectExtractPdf = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLastResult(null);
    const check = await validatePdfUpload(file);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    try {
      const pages = await inspectPdfPageCount(file);
      setExtractFile({ file, pages });
      setRangeInput(pages > 1 ? `1-${Math.min(2, pages)}` : "1");
    } catch {
      setError(`Could not read "${file.name}". Ensure it is a valid PDF.`);
    }
  };

  const handleExtract = async () => {
    if (!extractFile) return;
    setIsWorking(true);
    setError(null);
    setLastResult(null);
    try {
      const res = await extractPdfPages(extractFile.file, rangeInput);
      setLastResult(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to extract PDF pages.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  const handleSelectReorderPdf = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setLastResult(null);
    const check = await validatePdfUpload(file);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    try {
      const pages = await inspectPdfPageCount(file);
      setReorderFile(file);
      setReorderItems(
        Array.from({ length: pages }, (_, i) => ({
          uid: `${Date.now()}-${i}`,
          pageNumber: i + 1,
          rotateDeg: 0,
        })),
      );
    } catch {
      setError(`Could not read "${file.name}". Ensure it is a valid PDF.`);
    }
  };

  const handleSaveReordered = async () => {
    if (!reorderFile || reorderItems.length === 0) return;
    setIsWorking(true);
    setError(null);
    setLastResult(null);
    try {
      const res = await reorderAndRotatePdfPages(
        reorderFile,
        reorderItems.map(({ pageNumber, rotateDeg }) => ({
          pageNumber,
          rotateDeg,
        })),
      );
      setLastResult(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to reorder PDF pages.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="PDF tool mode"
        className="studio-card inline-flex flex-wrap gap-1.5 rounded-2xl p-1"
      >
        {(
          [
            { id: "images-to-pdf", label: "Images to PDF" },
            { id: "merge", label: "Merge PDFs" },
            { id: "extract", label: "Split / Extract Pages" },
            { id: "reorder", label: "Reorder & Rotate Pages" },
          ] satisfies { id: PdfTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setError(null);
              setLastResult(null);
            }}
            className={`min-h-9 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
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

      {activeTab === "images-to-pdf" && (
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleAddImages(e.dataTransfer.files);
          }}
          className={`studio-card rounded-2xl transition-colors p-5 ${
            isDragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/35"
              : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Combine Photos / Scans into One PDF
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Drop JPEG, PNG, or WebP scans here (up to {MAX_PDF_BATCH_FILES} files), reorder, and save offline.
                </p>
              </div>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Add Images
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  void handleAddImages(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                { mode: "a4", label: "Fit on A4 Pages" },
                { mode: "fit", label: "Match Exact Image Size" },
              ] satisfies { mode: PdfPageMode; label: string }[]
            ).map((opt) => (
              <button
                key={opt.mode}
                type="button"
                onClick={() => setPageMode(opt.mode)}
                aria-pressed={pageMode === opt.mode}
                className={`min-h-8 rounded-lg border px-3 py-1 text-xs font-medium ${
                  pageMode === opt.mode
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {imageFiles.length > 0 && (
            <ul className="mt-4 space-y-2">
              {imageFiles.map((f, idx) => (
                <li
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    {idx + 1}. {f.name} ({formatBytes(f.size)})
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Move ${f.name} up`}
                      onClick={() => setImageFiles((p) => moveItem(p, idx, -1))}
                      className="rounded p-1 hover:bg-[var(--bg-surface)]"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${f.name} down`}
                      onClick={() => setImageFiles((p) => moveItem(p, idx, 1))}
                      className="rounded p-1 hover:bg-[var(--bg-surface)]"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${f.name}`}
                      onClick={() =>
                        setImageFiles((p) => p.filter((_, i) => i !== idx))
                      }
                      className="rounded p-1 text-red-500 hover:bg-[var(--bg-surface)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            disabled={imageFiles.length === 0 || isWorking}
            onClick={() => void handleImagesToPdf()}
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            {isWorking ? "Building PDF…" : `Create PDF (${imageFiles.length} pages)`}
          </button>
        </section>
      )}

      {activeTab === "merge" && (
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleAddMergePdfs(e.dataTransfer.files);
          }}
          className={`studio-card rounded-2xl transition-colors p-5 ${
            isDragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/35"
              : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Merge Multiple PDFs in Order
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  Drop CVs, transcripts, and certificates here (up to {MAX_PDF_BATCH_FILES} PDFs · 100 MB max each).
                </p>
              </div>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Add PDFs
              <input
                type="file"
                multiple
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  void handleAddMergePdfs(e.target.files);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          </div>

          {mergeFiles.length > 0 && (
            <ul className="mt-4 space-y-2">
              {mergeFiles.map((item, idx) => (
                <li
                  key={`${item.file.name}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium text-[var(--text-primary)]">
                    {idx + 1}. {item.file.name} · {item.pages} pages (
                    {formatBytes(item.file.size)})
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Move ${item.file.name} up`}
                      onClick={() => setMergeFiles((p) => moveItem(p, idx, -1))}
                      className="rounded p-1 hover:bg-[var(--bg-surface)]"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Move ${item.file.name} down`}
                      onClick={() => setMergeFiles((p) => moveItem(p, idx, 1))}
                      className="rounded p-1 hover:bg-[var(--bg-surface)]"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Remove ${item.file.name}`}
                      onClick={() =>
                        setMergeFiles((p) => p.filter((_, i) => i !== idx))
                      }
                      className="rounded p-1 text-red-500 hover:bg-[var(--bg-surface)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            disabled={mergeFiles.length < 2 || isWorking}
            onClick={() => void handleMerge()}
            className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            {isWorking
              ? "Merging…"
              : `Merge ${mergeFiles.length} PDFs`}
          </button>
        </section>
      )}

      {activeTab === "extract" && (
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleSelectExtractPdf(e.dataTransfer.files?.[0]);
          }}
          className={`studio-card rounded-2xl transition-colors p-5 ${
            isDragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/35"
              : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Extract Specific Pages from a PDF
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                  {extractFile
                    ? `${extractFile.file.name} (${extractFile.pages} total pages)`
                    : "Drop a PDF here and enter pages like 1-3, 5, odd, or even."}
                </p>
              </div>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
              <Scissors className="h-4 w-4" aria-hidden="true" />
              Select PDF
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  void handleSelectExtractPdf(e.target.files?.[0]);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          </div>

          {extractFile && (
            <div className="mt-4 max-w-sm space-y-3">
              <label className="block text-xs">
                <span className="font-semibold text-[var(--text-primary)]">
                  Pages to Extract (1–{extractFile.pages})
                </span>
                <input
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5, odd, even"
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                />
              </label>
              <button
                type="button"
                disabled={isWorking}
                onClick={() => void handleExtract()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
              >
                <Scissors className="h-4 w-4" aria-hidden="true" />
                {isWorking ? "Extracting…" : "Extract Selected Pages"}
              </button>
            </div>
          )}
        </section>
      )}

      {activeTab === "reorder" && (
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            void handleSelectReorderPdf(e.dataTransfer.files?.[0]);
          }}
          className={`studio-card rounded-2xl p-5 transition-colors ${
            isDragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/35"
              : ""
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Reorder, Rotate &amp; Duplicate PDF Pages
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                  {reorderFile
                    ? `${reorderFile.name} · ${reorderItems.length} page(s) in output`
                    : "Drop a PDF here to rearrange page order, rotate +90°, or drop pages."}
                </p>
              </div>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              {reorderFile ? "Change PDF" : "Select PDF"}
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => {
                  void handleSelectReorderPdf(e.target.files?.[0]);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          </div>

          {reorderItems.length > 0 && (
            <>
              <ul className="mt-4 space-y-2">
                {reorderItems.map((item, idx) => (
                  <li
                    key={item.uid}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs tabular-nums"
                  >
                    <span className="font-medium text-[var(--text-primary)]">
                      Output #{idx + 1} · Original Page {item.pageNumber}
                      {item.rotateDeg !== 0 && (
                        <span className="ml-2 rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-soft-text)]">
                          +{item.rotateDeg}°
                        </span>
                      )}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move original page ${item.pageNumber} up`}
                        onClick={() =>
                          setReorderItems((p) => moveItem(p, idx, -1))
                        }
                        className="rounded p-1.5 hover:bg-[var(--bg-surface)]"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move original page ${item.pageNumber} down`}
                        onClick={() =>
                          setReorderItems((p) => moveItem(p, idx, 1))
                        }
                        className="rounded p-1.5 hover:bg-[var(--bg-surface)]"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Rotate original page ${item.pageNumber} 90 degrees`}
                        onClick={() =>
                          setReorderItems((p) =>
                            p.map((entry, i) =>
                              i === idx
                                ? {
                                    ...entry,
                                    rotateDeg: ((entry.rotateDeg + 90) %
                                      360) as 0 | 90 | 180 | 270,
                                  }
                                : entry,
                            ),
                          )
                        }
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium hover:bg-[var(--bg-surface)]"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                        90°
                      </button>
                      <button
                        type="button"
                        aria-label={`Duplicate original page ${item.pageNumber}`}
                        onClick={() =>
                          setReorderItems((p) => {
                            const copy = [...p];
                            copy.splice(idx + 1, 0, {
                              ...item,
                              uid: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            });
                            return copy;
                          })
                        }
                        className="rounded p-1.5 hover:bg-[var(--bg-surface)]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove original page ${item.pageNumber}`}
                        onClick={() =>
                          setReorderItems((p) => p.filter((_, i) => i !== idx))
                        }
                        className="rounded p-1.5 text-red-500 hover:bg-[var(--bg-surface)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={reorderItems.length === 0 || isWorking}
                onClick={() => void handleSaveReordered()}
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                {isWorking
                  ? "Saving PDF…"
                  : `Save Reordered PDF (${reorderItems.length} pages)`}
              </button>
            </>
          )}
        </section>
      )}

      {lastResult && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--accent-primary)] bg-[var(--accent-soft)]/35 p-4">
          <div className="text-xs">
            <div className="font-semibold text-[var(--text-primary)]">
              Ready: {lastResult.filename}
            </div>
            <div className="text-[var(--text-secondary)] tabular-nums">
              {lastResult.pageCount} pages · {formatBytes(lastResult.outputBytes)}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              triggerBlobDownload(lastResult.blob, lastResult.filename)
            }
            className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download PDF
          </button>
        </div>
      )}
    </div>
  );
}
