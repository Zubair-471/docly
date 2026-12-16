import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PdfCompressorTool } from "@/components/tools/PdfCompressorTool";

export const metadata: Metadata = {
  title: "PDF Size Compressor — Shrink Scanned PDFs Under 1 MB / 2 MB",
  description:
    "Reduce PDF file size locally in your browser for HEC, NTS, FPSC, university admissions, and visa portal upload limits without uploading sensitive documents.",
};

export default function PdfCompressorPage() {
  return (
    <ToolPageShell
      toolId="pdf-compressor"
      badge="Shrink PDF"
      title="PDF Size Compressor (Under 1 MB / 2 MB)"
      subtitle="Shrink heavy scanned PDFs, degrees, and application bundles to fit strict portal upload limits while keeping every page readable."
      guidePoints={[
        "Choose Maximum Compression (96 DPI) for strict 1 MB / 2 MB upload portals, or Balanced (130 DPI) for general form submissions.",
        "Fine-tune the JPEG quality slider to balance crispness and byte reduction.",
        "Original size, compressed size, and % saved appear immediately with zero server uploads.",
      ]}
      faqs={[
        {
          question: "Which PDFs compress the most?",
          answer:
            "Phone-scanned documents, CamScanner exports, certificates, and image-heavy PDFs typically shrink by 50% to 85%. Tiny vector-only text PDFs are already compact and may not shrink further.",
        },
      ]}
    >
      <PdfCompressorTool />
    </ToolPageShell>
  );
}
