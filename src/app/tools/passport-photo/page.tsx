import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PassportPhotoTool } from "@/components/tools/PassportPhotoTool";

export const metadata: Metadata = {
  title: "Passport, CNIC, FPSC & Visa Photo Maker (A4 Sheet)",
  description:
    "Create Pakistan Passport, CNIC, FPSC/PPSC, US Visa, and Schengen Visa photos locally in your browser and export printable 300 DPI A4 sheets.",
};

export default function PassportPhotoPage() {
  return (
    <ToolPageShell
      toolId="passport-photo"
      badge="A4 Print Sheet"
      title="Passport, CNIC & Visa Photo Maker"
      subtitle="Crop any photo to official NADRA, FPSC/PPSC, US Visa, or UK/Schengen dimensions and generate a printable 300 DPI A4 sheet—100% locally in your browser."
      guidePoints={[
        "Pakistan Passport, CNIC, and UK/Schengen Visas use 35×45 mm (413×531 px at 300 DPI).",
        "US Visa and Diversity Visa require a 2×2 inch square (600×600 px at 300 DPI).",
        "FPSC, PPSC, and NTS online forms often require square portraits under 20 KB–50 KB (pair with our Exact-KB Compressor if needed).",
        "A4 print sheets export at 2480×3508 px with subtle cut lines for any photostat or print shop.",
      ]}
      faqs={[
        {
          question: "Are my passport or CNIC photos uploaded anywhere?",
          answer:
            "No. Cropping, brightness adjustment, and A4 sheet rendering run completely inside your browser via HTML5 Canvas.",
        },
        {
          question: "Can I print the A4 sheet at a local shop?",
          answer:
            "Yes. Download the 6-photo or 8-photo A4 sheet and print it at 100% scale (Actual Size) on A4 glossy photo paper.",
        },
      ]}
    >
      <PassportPhotoTool />
    </ToolPageShell>
  );
}
