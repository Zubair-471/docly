import { sanitizeDownloadFilename } from "./file-security";

export type InvoiceCurrency = "USD" | "PKR" | "GBP" | "EUR";

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoicePayload {
  invoiceNumber: string;
  issueDate: string;
  dueDate: string;
  currency: InvoiceCurrency;
  fromName: string;
  fromEmail: string;
  fromNtn?: string;
  fromPseb?: string;
  fromAddress?: string;
  toName: string;
  toEmail: string;
  toAddress?: string;
  paymentDetails?: string;
  notes?: string;
  taxPercent: number;
  discountAmount: number;
  items: readonly InvoiceLineItem[];
}

export interface InvoiceTotals {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
}

function safeNonNegative(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function toWinAnsiSafe(text: string): string {
  return text
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^\x20-\x7E]/g, " ")
    .trim();
}

export function calculateInvoiceTotals(
  items: readonly InvoiceLineItem[],
  taxPercent: number,
  discountAmount: number,
): InvoiceTotals {
  const subtotal = items.reduce(
    (sum, item) =>
      sum + safeNonNegative(item.quantity) * safeNonNegative(item.unitPrice),
    0,
  );
  const safeDiscount = Math.min(subtotal, safeNonNegative(discountAmount));
  const taxableBase = Math.max(0, subtotal - safeDiscount);
  const taxAmount = taxableBase * (safeNonNegative(taxPercent) / 100);
  const total = taxableBase + taxAmount;
  return {
    subtotal,
    taxAmount,
    discountAmount: safeDiscount,
    total,
  };
}

function formatMoney(currency: InvoiceCurrency, amount: number): string {
  return `${currency} ${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export async function generateInvoicePdf(
  payload: InvoicePayload,
): Promise<{ blob: Blob; filename: string; totals: InvoiceTotals }> {
  const totals = calculateInvoiceTotals(
    payload.items,
    payload.taxPercent,
    payload.discountAmount,
  );
  const { PDFDocument, rgb, StandardFonts } = await import("pdf-lib");

  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([595.28, 841.89]); // A4 in points
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const margin = 48;
  const width = 595.28;
  let y = 790;

  const ensureSpace = (needed: number) => {
    if (y - needed < 64) {
      page = pdfDoc.addPage([595.28, 841.89]);
      y = 790;
    }
  };

  const brandGreen = rgb(0.043, 0.42, 0.31); // #0B6B4F
  const darkText = rgb(0.11, 0.12, 0.11);
  const mutedText = rgb(0.35, 0.38, 0.36);
  const borderGray = rgb(0.84, 0.82, 0.78);
  const tintBg = rgb(0.95, 0.96, 0.95);

  // Header
  page.drawText("INVOICE", {
    x: margin,
    y,
    size: 24,
    font: fontBold,
    color: brandGreen,
  });

  const invNo = toWinAnsiSafe(payload.invoiceNumber || "INV-001");
  page.drawText(`#${invNo}`, {
    x: width - margin - fontBold.widthOfTextAtSize(`#${invNo}`, 13),
    y: y + 6,
    size: 13,
    font: fontBold,
    color: darkText,
  });
  y -= 18;

  const datesLine = `Issued: ${toWinAnsiSafe(payload.issueDate)}   |   Due: ${toWinAnsiSafe(payload.dueDate)}`;
  page.drawText(datesLine, {
    x: margin,
    y,
    size: 9.5,
    font: fontRegular,
    color: mutedText,
  });
  y -= 16;

  page.drawLine({
    start: { x: margin, y },
    end: { x: width - margin, y },
    thickness: 1.5,
    color: brandGreen,
  });
  y -= 26;

  // From / Bill To columns
  const colRightX = width / 2 + 12;
  const startPartyY = y;

  page.drawText("FROM", {
    x: margin,
    y,
    size: 8.5,
    font: fontBold,
    color: mutedText,
  });
  y -= 14;
  page.drawText(toWinAnsiSafe(payload.fromName || "Freelancer Name"), {
    x: margin,
    y,
    size: 11,
    font: fontBold,
    color: darkText,
  });
  y -= 13;
  if (payload.fromEmail) {
    page.drawText(toWinAnsiSafe(payload.fromEmail), {
      x: margin,
      y,
      size: 9.5,
      font: fontRegular,
      color: mutedText,
    });
    y -= 12;
  }
  if (payload.fromAddress) {
    page.drawText(toWinAnsiSafe(payload.fromAddress).slice(0, 52), {
      x: margin,
      y,
      size: 9.5,
      font: fontRegular,
      color: mutedText,
    });
    y -= 12;
  }
  if (payload.fromNtn) {
    page.drawText(`NTN: ${toWinAnsiSafe(payload.fromNtn)}`, {
      x: margin,
      y,
      size: 9.5,
      font: fontBold,
      color: darkText,
    });
    y -= 12;
  }
  if (payload.fromPseb) {
    page.drawText(`PSEB Reg: ${toWinAnsiSafe(payload.fromPseb)}`, {
      x: margin,
      y,
      size: 9.5,
      font: fontBold,
      color: brandGreen,
    });
    y -= 12;
  }

  let ry = startPartyY;
  page.drawText("BILL TO", {
    x: colRightX,
    y: ry,
    size: 8.5,
    font: fontBold,
    color: mutedText,
  });
  ry -= 14;
  page.drawText(toWinAnsiSafe(payload.toName || "Client / Company"), {
    x: colRightX,
    y: ry,
    size: 11,
    font: fontBold,
    color: darkText,
  });
  ry -= 13;
  if (payload.toEmail) {
    page.drawText(toWinAnsiSafe(payload.toEmail), {
      x: colRightX,
      y: ry,
      size: 9.5,
      font: fontRegular,
      color: mutedText,
    });
    ry -= 12;
  }
  if (payload.toAddress) {
    page.drawText(toWinAnsiSafe(payload.toAddress).slice(0, 52), {
      x: colRightX,
      y: ry,
      size: 9.5,
      font: fontRegular,
      color: mutedText,
    });
    ry -= 12;
  }

  y = Math.min(y, ry) - 22;

  // Table header
  page.drawRectangle({
    x: margin,
    y: y - 6,
    width: width - margin * 2,
    height: 24,
    color: tintBg,
  });
  page.drawText("Description", {
    x: margin + 8,
    y: y + 2,
    size: 9,
    font: fontBold,
    color: darkText,
  });
  page.drawText("Qty", {
    x: 340,
    y: y + 2,
    size: 9,
    font: fontBold,
    color: darkText,
  });
  page.drawText("Rate", {
    x: 395,
    y: y + 2,
    size: 9,
    font: fontBold,
    color: darkText,
  });
  page.drawText("Amount", {
    x: 480,
    y: y + 2,
    size: 9,
    font: fontBold,
    color: darkText,
  });
  y -= 26;

  // Line items (multi-page safe — never silently drop items past 14)
  for (const item of payload.items) {
    ensureSpace(32);
    const qty = safeNonNegative(item.quantity);
    const rate = safeNonNegative(item.unitPrice);
    const amount = qty * rate;
    page.drawText(toWinAnsiSafe(item.description || "Service").slice(0, 48), {
      x: margin + 8,
      y,
      size: 9.5,
      font: fontRegular,
      color: darkText,
    });
    page.drawText(String(qty), {
      x: 340,
      y,
      size: 9.5,
      font: fontRegular,
      color: darkText,
    });
    page.drawText(rate.toFixed(2), {
      x: 395,
      y,
      size: 9.5,
      font: fontRegular,
      color: darkText,
    });
    const amountText = formatMoney(payload.currency, amount);
    const amountWidth = fontBold.widthOfTextAtSize(amountText, 9.5);
    page.drawText(amountText, {
      x: width - margin - 8 - amountWidth,
      y,
      size: 9.5,
      font: fontBold,
      color: darkText,
    });
    y -= 20;
    page.drawLine({
      start: { x: margin, y: y + 8 },
      end: { x: width - margin, y: y + 8 },
      thickness: 0.5,
      color: borderGray,
    });
  }

  y -= 12;
  ensureSpace(95);

  // Totals block
  const drawTotalRow = (label: string, val: string, bold = false) => {
    page.drawText(label, {
      x: 360,
      y,
      size: bold ? 11 : 9.5,
      font: bold ? fontBold : fontRegular,
      color: bold ? brandGreen : mutedText,
    });
    const w = (bold ? fontBold : fontRegular).widthOfTextAtSize(
      val,
      bold ? 11 : 9.5,
    );
    page.drawText(val, {
      x: width - margin - w,
      y,
      size: bold ? 11 : 9.5,
      font: bold ? fontBold : fontRegular,
      color: bold ? brandGreen : darkText,
    });
    y -= bold ? 20 : 15;
  };

  drawTotalRow("Subtotal", formatMoney(payload.currency, totals.subtotal));
  if (totals.discountAmount > 0) {
    drawTotalRow(
      "Discount",
      `-${formatMoney(payload.currency, totals.discountAmount)}`,
    );
  }
  if (totals.taxAmount > 0) {
    drawTotalRow(
      `Tax (${safeNonNegative(payload.taxPercent)}%)`,
      formatMoney(payload.currency, totals.taxAmount),
    );
  }
  drawTotalRow("TOTAL DUE", formatMoney(payload.currency, totals.total), true);

  y -= 16;

  // Payment / Export Details
  if (payload.paymentDetails?.trim()) {
    page.drawText("PAYMENT / REMITTANCE DETAILS", {
      x: margin,
      y,
      size: 8.5,
      font: fontBold,
      color: mutedText,
    });
    y -= 13;
    for (const rawLine of payload.paymentDetails.split(/\r?\n/).slice(0, 5)) {
      const line = toWinAnsiSafe(rawLine);
      if (!line) continue;
      page.drawText(line.slice(0, 92), {
        x: margin,
        y,
        size: 9.5,
        font: fontRegular,
        color: darkText,
      });
      y -= 12;
    }
    y -= 10;
  }

  if (payload.notes?.trim()) {
    page.drawText("NOTES", {
      x: margin,
      y,
      size: 8.5,
      font: fontBold,
      color: mutedText,
    });
    y -= 13;
    for (const rawLine of payload.notes.split(/\r?\n/).slice(0, 4)) {
      const line = toWinAnsiSafe(rawLine);
      if (!line) continue;
      page.drawText(line.slice(0, 92), {
        x: margin,
        y,
        size: 9.5,
        font: fontRegular,
        color: mutedText,
      });
      y -= 12;
    }
  }

  // Footer
  page.drawText(
    "Generated locally in your browser with Docly — IT / ITeS Export Friendly Invoice",
    {
      x: margin,
      y: 36,
      size: 8,
      font: fontRegular,
      color: mutedText,
    },
  );

  const bytes = await pdfDoc.save();
  const blob = new Blob([new Uint8Array(bytes)], { type: "application/pdf" });
  const filename = sanitizeDownloadFilename(
    `invoice-${invNo}`,
    "invoice",
    "pdf",
  );
  return { blob, filename, totals };
}
