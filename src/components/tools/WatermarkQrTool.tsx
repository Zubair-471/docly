"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Download, QrCode, Shield, Upload } from "lucide-react";
import { formatBytes, triggerBlobDownload } from "@/lib/download";
import {
  validateImageUpload,
  validatePdfUpload,
} from "@/lib/media/file-security";
import { generateQrOutputs, type QrMode } from "@/lib/media/qr-card";
import {
  watermarkImageFile,
  watermarkPdfFile,
  type WatermarkOutput,
} from "@/lib/media/watermark-media";
import { ObjectUrlRegistry } from "@/lib/object-url";
import { formatFriendlyDocError, saveToolPrefs } from "@/lib/tool-storage";
import { useRestoredToolPrefs } from "@/lib/use-tool-prefs";
import { MobileStickyDownloadBar } from "./MobileStickyDownloadBar";

type TabMode = "watermark" | "qr";

export function WatermarkQrTool() {
  const registryRef = useRef<ObjectUrlRegistry | null>(null);
  const wmInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<TabMode>("watermark");

  // Watermark state
  const [wmFile, setWmFile] = useState<File | null>(null);
  const [wmText, setWmText] = useState("FOR VERIFICATION ONLY");
  const [wmOpacity, setWmOpacity] = useState(0.28);
  const [wmAngle, setWmAngle] = useState(-35);
  const [wmColor, setWmColor] = useState("#0f172a");
  const [wmTiled, setWmTiled] = useState(true);
  const [wmResult, setWmResult] = useState<WatermarkOutput | null>(null);
  const [wmPreviewUrl, setWmPreviewUrl] = useState<string | null>(null);

  // QR state
  const [qrMode, setQrMode] = useState<QrMode>("whatsapp");
  const [urlOrText, setUrlOrText] = useState("https://example.com");
  const [waPhone, setWaPhone] = useState("923001234567");
  const [waMsg, setWaMsg] = useState("Assalam-o-Alaikum, I saw your QR code.");
  const [wifiSsid, setWifiSsid] = useState("");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [cardTitle, setCardTitle] = useState("Chat on WhatsApp");
  const [cardSubtitle, setCardSubtitle] = useState("Scan to open instant message");
  const [qrColor, setQrColor] = useState("#0f172a");
  const [qrOutputs, setQrOutputs] = useState<{
    payload: string;
    svgMarkup: string;
    pngBlob: Blob;
    posterBlob: Blob;
    pngFilename: string;
    posterFilename: string;
    pngUrl: string;
    posterUrl: string;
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
    "watermark-qr",
    {
      tab: "watermark" as TabMode,
      wmOpacity: 0.28,
      wmAngle: -35,
      wmTiled: true,
      qrMode: "whatsapp" as QrMode,
    },
    (saved) => {
      if (saved.tab === "watermark" || saved.tab === "qr") setTab(saved.tab);
      if (
        Number.isFinite(saved.wmOpacity) &&
        saved.wmOpacity >= 0.1 &&
        saved.wmOpacity <= 0.7
      ) {
        setWmOpacity(saved.wmOpacity);
      }
      if (
        Number.isFinite(saved.wmAngle) &&
        saved.wmAngle >= -60 &&
        saved.wmAngle <= 60
      ) {
        setWmAngle(saved.wmAngle);
      }
      if (typeof saved.wmTiled === "boolean") setWmTiled(saved.wmTiled);
      if (
        saved.qrMode === "whatsapp" ||
        saved.qrMode === "url" ||
        saved.qrMode === "wifi" ||
        saved.qrMode === "text"
      ) {
        setQrMode(saved.qrMode);
      }
    },
  );

  useEffect(() => {
    return () => {
      registryRef.current?.revokeAll();
    };
  }, []);

  useEffect(() => {
    saveToolPrefs("watermark-qr", { tab, wmOpacity, wmAngle, wmTiled, qrMode });
  }, [tab, wmOpacity, wmAngle, wmTiled, qrMode]);

  const applyWatermark = async (
    target = wmFile,
    overrides?: Partial<{
      text: string;
      opacity: number;
      angleDeg: number;
      colorHex: string;
      tiled: boolean;
    }>,
  ) => {
    if (!target) return;
    setIsWorking(true);
    setError(null);
    const registry = getRegistry();
    try {
      const opts = {
        text: overrides?.text ?? wmText,
        opacity: overrides?.opacity ?? wmOpacity,
        angleDeg: overrides?.angleDeg ?? wmAngle,
        colorHex: overrides?.colorHex ?? wmColor,
        tiled: overrides?.tiled ?? wmTiled,
      };
      const isPdf =
        target.type === "application/pdf" ||
        target.name.toLowerCase().endsWith(".pdf");
      const output = isPdf
        ? await watermarkPdfFile(target, opts)
        : await watermarkImageFile(target, opts);
      if (wmPreviewUrl) registry.revoke(wmPreviewUrl);
      const nextPreview = isPdf ? null : registry.create(output.previewBlob);
      setWmResult(output);
      setWmPreviewUrl(nextPreview);
    } catch (err) {
      setError(formatFriendlyDocError(err, "pdf"));
    } finally {
      setIsWorking(false);
    }
  };

  const handleSelectWmFile = async (file?: File) => {
    if (!file) return;
    setError(null);
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    const check = isPdf
      ? await validatePdfUpload(file)
      : await validateImageUpload(file);
    if (!check.ok) {
      setError(check.message);
      return;
    }
    setWmFile(file);
    await applyWatermark(file);
  };

  const handleBuildQr = async () => {
    setIsWorking(true);
    setError(null);
    const registry = getRegistry();
    try {
      const out = await generateQrOutputs({
        mode: qrMode,
        urlOrText,
        whatsappPhone: waPhone,
        whatsappMessage: waMsg,
        wifiSsid,
        wifiPassword: wifiPass,
        wifiEncryption: wifiEnc,
        cardTitle,
        cardSubtitle,
        foregroundHex: qrColor,
      });
      if (qrOutputs) {
        registry.revoke(qrOutputs.pngUrl);
        registry.revoke(qrOutputs.posterUrl);
      }
      setQrOutputs({
        ...out,
        pngUrl: registry.create(out.pngBlob),
        posterUrl: registry.create(out.posterBlob),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to generate QR code.",
      );
    } finally {
      setIsWorking(false);
    }
  };

  return (
    <div className="space-y-5">
      <div
        role="tablist"
        aria-label="Watermark and QR tool selector"
        className="studio-card inline-flex rounded-2xl p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "watermark"}
          onClick={() => {
            setTab("watermark");
            setError(null);
          }}
          className={`min-h-9 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            tab === "watermark"
              ? "bg-[var(--accent-primary)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          Document / Image Watermark
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "qr"}
          onClick={() => {
            setTab("qr");
            setError(null);
          }}
          className={`min-h-9 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
            tab === "qr"
              ? "bg-[var(--accent-primary)] text-white"
              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          QR &amp; WhatsApp Card Maker
        </button>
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

      {tab === "watermark" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                void handleSelectWmFile(e.dataTransfer.files?.[0]);
              }}
              className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-5"
            >
              <input
                ref={wmInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf,.pdf"
                aria-label="Upload image or PDF to watermark"
                onChange={(e) => {
                  void handleSelectWmFile(e.target.files?.[0]);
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
                    Select Image or PDF to Protect
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] tabular-nums">
                    {wmFile
                      ? `${wmFile.name} (${formatBytes(wmFile.size)})`
                      : "Stamp protective text across CNIC copies, cheques, or PDFs."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => wmInputRef.current?.click()}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                {wmFile ? "Change File" : "Choose File"}
              </button>
            </div>

            <div className="studio-card flex flex-col items-center justify-center rounded-2xl p-6">
              {wmResult ? (
                <>
                  {wmPreviewUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- local blob: watermark preview */
                    <img
                      src={wmPreviewUrl}
                      alt="Watermarked document preview"
                      className="max-h-80 rounded-lg border border-[var(--border-subtle)] object-contain"
                    />
                  ) : (
                    <div className="rounded-xl border border-[var(--accent-primary)] bg-[var(--accent-soft)]/30 px-6 py-8 text-center">
                      <Shield className="mx-auto h-8 w-8 text-[var(--accent-primary)]" />
                      <div className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                        PDF Watermark Applied
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)] tabular-nums">
                        {wmResult.filename} · {formatBytes(wmResult.outputBytes)}
                      </p>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(wmResult.blob, wmResult.filename)
                    }
                    className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download Watermarked File
                  </button>
                </>
              ) : (
                <p className="py-16 text-center text-xs text-[var(--text-secondary)]">
                  Upload any JPEG, PNG, WebP, or PDF to stamp your custom watermark.
                </p>
              )}
            </div>
          </div>

          <aside className="studio-card space-y-4 rounded-2xl p-5">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Watermark Settings
            </h2>

            <label className="block text-xs">
              <span className="font-semibold">Watermark Label</span>
              <input
                type="text"
                value={wmText}
                onChange={(e) => setWmText(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between tabular-nums">
                <span className="font-semibold">Opacity</span>
                <span>{Math.round(wmOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.7}
                step={0.05}
                value={wmOpacity}
                onChange={(e) => setWmOpacity(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="block text-xs">
              <div className="flex justify-between tabular-nums">
                <span className="font-semibold">Angle</span>
                <span>{wmAngle}°</span>
              </div>
              <input
                type="range"
                min={-60}
                max={60}
                step={5}
                value={wmAngle}
                onChange={(e) => setWmAngle(Number(e.target.value))}
                className="mt-1 w-full accent-[var(--accent-primary)]"
              />
            </label>

            <div>
              <span className="text-xs font-semibold">Color</span>
              <div className="mt-1.5 flex gap-2">
                {[
                  { hex: "#0f172a", label: "Charcoal" },
                  { hex: "#dc2626", label: "Red" },
                  { hex: "#0d6e63", label: "Teal" },
                ].map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    aria-pressed={wmColor === c.hex}
                    onClick={() => setWmColor(c.hex)}
                    className={`min-h-8 flex-1 rounded-lg border text-xs font-medium ${
                      wmColor === c.hex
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
                checked={wmTiled}
                onChange={(e) => setWmTiled(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span>Repeat watermark diagonally across whole page</span>
            </label>

            <button
              type="button"
              disabled={!wmFile || isWorking}
              onClick={() => void applyWatermark()}
              className="inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
            >
              {isWorking ? "Applying…" : "Apply Watermark"}
            </button>
          </aside>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
          <div className="studio-card space-y-4 rounded-2xl p-5">
            <div>
              <span className="text-xs font-semibold">QR Content Type</span>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {(
                  [
                    { id: "whatsapp", label: "WhatsApp Chat" },
                    { id: "url", label: "Website URL" },
                    { id: "wifi", label: "Wi-Fi Login" },
                    { id: "text", label: "Plain Text / IBAN" },
                  ] satisfies { id: QrMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={qrMode === m.id}
                    onClick={() => setQrMode(m.id)}
                    className={`min-h-8 rounded-lg border px-2 text-xs font-medium ${
                      qrMode === m.id
                        ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/50"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {qrMode === "whatsapp" && (
              <>
                <label className="block text-xs">
                  <span className="font-semibold">
                    WhatsApp Number (with country code)
                  </span>
                  <input
                    type="text"
                    value={waPhone}
                    onChange={(e) => setWaPhone(e.target.value)}
                    placeholder="923001234567"
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs tabular-nums"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold">Prefilled Message</span>
                  <input
                    type="text"
                    value={waMsg}
                    onChange={(e) => setWaMsg(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                  />
                </label>
              </>
            )}

            {(qrMode === "url" || qrMode === "text") && (
              <label className="block text-xs">
                <span className="font-semibold">
                  {qrMode === "url" ? "Website URL" : "Text / Account Details"}
                </span>
                <textarea
                  rows={3}
                  value={urlOrText}
                  onChange={(e) => setUrlOrText(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                />
              </label>
            )}

            {qrMode === "wifi" && (
              <>
                <label className="block text-xs">
                  <span className="font-semibold">Wi-Fi Name (SSID)</span>
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold">Password</span>
                  <input
                    type="text"
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                  />
                </label>
                <label className="block text-xs">
                  <span className="font-semibold">Security</span>
                  <select
                    value={wifiEnc}
                    onChange={(e) =>
                      setWifiEnc(e.target.value as "WPA" | "WEP" | "nopass")
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs"
                  >
                    <option value="WPA">WPA / WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">Open (No Password)</option>
                  </select>
                </label>
              </>
            )}

            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs">
                <span className="font-semibold">Poster Title</span>
                <input
                  type="text"
                  value={cardTitle}
                  onChange={(e) => setCardTitle(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
                />
              </label>
              <label className="block text-xs">
                <span className="font-semibold">Color</span>
                <select
                  value={qrColor}
                  onChange={(e) => setQrColor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
                >
                  <option value="#0f172a">Ink Black</option>
                  <option value="#0d6e63">Deep Teal</option>
                  <option value="#1d4ed8">Royal Blue</option>
                </select>
              </label>
            </div>
            <label className="block text-xs">
              <span className="font-semibold">Poster Subtitle</span>
              <input
                type="text"
                value={cardSubtitle}
                onChange={(e) => setCardSubtitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
              />
            </label>

            <button
              type="button"
              disabled={isWorking}
              onClick={() => void handleBuildQr()}
              className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              <QrCode className="h-4 w-4" aria-hidden="true" />
              {isWorking ? "Generating…" : "Generate QR Code & Poster"}
            </button>
          </div>

          <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            {qrOutputs ? (
              <>
                <div className="grid w-full gap-4 sm:grid-cols-2">
                  <div className="flex flex-col items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                    <span className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                      QR Code
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob: QR preview */}
                    <img
                      src={qrOutputs.pngUrl}
                      alt="Generated QR code preview"
                      className="h-44 w-44 rounded border border-[var(--border-subtle)] bg-white p-1"
                    />
                  </div>
                  <div className="flex flex-col items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                    <span className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
                      Printable Shop Poster
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob: QR poster preview */}
                    <img
                      src={qrOutputs.posterUrl}
                      alt="Printable QR poster preview"
                      className="h-44 rounded border border-[var(--border-subtle)] object-contain shadow-xs"
                    />
                  </div>
                </div>
                <p className="mt-3 max-w-full truncate text-[11px] text-[var(--text-secondary)]">
                  Payload: {qrOutputs.payload}
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        qrOutputs.pngBlob,
                        qrOutputs.pngFilename,
                      )
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download PNG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        new Blob([qrOutputs.svgMarkup], {
                          type: "image/svg+xml;charset=utf-8",
                        }),
                        "qr-code-docly.svg",
                      )
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    Download SVG
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerBlobDownload(
                        qrOutputs.posterBlob,
                        qrOutputs.posterFilename,
                      )
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                  >
                    Download Poster
                  </button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center py-16 text-center">
                <QrCode
                  className="h-8 w-8 text-[var(--text-secondary)]"
                  aria-hidden="true"
                />
                <p className="mt-2 max-w-xs text-xs text-[var(--text-secondary)]">
                  Fill details on the left and click Generate to create a crisp
                  PNG, SVG, and printable card.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "watermark" && wmResult && (
        <MobileStickyDownloadBar
          filename={wmResult.filename}
          sizeLabel={formatBytes(wmResult.outputBytes)}
          buttonLabel="Download Watermarked File"
          shareMessage="Protect CNIC copies and PDFs with custom watermarks locally using Docly:"
          onDownload={() => triggerBlobDownload(wmResult.blob, wmResult.filename)}
        />
      )}

      {tab === "qr" && qrOutputs && (
        <MobileStickyDownloadBar
          filename={qrOutputs.posterFilename}
          sizeLabel={`PNG & printable poster · ${formatBytes(qrOutputs.posterBlob.size)}`}
          buttonLabel="Download QR Poster"
          shareMessage="Create custom WhatsApp, Wi-Fi, and URL QR cards offline with Docly:"
          onDownload={() =>
            triggerBlobDownload(qrOutputs.posterBlob, qrOutputs.posterFilename)
          }
        />
      )}
    </div>
  );
}
