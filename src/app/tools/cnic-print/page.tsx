import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { CnicPrintTool } from "@/components/tools/CnicPrintTool";

export const metadata: Metadata = {
  title: "CNIC Front & Back A4 Print Maker (Exact 85.6 × 54 mm)",
  description:
    "Place CNIC or ID card front and back at true physical size on a 300 DPI printable A4 sheet or PDF with optional privacy verification watermark.",
};

export default function CnicPrintPage() {
  return (
    <ToolPageShell
      toolId="cnic-print"
      badge="Exact ID Size"
      title="CNIC & ID Card Front/Back A4 Print Maker"
      subtitle="Align both sides of your CNIC, student card, or driving license at exact CR80 (85.6 × 54 mm) proportions on one printable 300 DPI A4 sheet or PDF."
      guidePoints={[
        "Upload Front and Back photos (JPEG, PNG, or WebP). Cards stay strictly in your browser memory.",
        "Pick Stacked (Front over Back), Side by Side, or 2 Sets (4 cards) per A4 sheet.",
        "Add an optional privacy watermark such as 'FOR SIM VERIFICATION ONLY' before downloading as A4 JPG or PDF.",
      ]}
      faqs={[
        {
          question: "Does it print at actual physical ID card size?",
          answer:
            "Yes. The output canvas uses 2480 × 3508 px (A4 at 300 DPI) and sizes each card to 1011 × 638 px (85.6 × 54 mm) when printed at 100% / Actual Size.",
        },
      ]}
    >
      <CnicPrintTool />
    </ToolPageShell>
  );
}
