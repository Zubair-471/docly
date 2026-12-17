"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";
import {
  AlertCircle,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  PenTool,
  RotateCw,
  Square,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import { canvasToBlob } from "@/lib/media/canvas-utils";
import {
  validateImageUpload,
  validatePdfUpload,
} from "@/lib/media/file-security";
import {
  exportEditedPdf,
  normalizeWinAnsiText,
  type PdfAnnotationItem,
  type PdfAnnotationType,
} from "@/lib/media/pdf-editor";
import {
  closePdfDocument,
  openPdfDocument,
  renderPdfPageToCanvas,
} from "@/lib/media/pdfjs-client";
import { ObjectUrlRegistry } from "@/lib/object-url";
import { formatFriendlyDocError } from "@/lib/tool-storage";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

export function PdfEditorTool() {
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLCanvasElement>(null);
  const sigDrawRef = useRef<HTMLCanvasElement>(null);
  const sigDrawingRef = useRef(false);
  const pdfProxyRef = useRef<PDFDocumentProxy | null>(null);
  const registryRef = useRef<ObjectUrlRegistry | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0); // 0-based

  const [activeTool, setActiveTool] = useState<PdfAnnotationType>("text");
  const [textDraft, setTextDraft] = useState("Approved");
  const [fontSize, setFontSize] = useState(14);
  const [colorHex, setColorHex] = useState("#0f172a");
  const [redactColor, setRedactColor] = useState("#ffffff");

  // Signature stamp buffer & per-annotation preview URLs
  const [hasDrawnSig, setHasDrawnSig] = useState(false);
  const [sigStamp, setSigStamp] = useState<{
    bytes: Uint8Array;
    mime: "image/png" | "image/jpeg";
    previewUrl: string;
  } | null>(null);
  const [sigPreviewByAnnId, setSigPreviewByAnnId] = useState<
    Record<string, string>
  >({});

  const [annotations, setAnnotations] = useState<PdfAnnotationItem[]>([]);
  const [rotations, setRotations] = useState<Record<number, 0 | 90 | 180 | 270>>(
    {},
  );
  const [deletedPages, setDeletedPages] = useState<Set<number>>(new Set());

  const [exportResult, setExportResult] = useState<{
    blob: Blob;
    filename: string;
    pageCount: number;
    outputBytes: number;
  } | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getRegistry = () => {
    if (!registryRef.current) {
      registryRef.current = new ObjectUrlRegistry();
    }
    return registryRef.current;
  };

  useEffect(() => {
    return () => {
      void closePdfDocument(pdfProxyRef.current);
      registryRef.current?.revokeAll();
    };
  }, []);

  // Re-render current page preview canvas whenever file, currentPage, or rotation changes.
  const currentRot = rotations[currentPage] ?? 0;

  useEffect(() => {
    let cancelled = false;
    const renderPreview = async () => {
      const proxy = pdfProxyRef.current;
      const targetCanvas = canvasHostRef.current;
      if (!proxy || !targetCanvas || pageCount === 0) return;

      const rendered = await renderPdfPageToCanvas(
        proxy,
        currentPage + 1,
        115,
        currentRot,
      );
      if (cancelled) {
        rendered.width = 0;
        rendered.height = 0;
        return;
      }
      targetCanvas.width = rendered.width;
      targetCanvas.height = rendered.height;
      const ctx = targetCanvas.getContext("2d");
      ctx?.drawImage(rendered, 0, 0);
      rendered.width = 0;
      rendered.height = 0;
    };
    void renderPreview();
    return () => {
      cancelled = true;
    };
  }, [file, currentPage, pageCount, currentRot]);

  const handleSelectPdf = async (selected?: File) => {
    if (!selected) return;
    setError(null);
    setExportResult(null);
    const check = await validatePdfUpload(selected);
    if (!check.ok) {
      setError(check.message);
      return;
    }

    try {
      await closePdfDocument(pdfProxyRef.current);
      const proxy = await openPdfDocument(selected);
      pdfProxyRef.current = proxy;
      setFile(selected);
      setPageCount(proxy.numPages);
      setCurrentPage(0);
      setAnnotations([]);
      setRotations({});
      setDeletedPages(new Set());
    } catch {
      setError(`Could not open "${selected.name}". Make sure it is not password-encrypted.`);
    }
  };

  const handleSelectSignatureStamp = async (imgFile?: File) => {
    if (!imgFile) return;
    setError(null);
    const check = await validateImageUpload(imgFile);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    if (check.mimeType === "image/webp") {
      setError("Please upload a PNG or JPEG signature image for PDF embedding.");
      return;
    }
    const bytes = new Uint8Array(await imgFile.arrayBuffer());
    const registry = getRegistry();
    const url = registry.create(imgFile);
    setSigStamp({ bytes, mime: check.mimeType, previewUrl: url });
    setActiveTool("signature");
  };

  const getSigPadPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = sigDrawRef.current;
    if (!c) return { x: 0, y: 0 };
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * c.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * c.height,
    };
  };

  const handleUseDrawnSignature = async () => {
    const c = sigDrawRef.current;
    if (!c || !hasDrawnSig) {
      setError("Draw your signature in the pad before applying it.");
      return;
    }
    setError(null);
    const pngBlob = await canvasToBlob(c, "image/png");
    const bytes = new Uint8Array(await pngBlob.arrayBuffer());
    const url = getRegistry().create(pngBlob);
    setSigStamp({ bytes, mime: "image/png", previewUrl: url });
    setActiveTool("signature");
  };

  const handleClearDrawnSignature = () => {
    const c = sigDrawRef.current;
    if (!c) return;
    c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setHasDrawnSig(false);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!file || deletedPages.has(currentPage)) return;
    const box = previewWrapRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const xPct = Math.max(0.02, Math.min(0.95, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const yPct = Math.max(0.02, Math.min(0.95, (e.clientY - rect.top) / Math.max(1, rect.height)));

    let normalizedText: string | undefined;
    if (activeTool === "text") {
      if (!textDraft.trim()) {
        setError("Enter text in the sidebar before clicking to place it.");
        return;
      }
      normalizedText = normalizeWinAnsiText(textDraft);
      if (!normalizedText) {
        setError(
          "Standard PDF text supports English letters, numbers, and common symbols (e.g. Rs.). Non-Latin scripts like Urdu cannot be placed as text annotations — use Draw Signature/Stamp instead.",
        );
        return;
      }
    }
    if (activeTool === "signature" && !sigStamp) {
      setError("Draw or upload a signature in the sidebar before clicking the page.");
      return;
    }

    setError(null);
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const item: PdfAnnotationItem = {
      id,
      pageIndex: currentPage,
      type: activeTool,
      xPct,
      yPct,
      text: activeTool === "text" ? normalizedText : undefined,
      fontSize,
      colorHex: activeTool === "redact" ? redactColor : colorHex,
      widthPct: activeTool === "signature" ? 0.22 : activeTool === "redact" ? 0.2 : undefined,
      heightPct: activeTool === "signature" ? 0.08 : activeTool === "redact" ? 0.04 : undefined,
      imageBytes: activeTool === "signature" ? sigStamp?.bytes : undefined,
      imageMime: activeTool === "signature" ? sigStamp?.mime : undefined,
    };
    if (activeTool === "signature" && sigStamp) {
      setSigPreviewByAnnId((prev) => ({ ...prev, [id]: sigStamp.previewUrl }));
    }
    setAnnotations((prev) => [...prev, item]);
    setExportResult(null);
  };

  const handleExport = async () => {
    if (!file) return;
    setIsExporting(true);
    setError(null);
    try {
      const res = await exportEditedPdf({
        file,
        annotations,
        rotationsByPage: rotations,
        deletedPages,
      });
      setExportResult(res);
    } catch (err) {
      setError(formatFriendlyDocError(err, "pdf"));
    } finally {
      setIsExporting(false);
    }
  };

  const currentPageAnnotations = annotations.filter(
    (a) => a.pageIndex === currentPage,
  );
  const isCurrentDeleted = deletedPages.has(currentPage);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-4">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void handleSelectPdf(e.dataTransfer.files?.[0]);
          }}
          className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
        >
          <div className="flex items-start gap-3">
            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-primary)] sm:inline-flex">
              <Upload className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                {file ? file.name : "1. Open PDF to Edit, Sign & Annotate"}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                {file
                  ? `${pageCount} pages · ${formatBytes(file.size)} · Click directly on page to place tool`
                  : "Drop any PDF here (up to 100 MB). Edits stay 100% on your device."}
              </p>
            </div>
          </div>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
            <Upload className="h-4 w-4" aria-hidden="true" />
            {file ? "Change PDF" : "Open PDF"}
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                void handleSelectPdf(e.target.files?.[0]);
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

        {file ? (
          <div className="studio-card space-y-3 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 text-xs">
              <div className="flex items-center gap-1.5 tabular-nums">
                <button
                  type="button"
                  disabled={currentPage <= 0}
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  aria-label="Previous page"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="px-2 font-semibold">
                  Page {currentPage + 1} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= pageCount - 1}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(pageCount - 1, p + 1))
                  }
                  aria-label="Next page"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = ((currentRot + 90) % 360) as 0 | 90 | 180 | 270;
                    setRotations((prev) => ({ ...prev, [currentPage]: next }));
                    setExportResult(null);
                  }}
                  className="inline-flex min-h-8 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium hover:border-[var(--accent-primary)]"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Rotate ({currentRot}°)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeletedPages((prev) => {
                      const next = new Set(prev);
                      if (next.has(currentPage)) {
                        next.delete(currentPage);
                      } else {
                        next.add(currentPage);
                      }
                      return next;
                    });
                    setExportResult(null);
                  }}
                  className={`inline-flex min-h-8 items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium ${
                    isCurrentDeleted
                      ? "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-red-600 dark:text-red-400"
                  }`}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {isCurrentDeleted ? "Restore Page" : "Delete Page"}
                </button>
                <button
                  type="button"
                  disabled={annotations.length === 0}
                  onClick={() =>
                    setAnnotations((prev) => prev.slice(0, -1))
                  }
                  className="inline-flex min-h-8 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium disabled:opacity-40"
                >
                  <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Undo
                </button>
              </div>
            </div>

            <div className="flex justify-center overflow-auto rounded-lg bg-[var(--bg-elevated)] p-3">
              <div
                ref={previewWrapRef}
                onClick={handleCanvasClick}
                className={`relative inline-block cursor-crosshair select-none border border-[var(--border-subtle)] bg-white shadow-sm ${
                  isCurrentDeleted ? "opacity-35 grayscale" : ""
                }`}
              >
                <canvas
                  ref={canvasHostRef}
                  className="block max-h-[620px] max-w-full"
                />

                {currentPageAnnotations.map((ann) => {
                  const sigImgUrl = sigPreviewByAnnId[ann.id] ?? sigStamp?.previewUrl;
                  return (
                    <div
                      key={ann.id}
                      style={{
                        left: `${ann.xPct * 100}%`,
                        top: `${ann.yPct * 100}%`,
                        width: ann.widthPct ? `${ann.widthPct * 100}%` : undefined,
                        height: ann.heightPct
                          ? `${ann.heightPct * 100}%`
                          : undefined,
                        color: ann.colorHex,
                      }}
                      className="group pointer-events-auto absolute font-bold leading-none"
                    >
                      <button
                        type="button"
                        aria-label={`Remove ${ann.type} annotation`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setAnnotations((prev) =>
                            prev.filter((item) => item.id !== ann.id),
                          );
                          setExportResult(null);
                        }}
                        className="absolute -top-2.5 -right-2.5 z-10 hidden h-5 w-5 items-center justify-center rounded-full bg-red-600 text-white shadow-sm group-hover:inline-flex hover:bg-red-700"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>

                      {ann.type === "redact" ? (
                        <div
                          className="h-full w-full border border-dashed border-slate-400"
                          style={{ backgroundColor: ann.colorHex }}
                        />
                      ) : ann.type === "signature" && sigImgUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element -- local blob: signature overlay */
                        <img
                          src={sigImgUrl}
                          alt="Placed signature"
                          draggable={false}
                          className="h-full w-full object-contain"
                        />
                      ) : ann.type === "check" ? (
                        <span className="text-lg">✓</span>
                      ) : ann.type === "cross" ? (
                        <span className="text-lg">✗</span>
                      ) : (
                        <span
                          style={{
                            fontSize: `${Math.max(10, (ann.fontSize ?? 14) * 0.9)}px`,
                          }}
                        >
                          {ann.text}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {exportResult && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-soft)]/30 p-3.5 text-xs">
                <div className="tabular-nums">
                  <div className="font-semibold text-[var(--text-primary)]">
                    Export Ready: {exportResult.filename}
                  </div>
                  <div className="text-[var(--text-secondary)]">
                    {exportResult.pageCount} pages ·{" "}
                    {formatBytes(exportResult.outputBytes)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    triggerBlobDownload(exportResult.blob, exportResult.filename)
                  }
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Edited PDF
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="studio-card rounded-2xl py-20 text-center text-xs text-[var(--text-secondary)]">
            Open any PDF to edit text, place your signature stamp, tick checkboxes,
            whiteout sensitive numbers, rotate, or delete pages.
          </div>
        )}
      </div>

      <aside className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Editor Tools (Click Page to Place)
        </h2>

        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: "text", label: "Add Text", Icon: Type },
              { id: "signature", label: "Sign / Stamp", Icon: PenTool },
              { id: "check", label: "Tick (✓)", Icon: CheckSquare },
              { id: "cross", label: "Cross (✗)", Icon: Eraser },
              { id: "redact", label: "Whiteout / Redact", Icon: Square },
            ] satisfies { id: PdfAnnotationType; label: string; Icon: typeof Type }[]
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={activeTool === id}
              onClick={() => setActiveTool(id)}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                activeTool === id
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {activeTool === "text" && (
          <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
            <label className="block">
              <span className="font-semibold">Text to Stamp</span>
              <input
                type="text"
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs"
              />
            </label>
            <label className="block">
              <div className="flex justify-between tabular-nums">
                <span className="font-semibold">Font Size</span>
                <span>{fontSize} pt</span>
              </div>
              <input
                type="range"
                min={10}
                max={28}
                step={2}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-primary)]"
              />
            </label>
          </div>
        )}

        {activeTool === "signature" && (
          <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[var(--text-primary)]">
                Draw Signature Here
              </span>
              <button
                type="button"
                onClick={handleClearDrawnSignature}
                className="rounded px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
              >
                Clear
              </button>
            </div>
            <canvas
              ref={sigDrawRef}
              width={320}
              height={110}
              aria-label="Inline signature drawing pad"
              onPointerDown={(e) => {
                const c = sigDrawRef.current;
                const ctx = c?.getContext("2d");
                if (!c || !ctx) return;
                c.setPointerCapture(e.pointerId);
                sigDrawingRef.current = true;
                const { x, y } = getSigPadPos(e);
                ctx.beginPath();
                ctx.moveTo(x, y);
                ctx.lineWidth = 4;
                ctx.lineCap = "round";
                ctx.lineJoin = "round";
                ctx.strokeStyle = colorHex;
                setHasDrawnSig(true);
              }}
              onPointerMove={(e) => {
                if (!sigDrawingRef.current) return;
                const ctx = sigDrawRef.current?.getContext("2d");
                if (!ctx) return;
                const { x, y } = getSigPadPos(e);
                ctx.lineTo(x, y);
                ctx.stroke();
              }}
              onPointerUp={() => {
                sigDrawingRef.current = false;
              }}
              className="h-24 w-full touch-none cursor-crosshair rounded-md border border-dashed border-[var(--border-strong)] bg-white"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleUseDrawnSignature()}
                className="inline-flex min-h-8 flex-1 items-center justify-center rounded-md bg-[var(--accent-primary)] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                Use Drawn Signature
              </button>
              <label className="inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Upload PNG/JPG
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => {
                    void handleSelectSignatureStamp(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                  className="sr-only"
                />
              </label>
            </div>
            {sigStamp && (
              <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-white px-2.5 py-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- local blob: active signature */}
                <img
                  src={sigStamp.previewUrl}
                  alt="Active signature stamp"
                  className="h-7 max-w-[130px] object-contain"
                />
                <span className="text-[10px] font-semibold text-emerald-700">
                  Ready · Click PDF
                </span>
              </div>
            )}
          </div>
        )}

        {activeTool === "redact" ? (
          <div className="flex gap-2 text-xs">
            <button
              type="button"
              aria-pressed={redactColor === "#ffffff"}
              onClick={() => setRedactColor("#ffffff")}
              className={`min-h-8 flex-1 rounded-lg border ${
                redactColor === "#ffffff"
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 font-semibold"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              }`}
            >
              Whiteout Box
            </button>
            <button
              type="button"
              aria-pressed={redactColor === "#0f172a"}
              onClick={() => setRedactColor("#0f172a")}
              className={`min-h-8 flex-1 rounded-lg border ${
                redactColor === "#0f172a"
                  ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50 font-semibold"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
              }`}
            >
              Black Redact Box
            </button>
          </div>
        ) : (
          <div>
            <span className="text-xs font-semibold">Ink Color</span>
            <div className="mt-1.5 flex gap-2">
              {[
                { hex: "#0f172a", label: "Black" },
                { hex: "#1d4ed8", label: "Blue" },
                { hex: "#dc2626", label: "Red" },
              ].map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  aria-pressed={colorHex === c.hex}
                  onClick={() => setColorHex(c.hex)}
                  className={`min-h-8 flex-1 rounded-lg border text-xs font-medium ${
                    colorHex === c.hex
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-lg bg-[var(--bg-elevated)] p-3 text-[11px] text-[var(--text-secondary)] tabular-nums">
          Placed annotations: <strong>{annotations.length}</strong> · Deleted
          pages: <strong>{deletedPages.size}</strong>
        </div>

        <button
          type="button"
          disabled={!file || isExporting}
          onClick={() => void handleExport()}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          {isExporting ? "Exporting PDF…" : "Export Edited PDF"}
        </button>
      </aside>

      {exportResult && (
        <div className="lg:col-span-2">
          <MobileStickyDownloadBar
            filename={exportResult.filename}
            sizeLabel={`${exportResult.pageCount} pages · ${formatBytes(exportResult.outputBytes)}`}
            buttonLabel="Download Edited PDF"
            shareMessage="Edit, sign, redact, and rotate PDFs privately in your browser with Docly:"
            onDownload={() =>
              triggerBlobDownload(exportResult.blob, exportResult.filename)
            }
          />
        </div>
      )}
    </div>
  );
}
