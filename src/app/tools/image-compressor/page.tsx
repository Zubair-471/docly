import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { ImageCompressorTool } from "@/components/tools/ImageCompressorTool";

export const metadata: Metadata = {
  title: "Exact-KB Image Compressor (15KB, 20KB, 50KB, 100KB)",
  description:
    "Compress photos and scanned documents to hit exact 15KB, 20KB, 50KB, or 100KB upload limits for FPSC, PPSC, NTS, university, and visa portals.",
};

export default function ImageCompressorPage() {
  return (
    <ToolPageShell
      toolId="image-compressor"
      badge="Exact KB Target"
      title="Exact-KB Image Compressor & Resizer"
      subtitle="Shrink photos and document scans under strict 15 KB, 20 KB, 50 KB, or 100 KB portal limits locally in your browser."
      guidePoints={[
        "Uses binary search over JPEG/WebP quality first to keep maximum sharpness.",
        "If an image still exceeds very small targets (like 15 KB or 20 KB), pixel dimensions automatically step down proportionally until it fits.",
        "Outputs JPEG by default since almost all government, university, and job portals require .jpg uploads.",
      ]}
      faqs={[
        {
          question: "Which size should I pick for FPSC / PPSC / NTS?",
          answer:
            "Most Pakistani job portals specify 20 KB, 30 KB, or 50 KB max in JPEG format. Check the portal instruction next to the upload button.",
        },
        {
          question: "Does this upload my CNIC or degree scans?",
          answer:
            "Never. All compression happens inside your browser memory using Canvas.",
        },
      ]}
    >
      <ImageCompressorTool />
    </ToolPageShell>
  );
}
