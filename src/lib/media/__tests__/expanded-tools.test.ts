import { describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { exportEditedPdf } from "../pdf-editor";
import { watermarkPdfFile } from "../watermark-media";
import {
  convertTextToWordDocx,
  convertWordDocxFile,
  validateDocxUpload,
} from "../doc-converter";
import { buildQrPayload } from "../qr-card";

async function makeSamplePdfFile(pageCount = 2, name = "sample.pdf"): Promise<File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) {
    const p = doc.addPage([400, 500]);
    p.drawText(`Page ${i + 1}`, { x: 40, y: 420, size: 16 });
  }
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], name, { type: "application/pdf" });
}

describe("Expanded document engines", () => {
  it("PdfEditor annotates, rotates, deletes pages, and exports a valid PDF", async () => {
    const pdfFile = await makeSamplePdfFile(2, "form.pdf");

    // 1x1 transparent PNG bytes
    const pngBytes = Uint8Array.from(
      atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
      ),
      (c) => c.charCodeAt(0),
    );

    const out = await exportEditedPdf({
      file: pdfFile,
      rotationsByPage: { 0: 90 },
      deletedPages: new Set([1]),
      annotations: [
        {
          id: "a1",
          pageIndex: 0,
          type: "text",
          xPct: 0.2,
          yPct: 0.3,
          text: "Verified",
          fontSize: 14,
          colorHex: "#0f172a",
        },
        {
          id: "a2",
          pageIndex: 0,
          type: "check",
          xPct: 0.5,
          yPct: 0.5,
          colorHex: "#0d6e63",
        },
        {
          id: "a3",
          pageIndex: 0,
          type: "redact",
          xPct: 0.1,
          yPct: 0.7,
          widthPct: 0.2,
          heightPct: 0.05,
          colorHex: "#ffffff",
        },
        {
          id: "a4",
          pageIndex: 0,
          type: "signature",
          xPct: 0.6,
          yPct: 0.8,
          widthPct: 0.2,
          heightPct: 0.08,
          imageBytes: pngBytes,
          imageMime: "image/png",
        },
      ],
    });

    expect(out.pageCount).toBe(1);
    expect(out.filename).toBe("form-edited.pdf");
    const parsed = await PDFDocument.load(await out.blob.arrayBuffer());
    expect(parsed.getPageCount()).toBe(1);
    expect(parsed.getPage(0).getRotation().angle).toBe(90);
  });

  it("watermarkPdfFile stamps valid PDFs and rejects spoofed files", async () => {
    const pdfFile = await makeSamplePdfFile(1, "cnic.pdf");
    const res = await watermarkPdfFile(pdfFile, {
      text: "FOR BANK VERIFICATION",
      opacity: 0.3,
      angleDeg: -35,
      colorHex: "#dc2626",
      tiled: true,
    });
    expect(res.filename).toBe("cnic-watermarked.pdf");
    expect(res.outputBytes).toBeGreaterThan(200);

    const fakePdf = new File(["plain text"], "fake.pdf", {
      type: "application/pdf",
    });
    await expect(
      watermarkPdfFile(fakePdf, {
        text: "TEST",
        opacity: 0.3,
        angleDeg: -35,
        colorHex: "#0f172a",
        tiled: false,
      }),
    ).rejects.toThrow(/%PDF-/i);
  });

  it("Text -> Word (.docx) round-trips cleanly through mammoth conversion", async () => {
    const docxItem = await convertTextToWordDocx(
      "Application for Verification\nRoll Number 4021",
      "application",
    );
    expect(docxItem.filename).toBe("application.docx");

    const docxFile = new File([docxItem.blob], docxItem.filename, {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    await validateDocxUpload(docxFile);

    const txtOut = await convertWordDocxFile(docxFile, "txt");
    const extracted = await txtOut.blob.text();
    expect(extracted).toContain("Application for Verification");
    expect(extracted).toContain("Roll Number 4021");

    const htmlOut = await convertWordDocxFile(docxFile, "html");
    const htmlStr = await htmlOut.blob.text();
    expect(htmlStr).toContain("<p>Roll Number 4021</p>");
  });

  it("buildQrPayload creates valid WhatsApp and Wi-Fi payloads", () => {
    expect(
      buildQrPayload({
        mode: "whatsapp",
        urlOrText: "",
        whatsappPhone: "+92 300-1234567",
        whatsappMessage: "Hello",
        wifiSsid: "",
        wifiPassword: "",
        wifiEncryption: "WPA",
        cardTitle: "",
        cardSubtitle: "",
        foregroundHex: "#0f172a",
      }),
    ).toBe("https://wa.me/923001234567?text=Hello");

    expect(
      buildQrPayload({
        mode: "wifi",
        urlOrText: "",
        whatsappPhone: "",
        whatsappMessage: "",
        wifiSsid: "OfficeNet",
        wifiPassword: "secret",
        wifiEncryption: "WPA",
        cardTitle: "",
        cardSubtitle: "",
        foregroundHex: "#0f172a",
      }),
    ).toBe("WIFI:T:WPA;S:OfficeNet;P:secret;;");
  });
});
