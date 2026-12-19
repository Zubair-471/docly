import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { DocumentConverterTool } from "@/components/tools/DocumentConverterTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "document-converter",
  title: "PDF to Word Free No Upload & JPG",
  description:
    "PDF to Word free no upload: convert PDF to .docx, JPG/PNG, or Text, Word (.docx) to formatted PDF, and JPG ↔ PNG ↔ WebP locally.",
});

export default function DocumentConverterPage() {
  return (
    <ToolPageShell
      toolId="document-converter"
      badge="All-in-One Converter"
      title="PDF to Word, JPG & Document Converter"
      subtitle="Convert PDF to Word (.docx), JPG/PNG images, Text, or Markdown; convert Word (.docx) to formatted PDF/HTML; and batch convert JPG, PNG, and WebP cleanly without server uploads."
      relatedIds={[
        "pdf-compressor",
        "pdf-editor",
        "pdf-tools",
        "image-compressor",
      ]}
      howToUse={[
        "Pick one of 5 converter tabs: PDF to Word / Text, PDF to JPG / PNG, Word (.docx) to PDF / HTML, Text to PDF & Word, or JPG ↔ PNG ↔ WebP.",
        "Upload your PDF, .docx Word file, or up to 20 images (verified immediately in browser memory).",
        "Select output quality, DPI (120, 150, or 220 DPI for PDF to JPG), or Editable vs. Scanned Pages mode for PDF to Word.",
        "Run the local conversion and save single outputs or all converted files at once.",
      ]}
      whyUse={[
        "Eliminates risky third-party converter sites that ask for email addresses or store private CVs, legal drafts, and offer letters.",
        "Handles BOTH selectable-text PDFs (Editable Word mode) and scanned camera PDFs (Scanned Pages Word mode embedding crisp page snapshots).",
        "Supports basic formatting (headings, bold/italic, lists, simple tables) when converting Word (.docx) files into PDF—pages are rendered via Canvas for Unicode/Urdu glyph support, so output PDF text may not be selectable.",
        "Batch converts up to 20 images between JPG, PNG, and WebP without artificial daily caps.",
      ]}
      requirements={[
        {
          label: "PDF to Word (.docx)",
          detail: "Supports digital text PDFs (Editable Text mode) and image/CamScanner PDFs (Scanned Pages mode).",
        },
        {
          label: "Word (.docx) to PDF",
          detail: "Requires standard .docx format (Office 2007+ / Google Docs export); legacy .doc binary files are not supported.",
        },
        {
          label: "PDF to JPG / PNG",
          detail: "Exports every page at 120 DPI (compact), 150 DPI (standard), or 220 DPI (sharp presentation quality).",
        },
        {
          label: "Text → PDF / Word (.docx)",
          detail: "Paste plain text or notes to generate a printable A4 PDF or editable .docx document locally.",
        },
        {
          label: "Image Batch Limits",
          detail: "Convert up to 20 JPEG, PNG, or WebP files at once with dimensions clamped safely at 3600 px max side.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "PDF ko Word ya JPG mein Baghair Upload Badlein",
        romanUrduBody:
          "Apni PDF file select karein aur foran editable Word (.docx), JPG photos, ya Text mein convert karein. Word (.docx) resume ya assignment ko bhi formatted PDF mein badal sakte hain—bina internet server par bhejay.",
        urduHeading: "پی ڈی ایف کو ورڈ یا تصویر میں مفت تبدیل کریں",
        urduBody:
          "اب اپنا سی وی، اسائنمنٹ یا سرکاری فارم کسی آن لائن سرور پر اپلوڈ کیے بغیر براہِ راست اپنے براؤزر میں پی ڈی ایف سے ورڈ یا جے پی جی میں بدلیں۔ اسکین شدہ پی ڈی ایف کے لیے اسکینڈ پیجز موڈ استعمال کریں۔",
        keywords: [
          "PDF to Word free no upload",
          "Word to PDF converter offline",
          "PDF to JPG high quality",
          "PNG to WebP batch converter",
        ],
      }}
      faqs={[
        {
          question: "What happens if my PDF is a scanned photo with no selectable text?",
          answer:
            "In Editable Text mode, Docly warns you if no selectable text layer exists. Switching to Scanned Pages embeds crisp rendered page images inside a valid .docx Word document instead of creating blank pages.",
        },
        {
          question: "How does Word (.docx) to PDF handle formatting and selectable text?",
          answer:
            "Docly parses .docx structure via mammoth into basic formatted HTML blocks (headings, bold/italic, lists, simple tables) and renders Unicode-complete pages (including Urdu/Arabic) via Canvas into PDF. Complex Word layouts may shift, and canvas-rendered PDF text may not be selectable.",
        },
        {
          question: "Can I convert old Microsoft Word .doc files?",
          answer:
            "Only modern .docx files are supported inside the browser. Open older .doc files in Word, LibreOffice, or Google Docs and save as .docx first.",
        },
        {
          question: "Are my confidential resumes or contracts uploaded anywhere?",
          answer:
            "No. All parsing and generation happen inside your device browser using pdfjs-dist, docx, mammoth, and pdf-lib.",
        },
        {
          question: "Which DPI setting is best for PDF to JPG conversion?",
          answer:
            "Use 150 DPI for readable WhatsApp or web sharing, 120 DPI for smaller email attachments, and 220 DPI for crisp zoomed diagrams.",
        },
      ]}
    >
      <DocumentConverterTool />
    </ToolPageShell>
  );
}
