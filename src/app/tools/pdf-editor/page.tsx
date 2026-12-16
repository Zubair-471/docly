import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PdfEditorTool } from "@/components/tools/PdfEditorTool";

export const metadata: Metadata = {
  title: "Free PDF Editor — Add Text, Sign, Checkmarks, Redact & Rotate",
  description:
    "Edit PDFs locally in your browser: add text boxes, place PNG/JPEG signatures, tick checkboxes, whiteout sensitive numbers, rotate, or delete pages without server uploads.",
};

export default function PdfEditorPage() {
  return (
    <ToolPageShell
      toolId="pdf-editor"
      badge="Sign & Annotate"
      title="PDF Editor, Sign & Annotate Tool"
      subtitle="Add text stamps, place your PNG/JPEG signature, tick checkboxes, whiteout sensitive details, rotate, or delete PDF pages—100% locally in your browser."
      guidePoints={[
        "Open any non-encrypted PDF and navigate between pages using Previous / Next.",
        "Pick Add Text, Sign / Stamp, Tick (✓), Cross (✗), or Whiteout / Redact in the sidebar, then click directly on the page where you want to place it.",
        "Use Rotate or Delete Page controls at the top of the viewer, then click Export Edited PDF.",
      ]}
      faqs={[
        {
          question: "Can I draw or clean my signature before stamping it on a PDF?",
          answer:
            "Yes. Use FixMyDocs's Signature Cleaner tool to draw or clean a phone photo into a transparent PNG, then upload it directly into the Sign / Stamp tool here.",
        },
        {
          question: "Do rotated pages keep placed annotations aligned?",
          answer:
            "Yes. Annotations map visual coordinates onto the exported page rotation automatically via pdf-lib.",
        },
      ]}
    >
      <PdfEditorTool />
    </ToolPageShell>
  );
}
