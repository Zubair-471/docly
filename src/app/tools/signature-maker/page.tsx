import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { SignatureMakerTool } from "@/components/tools/SignatureMakerTool";

export const metadata: Metadata = {
  title: "Signature Cleaner, Transparent PNG & Form Resizer (< 20 KB)",
  description:
    "Draw or upload a signature photo, remove grey paper background for crisp black/blue ink on white or transparent PNG, and resize for FPSC/PPSC/NTS forms.",
};

export default function SignatureMakerPage() {
  return (
    <ToolPageShell
      toolId="signature-maker"
      badge="Transparent PNG"
      title="Signature Cleaner & Form Resizer"
      subtitle="Turn a phone photo of your handwritten signature on paper—or a fresh screen drawing—into a clean white-background JPG under 20 KB or transparent PNG for signing PDFs."
      guidePoints={[
        "Upload a photo taken on plain white paper, then adjust Paper Cleanup Threshold until shadows disappear.",
        "Switch between Deep Black, Ballpoint Blue, or Original ink color, and choose 200 × 60 px (FPSC/NTS) or larger presets.",
        "Enable transparent PNG export to reuse your signature cleanly inside FixMyDocs's PDF Editor.",
      ]}
      faqs={[
        {
          question: "How do I get the cleanest background removal from a phone photo?",
          answer:
            "Sign with a dark pen on unlined white paper in bright even lighting, then raise the Paper Cleanup Threshold slightly until grey shadows disappear without thinning the signature.",
        },
      ]}
    >
      <SignatureMakerTool />
    </ToolPageShell>
  );
}
