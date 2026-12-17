import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PDFDocument } from "pdf-lib";
import {
  extractPdfPages,
  inspectPdfPageCount,
  mergePdfs,
} from "@/lib/media/pdf-operations";
import { watermarkPdfFile } from "@/lib/media/watermark-media";
import { exportEditedPdf } from "@/lib/media/pdf-editor";
import {
  convertTextToWordDocx,
  convertWordDocxFile,
  validateDocxUpload,
} from "@/lib/media/doc-converter";
import { TaxCalculatorTool } from "@/components/tools/TaxCalculatorTool";
import { ElectricityBillTool } from "@/components/tools/ElectricityBillTool";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Header } from "@/components/layout/Header";
import HomePage from "@/app/page";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

async function createSamplePdf(pages: number, name: string): Promise<File> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i += 1) {
    const page = doc.addPage([420, 595]);
    page.drawText(`Integration Page ${i + 1}`, { x: 40, y: 520, size: 16 });
  }
  const bytes = await doc.save();
  return new File([new Uint8Array(bytes)], name, { type: "application/pdf" });
}

describe("Document pipeline integration", () => {
  it("runs Inspect -> Merge -> Extract -> Watermark -> Edit/Rotate PDF end-to-end", async () => {
    const pdfA = await createSamplePdf(2, "transcript.pdf");
    const pdfB = await createSamplePdf(3, "degree.pdf");

    expect(await inspectPdfPageCount(pdfA)).toBe(2);
    expect(await inspectPdfPageCount(pdfB)).toBe(3);

    const merged = await mergePdfs([pdfA, pdfB]);
    expect(merged.pageCount).toBe(5);

    const mergedFile = new File([merged.blob], merged.filename, {
      type: "application/pdf",
    });
    const extracted = await extractPdfPages(mergedFile, "2-4");
    expect(extracted.pageCount).toBe(3);

    const extractedFile = new File([extracted.blob], extracted.filename, {
      type: "application/pdf",
    });
    const watermarked = await watermarkPdfFile(extractedFile, {
      text: "ATTESTED COPY",
      opacity: 0.3,
      angleDeg: -30,
      colorHex: "#0d6e63",
      tiled: true,
    });
    expect(watermarked.filename).toContain("-watermarked.pdf");

    const watermarkedFile = new File([watermarked.blob], watermarked.filename, {
      type: "application/pdf",
    });
    const edited = await exportEditedPdf({
      file: watermarkedFile,
      rotationsByPage: { 0: 90 },
      deletedPages: new Set([2]),
      annotations: [
        {
          id: "int-1",
          pageIndex: 0,
          type: "text",
          xPct: 0.25,
          yPct: 0.25,
          text: "Approved",
          fontSize: 16,
          colorHex: "#0f172a",
        },
      ],
    });

    expect(edited.pageCount).toBe(2);
    const verifiedPdf = await PDFDocument.load(await edited.blob.arrayBuffer());
    expect(verifiedPdf.getPageCount()).toBe(2);
    expect(verifiedPdf.getPage(0).getRotation().angle).toBe(90);
  });

  it("integrates Text -> Word (.docx) -> validation -> HTML & TXT output", async () => {
    const docxItem = await convertTextToWordDocx(
      "Office Verification Request\nCNIC Copy Attached",
      "office-letter",
    );
    const docxFile = new File([docxItem.blob], docxItem.filename, {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });

    await validateDocxUpload(docxFile);

    const htmlOut = await convertWordDocxFile(docxFile, "html");
    expect(htmlOut.previewHtml).toContain("Office Verification Request");
    expect(await htmlOut.blob.text()).toContain("CNIC Copy Attached");

    const txtOut = await convertWordDocxFile(docxFile, "txt");
    expect(await txtOut.blob.text()).toContain("Office Verification Request");
  });
});

describe("Calculator UI & clipboard integration", () => {
  it("recalculates salary tax via user input and copies exact updated summary", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    render(<TaxCalculatorTool />);

    const salaryInput = screen.getByLabelText(/Monthly Gross Salary/i);
    await user.clear(salaryInput);
    await user.type(salaryInput, "200000");

    await user.click(screen.getByRole("button", { name: /Copy Summary/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(1);
    });
    const copied = writeText.mock.calls[0]?.[0] as string;
    expect(copied).toContain("FixMyDocs Pakistan Salary Tax Summary");
    expect(copied).toContain("PKR 200,000");
    expect(copied).toContain("PKR 13,500");
    expect(copied).toContain("PKR 2,400,000");
  });

  it("updates electricity slab breakdown and auto-disables Protected above 200 units", async () => {
    const user = userEvent.setup();
    render(<ElectricityBillTool />);

    const protectedBtn = screen.getByRole("button", { name: "Protected" });
    expect(protectedBtn).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "100 units" }));
    expect(protectedBtn).not.toBeDisabled();
    await user.click(protectedBtn);
    expect(protectedBtn).toHaveAttribute("aria-pressed", "true");

    await user.click(screen.getByRole("button", { name: "350 units" }));
    expect(protectedBtn).toBeDisabled();
    expect(screen.getByText(/301–700 Units/i)).toBeInTheDocument();
  });
});

describe("Header, ThemeProvider, and Home directory integration", () => {
  it("toggles dark theme across Header/DOM/localStorage and filters 12 tools", async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Header />
        <HomePage />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole("button", { name: /Use dark theme/i }));
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("fixmydocs-theme")).toBe("dark");

    const search = screen.getByRole("searchbox", { name: /search tools/i });
    await user.type(search, "pdf to word");
    expect(
      screen.getByText("PDF to Word, JPG & Document Converter"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("Pakistan Electricity Bill Estimator"),
    ).not.toBeInTheDocument();
  });
});
