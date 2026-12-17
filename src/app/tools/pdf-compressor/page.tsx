import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PdfCompressorTool } from "@/components/tools/PdfCompressorTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "pdf-compressor",
  title: "PDF Compress Under 1MB / 2MB Online",
  description:
    "PDF compress under 1MB or 2MB offline in your browser. Shrink heavy scanned degrees, CamScanner PDFs & forms for HEC, NTS & visa portals.",
});

export default function PdfCompressorPage() {
  return (
    <ToolPageShell
      toolId="pdf-compressor"
      badge="Shrink PDF"
      title="PDF Size Compressor (Under 1 MB / 2 MB)"
      subtitle="Reduce oversized phone-scanned PDFs, attested degrees, and multi-page application bundles under strict 1 MB or 2 MB upload limits locally in your browser."
      relatedIds={[
        "pdf-tools",
        "image-compressor",
        "document-converter",
        "pdf-editor",
      ]}
      howToUse={[
        "Drop or select any non-encrypted PDF document up to 100 MB (such as scanned degrees, marksheets, or visa application packets).",
        "Pick Maximum Compression (96 DPI) for strict 1 MB limits, Balanced (130 DPI) for 2 MB limits, or Clear Print (170 DPI) for multi-page bundles.",
        "Adjust JPEG quality if needed, then click Compress PDF Locally and watch per-page progress.",
        "Compare Original vs. Compressed size and % saved, then tap Download PDF.",
      ]}
      whyUse={[
        "Phone scanner apps routinely output 5 MB–25 MB PDFs for just 6–10 degree pages, causing HEC, university, and embassy portals to reject your upload.",
        "Preserves each page's true physical A4/Letter dimensions while re-encoding bloated scanned rasters at clean readable DPI.",
        "Zero server uploads mean sensitive academic transcripts, CNIC packets, and bank letters never leave your phone or laptop.",
        "Instant before-and-after byte savings comparison plus smart notice if a PDF is already minimal vector text.",
      ]}
      requirements={[
        {
          label: "HEC & University Portals",
          detail: "Commonly limit attested degree/transcript PDFs to 1 MB, 2 MB, or 5 MB total.",
        },
        {
          label: "Maximum (96 DPI)",
          detail: "Best for long 8–20 page scanned packets that must fit strictly under 1 MB–2 MB.",
        },
        {
          label: "Balanced (130 DPI)",
          detail: "Recommended default for clear readable stamps, signatures, and normal portal limits.",
        },
        {
          label: "Encrypted / Vector Warning",
          detail: "Password-locked PDFs must be unlocked first; pure digital text PDFs are already tiny and may not compress further via rasterization.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "PDF File ka Size 1 MB se Kam Kaise Karein",
        romanUrduBody:
          "Apni heavy scanned PDF upload karein, Maximum (96 DPI) ya Balanced (130 DPI) chunein aur Compress PDF dabayein. HEC, scholarship, ya job portal ke 1 MB aur 2 MB size limit ke mutabiq chhoti aur parhne layak PDF tayar ho jaye gi.",
        urduHeading: "پی ڈی ایف فائل کا سائز 1 ایم بی سے کم کریں",
        urduBody:
          "ایچ ای سی، یونیورسٹی داخلہ یا ویزا پورٹل کے لیے بڑی اسکین شدہ پی ڈی ایف فائلوں کو باآسانی 1 یا 2 ایم بی سے کم سائز میں بدلیں۔ آپ کے کاغذات کسی سرور پر اپلوڈ نہیں ہوتے۔",
        keywords: [
          "PDF compress under 1MB",
          "reduce PDF size for HEC",
          "shrink scanned PDF mobile",
          "compress PDF under 2MB",
        ],
      }}
      faqs={[
        {
          question: "Which type of PDF shrinks the most with this tool?",
          answer:
            "Phone-camera scans, CamScanner PDFs, attested degrees, and photo-heavy forms typically compress by 50% to 85% cleanly.",
        },
        {
          question: "Why did a small Word-exported PDF stay roughly the same size?",
          answer:
            "Pure digital text PDFs with vector fonts are already ultra-compact (sometimes just 50–150 KB). Rasterizing vector text into JPEG images cannot shrink already minimal text data—Docly warns you automatically if output is not smaller.",
        },
        {
          question: "Which DPI preset should I pick for HEC document attestation uploads?",
          answer:
            "Start with Balanced (130 DPI). If the compressed PDF still exceeds HEC's size limit (such as 1 MB or 2 MB), switch to Maximum Compression (96 DPI) or lower quality slightly to 50–55%.",
        },
        {
          question: "Are my degrees and CNIC documents uploaded during compression?",
          answer:
            "No. Page rendering and JPEG re-packaging happen strictly inside your browser tab.",
        },
        {
          question: "Can I extract only required pages first to make the file even smaller?",
          answer:
            "Yes. Use Docly's PDF Merge & Split tool to remove blank or unnecessary pages before compressing here.",
        },
      ]}
    >
      <PdfCompressorTool />
    </ToolPageShell>
  );
}
