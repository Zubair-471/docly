import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { DocumentConverterTool } from "@/components/tools/DocumentConverterTool";

export const metadata: Metadata = {
  title: "PDF to Word (.docx), JPG, Text & Word to PDF Converter",
  description:
    "Convert PDF to Word (.docx), JPG/PNG images, Text or Markdown; convert Word (.docx) to PDF/HTML; convert notes to PDF/Word; and batch convert JPG, PNG, WebP locally.",
};

export default function DocumentConverterPage() {
  return (
    <ToolPageShell
      toolId="document-converter"
      badge="All-in-One Converter"
      title="PDF to Word, JPG & Document Converter"
      subtitle="Switch seamlessly between PDF, Word (.docx), Plain Text, Markdown, HTML, JPG, PNG, and WebP completely offline inside your browser."
      guidePoints={[
        "PDF to Word offers both Editable Text (.docx) for digital PDFs and Scanned Pages (.docx) to preserve scanned forms and complex tables visually.",
        "PDF to JPG / PNG exports every page cleanly at 120, 150, or 220 DPI for web uploads or presentations.",
        "Word (.docx) to PDF & Text to PDF support full Unicode scripts (including Urdu/Arabic and symbols) cleanly via local rendering.",
      ]}
      faqs={[
        {
          question: "What happens if my PDF is a scanned photo instead of selectable text?",
          answer:
            "In Editable Text mode, FixMyDocs notifies you if no selectable text layer exists. Switching to Scanned Pages embeds crisp page images into a valid .docx Word document instead of outputting blank pages.",
        },
        {
          question: "Are my confidential Word or PDF documents uploaded anywhere?",
          answer:
            "No. Parsing and conversion run strictly inside browser memory using pdfjs-dist, docx, mammoth, and pdf-lib.",
        },
      ]}
    >
      <DocumentConverterTool />
    </ToolPageShell>
  );
}
