import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PdfToolkit } from "@/components/tools/PdfToolkit";

export const metadata: Metadata = {
  title: "Client-Side PDF Merge, Split & Images to PDF",
  description:
    "Convert photos to A4 PDF, merge multiple PDFs, and extract page ranges completely offline inside your browser.",
};

export default function PdfToolsPage() {
  return (
    <ToolPageShell
      toolId="pdf-tools"
      badge="100% Private"
      title="Client-Side PDF Toolkit"
      subtitle="Turn scanned images into A4 PDFs, merge multiple PDF files, or extract specific pages—powered locally by pdf-lib with zero file uploads."
      guidePoints={[
        "Images to PDF supports JPEG, PNG, and WebP, automatically scaling images cleanly onto A4 pages or keeping exact image dimensions.",
        "Merge PDFs lets you reorder files before combining them into one document.",
        "Split / Extract Pages supports comma-separated pages and ranges like 1-3, 5, 8-10.",
      ]}
      faqs={[
        {
          question: "Are my PDFs sent to a server?",
          answer:
            "No. All PDF parsing, merging, and page copying runs locally inside your browser using pdf-lib.",
        },
        {
          question: "Why might a password-protected PDF fail to load?",
          answer:
            "Encrypted PDFs require decryption before merging or extracting pages; remove the password first if you own the file.",
        },
      ]}
    >
      <PdfToolkit />
    </ToolPageShell>
  );
}
