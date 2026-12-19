"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Download,
  FileText,
  Image as ImageIcon,
  RefreshCw,
  Upload,
} from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import {
  convertImageFormat,
  convertPdfToImages,
  convertPdfToTextOrMarkdown,
  convertPdfToWordDocx,
  convertTextToWordDocx,
  convertWordDocxFile,
  renderTextToPdfBlob,
  validateDocxUpload,
  type ConvertedOutputItem,
  type ImageTargetFormat,
  type PdfToWordMode,
} from "@/lib/media/doc-converter";
import {
  validateImageUpload,
  validatePdfUpload,
} from "@/lib/media/file-security";
import {
  getOcrDownloadSizeEstimate,
  MAX_OCR_PAGES,
  type OcrLanguage,
} from "@/lib/media/pdf-ocr";
import { formatFriendlyDocError } from "@/lib/tool-storage";
import { CopySummaryButton } from "./CopySummaryButton";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

type ConverterTab =
  | "pdf-to-word"
  | "pdf-to-images"
  | "word-to-pdf"
  | "text-to-docs"
  | "image-convert";

export function DocumentConverterTool() {
  const [tab, setTab] = useState<ConverterTab>("pdf-to-word");

  // PDF -> Word / Text / Markdown
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfWordMode, setPdfWordMode] = useState<PdfToWordMode | "ocr">(
    "editable-text",
  );
  const [ocrLanguage, setOcrLanguage] = useState<OcrLanguage>("eng");
  const [ocrDpi, setOcrDpi] = useState(200);
  const [advancedLayout, setAdvancedLayout] = useState(false);
  const ocrAbortRef = useRef<AbortController | null>(null);
  const [ocrStatusLabel, setOcrStatusLabel] = useState<string | null>(null);
  const [pdfTarget, setPdfTarget] = useState<"docx" | "txt" | "md">("docx");

  // PDF -> Images
  const [pdfImgFormat, setPdfImgFormat] =
    useState<"image/jpeg" | "image/png">("image/jpeg");
  const [pdfImgDpi, setPdfImgDpi] = useState(150);

  // Word (.docx) -> PDF / HTML / TXT
  const [docxFile, setDocxFile] = useState<File | null>(null);
  const [wordTarget, setWordTarget] = useState<"pdf" | "html" | "txt">("pdf");

  // Text / Markdown -> PDF / Word
  const [plainTitle, setPlainTitle] = useState("application-letter");
  const [plainBody, setPlainBody] = useState("");
  const [textTarget, setTextTarget] = useState<"pdf" | "docx">("pdf");

  // Image converter
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imgTarget, setImgTarget] = useState<ImageTargetFormat>("image/jpeg");

  const [outputs, setOutputs] = useState<ConvertedOutputItem[]>([]);
  const [wordPreviewHtml, setWordPreviewHtml] = useState<string | null>(null);
  const [extractedTextPreview, setExtractedTextPreview] = useState<
    string | null
  >(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [qualityReasons, setQualityReasons] = useState<string[]>([]);
  const [progress, setProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetOutputs = () => {
    setOutputs([]);
    setWordPreviewHtml(null);
    setExtractedTextPreview(null);
    setStatusNote(null);
    setError(null);
  };

  const handleSelectPdf = async (file?: File) => {
    if (!file) return;
    resetOutputs();
    const check = await validatePdfUpload(file);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setPdfFile(file);
  };

  const handleRunPdfToDoc = async () => {
    if (!pdfFile) return;
    setIsWorking(true);
    resetOutputs();
    try {
      if (pdfTarget === "docx" && pdfWordMode === "ocr") {
        const controller = new AbortController();
        ocrAbortRef.current = controller;
        setOcrStatusLabel("Starting OCR worker…");
        const { convertPdfWithOcrToDocx } = await import("@/lib/media/pdf-ocr");
        const res = await convertPdfWithOcrToDocx({
          file: pdfFile,
          language: ocrLanguage,
          dpi: ocrDpi,
          signal: controller.signal,
          onProgress: (info) => {
            setProgress({ current: info.current, total: info.total });
            setOcrStatusLabel(info.status);
          },
        });
        setOutputs([res]);
        setExtractedTextPreview(res.recognizedText);
        setStatusNote(
          `OCR completed for ${res.pageCount} page(s) (${res.extractedChars.toLocaleString()} characters recognized locally).`,
        );
      } else if (pdfTarget === "docx") {
        const res = await convertPdfToWordDocx(
          pdfFile,
          pdfWordMode as PdfToWordMode,
          (current, total) => setProgress({ current, total }),
        );
        setOutputs([res]);
        setQualityReasons(
          res.qualityReport?.shouldSuggestScanned
            ? res.qualityReport.reasons
            : [],
        );
        setStatusNote(
          pdfWordMode === "editable-text" && res.extractedChars === 0
            ? `Converted ${res.pageCount} pages, but no selectable text was found (likely a scanned PDF). Switch to "Scanned Pages" mode for scanned PDFs.`
            : `Converted ${res.pageCount} pages into Word (.docx) locally.`,
        );
      } else {
        const res = await convertPdfToTextOrMarkdown(pdfFile, pdfTarget);
        setOutputs([res]);
        setExtractedTextPreview(res.textContent);
        setStatusNote(
          `Extracted text from ${res.pageCount} pages (${res.textContent.length.toLocaleString()} characters).`,
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Conversion failed.");
    } finally {
      ocrAbortRef.current = null;
      setOcrStatusLabel(null);
      setIsWorking(false);
      setProgress(null);
    }
  };

  const handleRunPdfToImages = async () => {
    if (!pdfFile) return;
    setIsWorking(true);
    resetOutputs();
    try {
      const items = await convertPdfToImages(
        pdfFile,
        pdfImgFormat,
        pdfImgDpi,
        (current, total) => setProgress({ current, total }),
      );
      setOutputs(items);
      setStatusNote(`Rendered ${items.length} page image(s) at ${pdfImgDpi} DPI.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to convert PDF pages.",
      );
    } finally {
      ocrAbortRef.current = null;
      setOcrStatusLabel(null);
      setIsWorking(false);
      setProgress(null);
    }
  };

  const handleRunWordConvert = async () => {
    if (!docxFile) return;
    setIsWorking(true);
    resetOutputs();
    try {
      const item = await convertWordDocxFile(docxFile, wordTarget);
      setOutputs([item]);
      if (item.previewHtml) {
        setWordPreviewHtml(item.previewHtml);
      }
      setStatusNote(
        `Converted "${docxFile.name}" locally (${item.label}).`,
      );
    } catch (err) {
      setError(formatFriendlyDocError(err, "docx"));
    } finally {
      setIsWorking(false);
    }
  };

  const handleSelectDocx = async (file?: File) => {
    if (!file) return;
    resetOutputs();
    try {
      await validateDocxUpload(file);
      setDocxFile(file);
    } catch (err) {
      setError(formatFriendlyDocError(err, "docx"));
    }
  };

  const handleRunTextConvert = async () => {
    setIsWorking(true);
    resetOutputs();
    try {
      const item =
        textTarget === "pdf"
          ? await renderTextToPdfBlob(plainBody, plainTitle)
          : await convertTextToWordDocx(plainBody, plainTitle);
      setOutputs([item]);
      setStatusNote(`Created ${item.filename} (${formatBytes(item.outputBytes)}).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Text conversion failed.");
    } finally {
      setIsWorking(false);
    }
  };

  const handleAddImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    resetOutputs();
    const valid: File[] = [];
    for (const f of Array.from(files).slice(0, 20)) {
      const check = await validateImageUpload(f);
      if (!check.ok) {
        setError(check.message);
      } else {
        valid.push(f);
      }
    }
    if (valid.length > 0) setImageFiles(valid);
  };

  const handleRunImageConvert = async () => {
    if (imageFiles.length === 0) return;
    setIsWorking(true);
    resetOutputs();
    try {
      const converted: ConvertedOutputItem[] = [];
      let fallbackNote: string | undefined;
      for (const f of imageFiles) {
        const out = await convertImageFormat(f, imgTarget);
        if (!fallbackNote && out.fallbackNote) {
          fallbackNote = out.fallbackNote;
        }
        converted.push(out);
      }
      setOutputs(converted);
      setStatusNote(
        fallbackNote
          ? `Converted ${converted.length} image(s) locally. Note: ${fallbackNote}`
          : `Converted ${converted.length} image(s) locally.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image conversion failed.");
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Document converter mode"
        className="studio-card inline-flex flex-wrap gap-1.5 rounded-2xl p-1"
      >
        {(
          [
            { id: "pdf-to-word", label: "PDF to Word / Text" },
            { id: "pdf-to-images", label: "PDF to JPG / PNG" },
            { id: "word-to-pdf", label: "Word (.docx) to PDF / HTML" },
            { id: "text-to-docs", label: "Text / Notes to PDF & Word" },
            { id: "image-convert", label: "JPG ↔ PNG ↔ WebP" },
          ] satisfies { id: ConverterTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              resetOutputs();
            }}
            className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              tab === t.id
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {t.label}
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

      {(tab === "pdf-to-word" || tab === "pdf-to-images") && (
        <section className="studio-card space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--accent-link)] sm:inline-flex">
                <Upload className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  {tab === "pdf-to-word"
                    ? "Convert PDF to Editable Word (.docx), Text, or Markdown"
                    : "Export Every PDF Page to JPG or PNG Images"}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                  {pdfFile
                    ? `${pdfFile.name} (${formatBytes(pdfFile.size)})`
                    : "Select a PDF document (100% browser-local conversion)."}
                </p>
              </div>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
              <FileText className="h-4 w-4" aria-hidden="true" />
              {pdfFile ? "Change PDF" : "Select PDF"}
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

          {tab === "pdf-to-word" ? (
            <div className="space-y-3">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <span className="text-xs font-semibold">Output Format</span>
                  <div className="mt-1.5 flex gap-2">
                    {(
                      [
                        { id: "docx", label: "Word (.docx)" },
                        { id: "txt", label: "Text (.txt)" },
                        { id: "md", label: "Markdown (.md)" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={pdfTarget === f.id}
                        onClick={() => setPdfTarget(f.id)}
                        className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                          pdfTarget === f.id
                            ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {pdfTarget === "docx" && (
                  <div>
                    <span className="text-xs font-semibold">PDF Type Mode</span>
                    <div className="mt-1.5 flex gap-2">
                      <button
                        type="button"
                        aria-pressed={pdfWordMode === "editable-text"}
                        onClick={() => setPdfWordMode("editable-text")}
                        className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                          pdfWordMode === "editable-text"
                            ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                        }`}
                      >
                        Editable Text
                      </button>
                      <button
                        type="button"
                        aria-pressed={pdfWordMode === "layout-preserving"}
                        onClick={() => setPdfWordMode("layout-preserving")}
                        className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                          pdfWordMode === "layout-preserving"
                            ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                        }`}
                      >
                        Layout-Preserving
                      </button>
                      <button
                        type="button"
                        aria-pressed={pdfWordMode === "page-images"}
                        onClick={() => setPdfWordMode("page-images")}
                        className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                          pdfWordMode === "page-images"
                            ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                        }`}
                      >
                        Scanned Pages
                      </button>
                      <button
                        type="button"
                        aria-pressed={pdfWordMode === "ocr"}
                        onClick={() => setPdfWordMode("ocr")}
                        className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                          pdfWordMode === "ocr"
                            ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                        }`}
                      >
                        OCR (Beta)
                      </button>
                    </div>
                    {pdfWordMode === "ocr" && (
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <label className="text-xs">
                          <span className="font-medium text-[var(--text-secondary)]">
                            OCR Language
                          </span>
                          <select
                            value={ocrLanguage}
                            onChange={(e) =>
                              setOcrLanguage(e.target.value as OcrLanguage)
                            }
                            className="mt-1 min-h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-xs font-medium"
                          >
                            <option value="eng">English (eng)</option>
                            <option value="urd">Urdu (urd)</option>
                            <option value="eng+urd">Both (eng + urd)</option>
                          </select>
                        </label>
                        <label className="text-xs">
                          <span className="font-medium text-[var(--text-secondary)]">
                            Scan DPI
                          </span>
                          <select
                            value={ocrDpi}
                            onChange={(e) => setOcrDpi(Number(e.target.value))}
                            className="mt-1 min-h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 text-xs font-medium"
                          >
                            <option value={150}>150 DPI (Fastest)</option>
                            <option value={200}>200 DPI (Balanced)</option>
                            <option value={300}>300 DPI (Sharper Urdu)</option>
                          </select>
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div
                role="note"
                className="rounded-xl border border-amber-500/40 bg-[var(--status-warning-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--status-warning)]"
              >
                {pdfTarget === "docx" && pdfWordMode === "editable-text" && (
                  <div className="space-y-2">
                    <span>
                      <strong>Note:</strong> PDF → Word text extraction rebuilds
                      headings, bullets, paragraphs, and 2-column order — complex
                      tables, images, and Urdu RTL text order may still break.
                    </span>
                    <label className="flex cursor-pointer items-start gap-2 pt-1 text-[11px] font-medium text-[var(--text-primary)]">
                      <input
                        type="checkbox"
                        checked={advancedLayout}
                        onChange={(e) => setAdvancedLayout(e.target.checked)}
                        className="mt-0.5 accent-[var(--accent-primary)]"
                      />
                      <span>
                        Advanced layout detection (opt-in ONNX, ~9–12 MB
                        self-hosted <code>picodet_lcnet_x1_0_fgd_layout.onnx</code>
                        , WebGPU with WASM fallback)
                      </span>
                    </label>
                    {advancedLayout && (
                      <p className="text-[11px] text-[var(--text-secondary)]">
                        If the self-hosted ONNX model is not placed under{" "}
                        <code>public/models/</code>, conversion safely falls back
                        to Docly&apos;s rule-based layout reconstruction.
                      </p>
                    )}
                  </div>
                )}
                {pdfTarget === "docx" && pdfWordMode === "layout-preserving" && (
                  <span>
                    <strong>Layout-Preserving:</strong> Places each page as a
                    behind-text background image and overlays editable Word
                    frames at original coordinates. Rotation, custom fonts, and
                    automatic text removal from the background image are not
                    supported by the browser-side <code>docx</code> library.
                  </span>
                )}
                {pdfTarget === "docx" && pdfWordMode === "page-images" && (
                  <span>
                    <strong>Not OCR:</strong> &ldquo;Scanned Pages&rdquo; mode
                    embeds rendered page images inside the Word file. It preserves
                    visual appearance, but text is <strong>not editable</strong>.
                  </span>
                )}
                {pdfTarget === "docx" && pdfWordMode === "ocr" && (
                  <span>
                    <strong>Advanced OCR Mode:</strong> Lazy-loads Tesseract.js
                    in a Web Worker ({getOcrDownloadSizeEstimate(ocrLanguage)})
                    only when you convert. Cached locally after first use.
                    Limited to {MAX_OCR_PAGES} pages; Nastaliq Urdu works best
                    at 300 DPI on clean scans. Your file never leaves your
                    device.
                  </span>
                )}
                {pdfTarget === "md" && (
                  <span>
                    <strong>Note:</strong> PDF → Markdown exports plain text
                    grouped by page headings (<code>## Page N</code>) — tables,
                    links, and rich formatting are not reconstructed.
                  </span>
                )}
                {pdfTarget === "txt" && (
                  <span>
                    <strong>Note:</strong> Plain text extraction reads selectable
                    text only (no OCR for scanned image PDFs).
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="text-xs font-semibold">Image Format</span>
                <div className="mt-1.5 flex gap-2">
                  {(
                    [
                      { id: "image/jpeg", label: "JPG (Smaller)" },
                      { id: "image/png", label: "PNG (Lossless)" },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={pdfImgFormat === f.id}
                      onClick={() => setPdfImgFormat(f.id)}
                      className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                        pdfImgFormat === f.id
                          ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block text-xs">
                <span className="font-semibold">Render Resolution</span>
                <select
                  value={pdfImgDpi}
                  onChange={(e) => setPdfImgDpi(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs"
                >
                  <option value={120}>120 DPI (Fast Web View)</option>
                  <option value={150}>150 DPI (Standard Clear)</option>
                  <option value={220}>220 DPI (High Detail Print)</option>
                </select>
              </label>
            </div>
          )}

          <button
            type="button"
            disabled={!pdfFile || isWorking}
            onClick={() =>
              void (tab === "pdf-to-word"
                ? handleRunPdfToDoc()
                : handleRunPdfToImages())
            }
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {isWorking
              ? "Converting…"
              : tab === "pdf-to-word"
                ? `Convert PDF to ${pdfTarget.toUpperCase()}`
                : "Export PDF Pages as Images"}
          </button>
        </section>
      )}

      {tab === "word-to-pdf" && (
        <section className="studio-card space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Convert Word (.docx) to PDF, HTML, or Plain Text
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                {docxFile
                  ? `${docxFile.name} (${formatBytes(docxFile.size)})`
                  : "Pick any .docx resume, application, or assignment file."}
              </p>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
              <Upload className="h-4 w-4" aria-hidden="true" />
              {docxFile ? "Change .docx" : "Select Word (.docx)"}
              <input
                type="file"
                accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => {
                  void handleSelectDocx(e.target.files?.[0]);
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
          </div>

          <div className="flex max-w-md gap-2">
            {(
              [
                { id: "pdf", label: "Convert to PDF" },
                { id: "html", label: "Web HTML" },
                { id: "txt", label: "Plain Text" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={wordTarget === opt.id}
                onClick={() => setWordTarget(opt.id)}
                className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                  wordTarget === opt.id
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {wordTarget === "pdf" && (
            <p
              role="note"
              className="rounded-xl border border-amber-500/40 bg-[var(--status-warning-bg)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--status-warning)]"
            >
              <strong>Note:</strong> Word → PDF supports basic formatting only
              (headings, bold/italic, lists, simple tables). Because pages are
              rendered via browser Canvas for Unicode/Urdu support, text in the
              exported PDF may <strong>not be selectable</strong>.
            </p>
          )}

          <button
            type="button"
            disabled={!docxFile || isWorking}
            onClick={() => void handleRunWordConvert()}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {isWorking ? "Converting…" : `Export Word as ${wordTarget.toUpperCase()}`}
          </button>
        </section>
      )}

      {tab === "text-to-docs" && (
        <section className="studio-card space-y-4 rounded-2xl p-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <span className="font-semibold">Output File Name</span>
              <input
                type="text"
                value={plainTitle}
                onChange={(e) => setPlainTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>
            <div>
              <span className="text-xs font-semibold">Output Format</span>
              <div className="mt-1 flex gap-2">
                <button
                  type="button"
                  aria-pressed={textTarget === "pdf"}
                  onClick={() => setTextTarget("pdf")}
                  className={`min-h-9 flex-1 rounded-lg border text-xs font-medium ${
                    textTarget === "pdf"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  A4 PDF (.pdf)
                </button>
                <button
                  type="button"
                  aria-pressed={textTarget === "docx"}
                  onClick={() => setTextTarget("docx")}
                  className={`min-h-9 flex-1 rounded-lg border text-xs font-medium ${
                    textTarget === "docx"
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                  }`}
                >
                  Word (.docx)
                </button>
              </div>
            </div>
          </div>

          <label className="block text-xs">
            <span className="font-semibold">
              Paste Application, Cover Letter, Urdu/English Text, or Notes
            </span>
            <textarea
              rows={7}
              value={plainBody}
              onChange={(e) => setPlainBody(e.target.value)}
              placeholder="Write or paste your letter, notes, or affidavit text here…"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3 text-xs leading-relaxed"
            />
          </label>

          <button
            type="button"
            disabled={!plainBody.trim() || isWorking}
            onClick={() => void handleRunTextConvert()}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            {isWorking
              ? "Building…"
              : `Create ${textTarget === "pdf" ? "PDF" : "Word (.docx)"}`}
          </button>
        </section>
      )}

      {tab === "image-convert" && (
        <section className="studio-card space-y-4 rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Batch Convert Photos (JPG ↔ PNG ↔ WebP)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                {imageFiles.length > 0
                  ? `${imageFiles.length} image(s) ready to convert`
                  : "Pick up to 20 images (JPEG, PNG, or WebP) to convert cleanly."}
              </p>
            </div>
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]">
              <ImageIcon className="h-4 w-4" aria-hidden="true" />
              Select Images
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

          <div className="flex max-w-md gap-2">
            {(
              [
                { id: "image/jpeg", label: "Convert to JPG" },
                { id: "image/png", label: "Convert to PNG" },
                { id: "image/webp", label: "Convert to WebP" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={imgTarget === opt.id}
                onClick={() => setImgTarget(opt.id)}
                className={`min-h-8 flex-1 rounded-lg border px-2 text-xs font-medium ${
                  imgTarget === opt.id
                    ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={imageFiles.length === 0 || isWorking}
            onClick={() => void handleRunImageConvert()}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {isWorking
              ? "Converting…"
              : `Convert ${imageFiles.length} Image(s)`}
          </button>
        </section>
      )}

      {isWorking && progress && progress.total > 0 && (
        <div
          aria-live="polite"
          className="studio-card space-y-2 rounded-2xl p-4"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-primary)] tabular-nums">
            <span>{ocrStatusLabel ?? "Processing locally…"}</span>
            <div className="flex items-center gap-3">
              <span>
                Page {progress.current} of {progress.total}
              </span>
              {ocrStatusLabel && (
                <button
                  type="button"
                  onClick={() => ocrAbortRef.current?.abort()}
                  className="rounded-lg border border-red-500/40 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:bg-red-500/10 dark:text-red-400"
                >
                  Cancel OCR
                </button>
              )}
            </div>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={progress.total}
            aria-valuenow={progress.current}
            aria-label="Document conversion progress"
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]"
          >
            <div
              className="h-full bg-[var(--accent-primary)] transition-all duration-150"
              style={{
                width: `${Math.min(100, Math.round((progress.current / progress.total) * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      {(statusNote || outputs.length > 0) && (
        <div
          aria-live="polite"
          className="space-y-3 rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-soft)]/25 p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {statusNote && (
              <p className="text-xs font-medium text-[var(--text-primary)]">
                {statusNote}
              </p>
            )}
            {outputs.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  outputs.forEach((item, idx) => {
                    window.setTimeout(() => {
                      triggerBlobDownload(item.blob, item.filename);
                    }, idx * 120);
                  });
                }}
                className="inline-flex min-h-8 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Save All ({outputs.length} Files)
              </button>
            )}
          </div>
          {qualityReasons.length > 0 && (
            <div
              role="alert"
              className="space-y-2 rounded-xl border border-amber-500/40 bg-[var(--status-warning-bg)] p-3.5 text-xs text-[var(--status-warning)]"
            >
              <p className="font-semibold">
                Suggested: Switch to Scanned Pages mode
              </p>
              <ul className="list-inside list-disc space-y-1">
                {qualityReasons.map((reason, idx) => (
                  <li key={idx}>{reason}</li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => {
                  setPdfWordMode("page-images");
                  setQualityReasons([]);
                }}
                className="inline-flex min-h-8 items-center rounded-lg border border-amber-600/40 bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
              >
                Switch to Scanned Pages
              </button>
            </div>
          )}

          {outputs.length > 1 && (
            <div className="grid gap-2.5 sm:grid-cols-2">
              {outputs.map((item, idx) => (
                <div
                  key={`${item.filename}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[var(--text-primary)]">
                      {item.filename}
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] tabular-nums">
                      {item.label} · {formatBytes(item.outputBytes)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(item.blob, item.filename)}
                    className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Save
                  </button>
                </div>
              ))}
            </div>
          )}
          {extractedTextPreview !== null && (
            <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Extracted Text Preview
                </span>
                <CopySummaryButton
                  text={extractedTextPreview}
                  label="Copy Text"
                />
              </div>
              <pre className="max-h-56 overflow-auto whitespace-pre-wrap rounded-md bg-[var(--bg-elevated)] p-3 text-[11px] leading-relaxed text-[var(--text-primary)]">
                {extractedTextPreview || "(No selectable text layer detected)"}
              </pre>
            </div>
          )}
          {wordPreviewHtml && (
            <div className="mt-3 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-white">
              <div className="border-b border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-semibold text-slate-600">
                Formatted Document Preview
              </div>
              <iframe
                title="Converted Word document preview"
                sandbox=""
                srcDoc={wordPreviewHtml}
                className="h-72 w-full bg-white"
              />
            </div>
          )}

          {outputs[0] && (
            <MobileStickyDownloadBar
              filename={
                outputs.length > 1
                  ? `${outputs.length} converted files`
                  : outputs[0].filename
              }
              sizeLabel={`${outputs[0].label} · ${formatBytes(outputs[0].outputBytes)}`}
              buttonLabel={
                outputs.length > 1
                  ? `Download All (${outputs.length})`
                  : "Download Converted File"
              }
              shareMessage="Convert PDF to Word, Word to PDF, and images offline in your browser with Docly:"
              onDownload={() => {
                outputs.forEach((item, idx) => {
                  window.setTimeout(() => {
                    triggerBlobDownload(item.blob, item.filename);
                  }, idx * 120);
                });
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}
