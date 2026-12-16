import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { WatermarkQrTool } from "@/components/tools/WatermarkQrTool";

export const metadata: Metadata = {
  title: "Document Watermark (Image/PDF) & WhatsApp QR Poster Maker",
  description:
    "Stamp protective diagonal watermarks onto CNIC copies or PDFs locally, and generate printable QR codes and posters for WhatsApp chat links, Wi-Fi, or URLs.",
};

export default function WatermarkQrPage() {
  return (
    <ToolPageShell
      toolId="watermark-qr"
      badge="Protect & Share"
      title="Document Watermark & Printable QR Card Maker"
      subtitle="Protect sensitive ID scans and PDFs with custom text watermarks before sharing, or generate clean QR codes and printable posters for WhatsApp, Wi-Fi, or links."
      guidePoints={[
        "Document / Image Watermark works on both JPEG/PNG/WebP images and multi-page PDFs with custom text, opacity, angle, and color.",
        "QR & WhatsApp Card Maker builds direct wa.me chat links with prefilled messages, Wi-Fi login QR codes, or URLs.",
        "Export crisp QR PNG, resolution-independent SVG, or a ready-to-print shop poster card.",
      ]}
      faqs={[
        {
          question: "Why watermark CNIC or bank documents before sending on WhatsApp?",
          answer:
            "Adding a purpose and date watermark like 'FOR ACCOUNT OPENING ONLY – DEC 2026' helps prevent unauthorized reuse of your identity copy.",
        },
      ]}
    >
      <WatermarkQrTool />
    </ToolPageShell>
  );
}
