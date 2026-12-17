import { BRAND } from "../brand";
import { canvasToBlob } from "./canvas-utils";
import { sanitizeDownloadFilename } from "./file-security";

export type QrMode = "url" | "whatsapp" | "wifi" | "text";

export interface QrCardInput {
  mode: QrMode;
  urlOrText: string;
  whatsappPhone: string;
  whatsappMessage: string;
  wifiSsid: string;
  wifiPassword: string;
  wifiEncryption: "WPA" | "WEP" | "nopass";
  cardTitle: string;
  cardSubtitle: string;
  foregroundHex: string;
}

export function buildQrPayload(input: QrCardInput): string {
  if (input.mode === "whatsapp") {
    const digits = input.whatsappPhone.replace(/[^\d]/g, "");
    if (!digits) {
      throw new Error("Enter a WhatsApp number (e.g. 923001234567).");
    }
    const msg = input.whatsappMessage.trim();
    return msg
      ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/${digits}`;
  }

  if (input.mode === "wifi") {
    const ssid = input.wifiSsid.trim();
    if (!ssid) {
      throw new Error("Enter your Wi-Fi network name (SSID).");
    }
    const esc = (s: string) => s.replace(/([\\;,:"])/g, "\\$1");
    const passPart =
      input.wifiEncryption === "nopass"
        ? ""
        : `P:${esc(input.wifiPassword)};`;
    return `WIFI:T:${input.wifiEncryption};S:${esc(ssid)};${passPart};`;
  }

  const raw = input.urlOrText.trim();
  if (!raw) {
    throw new Error("Enter a website link or text for the QR code.");
  }
  return raw;
}

export async function generateQrOutputs(input: QrCardInput): Promise<{
  payload: string;
  svgMarkup: string;
  pngBlob: Blob;
  posterBlob: Blob;
  pngFilename: string;
  posterFilename: string;
}> {
  const payload = buildQrPayload(input);
  const QRCode = await import("qrcode");

  const svgMarkup = await QRCode.toString(payload, {
    type: "svg",
    margin: 2,
    width: 360,
    color: {
      dark: input.foregroundHex || "#0f172a",
      light: "#ffffff",
    },
  });

  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, payload, {
    margin: 2,
    width: 720,
    color: {
      dark: input.foregroundHex || "#0f172a",
      light: "#ffffff",
    },
  });
  const pngBlob = await canvasToBlob(qrCanvas, "image/png");

  // Printable poster card (1240 × 1748 px ~ A5 150 DPI)
  const poster = document.createElement("canvas");
  poster.width = 1240;
  poster.height = 1748;
  const ctx = poster.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable.");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, poster.width, poster.height);

  // Subtle card frame
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 4;
  ctx.strokeRect(64, 64, poster.width - 128, poster.height - 128);

  const title = input.cardTitle.trim() || "Scan QR Code";
  const subtitle = input.cardSubtitle.trim() || "Point your phone camera to open";

  ctx.fillStyle = input.foregroundHex || "#0f172a";
  ctx.font = "700 58px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title.slice(0, 36), poster.width / 2, 240);

  ctx.fillStyle = "#475569";
  ctx.font = "500 32px system-ui, -apple-system, sans-serif";
  ctx.fillText(subtitle.slice(0, 56), poster.width / 2, 310);

  ctx.drawImage(qrCanvas, (poster.width - 780) / 2, 420, 780, 780);

  ctx.fillStyle = "#64748b";
  ctx.font = "500 24px ui-monospace, monospace";
  const footerLine = payload.length > 58 ? `${payload.slice(0, 55)}…` : payload;
  ctx.fillText(footerLine, poster.width / 2, 1340);

  ctx.fillStyle = "#0d6e63";
  ctx.font = "600 24px system-ui, -apple-system, sans-serif";
  ctx.fillText(`Generated locally with ${BRAND.name}`, poster.width / 2, 1610);

  const posterBlob = await canvasToBlob(poster, "image/png");
  return {
    payload,
    svgMarkup,
    pngBlob,
    posterBlob,
    pngFilename: sanitizeDownloadFilename("qr-code-docly", "qr-code", "png"),
    posterFilename: sanitizeDownloadFilename(
      `${title}-qr-poster`,
      "qr-poster",
      "png",
    ),
  };
}
