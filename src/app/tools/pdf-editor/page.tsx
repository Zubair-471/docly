import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PdfEditorTool } from "@/components/tools/PdfEditorTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "pdf-editor",
  title: "Free PDF Editor — Sign, Text & Redact",
  description:
    "Edit PDFs locally in your browser: add text boxes, draw or stamp PNG signatures, tick checkboxes, whiteout details, rotate, and delete pages.",
});

export default function PdfEditorPage() {
  return (
    <ToolPageShell
      toolId="pdf-editor"
      badge="Sign & Annotate"
      title="PDF Editor, Sign & Annotate Tool"
      subtitle="Fill PDF forms with text boxes, place handwritten signatures, tick checkboxes, whiteout sensitive numbers, rotate sideways scans, or delete extra pages locally."
      relatedIds={[
        "signature-maker",
        "pdf-tools",
        "pdf-compressor",
        "document-converter",
      ]}
      howToUse={[
        "Click Open PDF and select any unencrypted PDF document up to 100 MB (pages render locally via PDF.js).",
        "Use Next / Previous to jump to the target page, or click Rotate 90° / Delete Page in the top bar.",
        "Pick Add Text, Sign / Stamp, Tick (✓), Cross (✗), or Whiteout / Redact in the sidebar, set color/size, and tap anywhere on the PDF preview to stamp it.",
        "Click Export Edited PDF to save your flattened PDF document straight to your phone or computer.",
      ]}
      whyUse={[
        "Sign admission undertakings, rental agreements, or NOCs right on your phone without printing, signing with a pen, and rescanning.",
        "Whiteout / Redact lets you cleanly cover old dates, sensitive phone numbers, or unneeded fields before sharing copies.",
        "Annotations keep accurate alignment even when you rotate scanned pages 90°, 180°, or 270° before exporting.",
        "100% browser-local execution ensures contracts, salary slips, and signed ID forms never touch external servers.",
      ]}
      requirements={[
        {
          label: "Supported PDFs",
          detail: "Non-encrypted digital or scanned PDF documents up to 100 MB in size.",
        },
        {
          label: "Signature Stamp Options",
          detail: "Draw directly on the inline canvas pad or upload a PNG/JPEG signature created with Docly Signature Cleaner.",
        },
        {
          label: "Text Encoding",
          detail: "Supports English letters, numbers, and common symbols (e.g. Rs. automatically normalized from ₨); use Draw Stamp for Urdu text.",
        },
        {
          label: "Page Editing",
          detail: "Per-page 90° incremental rotation and single-page deletion included atomically in exported PDF.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Mobile par PDF Edit aur Sign Kaise Karein",
        romanUrduBody:
          "Apni PDF file kholein, sidebar se Add Text ya Sign / Stamp chunein, aur page par jahan likhna ya signature lagana hai wahan tap karein. Zaroori ho to page ghumayein ya delete kar ke nayi PDF save karein.",
        urduHeading: "موبائل پر پی ڈی ایف فارم بھریں اور دستخط لگائیں",
        urduBody:
          "کوئی بھی پی ڈی ایف کھولیں، ٹیکسٹ شامل کریں، چیک مارک لگائیں، یا اپنا دستخط پیج پر رکھیں۔ غیر ضروری صفحہ حذف کریں یا سیدھا کر کے نئی پی ڈی ایف محفوظ کر لیں۔ تمام تبدیلی آپ کے اپنے براؤزر میں ہوتی ہے۔",
        keywords: [
          "edit pdf free no upload",
          "sign pdf online Pakistan",
          "add text to pdf phone",
          "redact whiteout pdf",
        ],
      }}
      faqs={[
        {
          question: "Can I clean a phone photo of my signature before stamping it onto a PDF?",
          answer:
            "Yes. Clean your signature with Docly's Signature Cleaner tool and save as a Transparent PNG, then upload it directly in the Sign / Stamp sidebar here—or draw smoothly on the built-in pad.",
        },
        {
          question: "Do placed text and signatures stay aligned if I rotate a page?",
          answer:
            "Yes. Export coordinates automatically map onto the chosen 0°, 90°, 180°, or 270° page rotation inside pdf-lib.",
        },
        {
          question: "Can I place Urdu text inside Add Text annotations?",
          answer:
            "Standard built-in PDF Helvetica fonts only support English letters, numbers, and basic punctuation. For Urdu signatures or stamps, draw directly with the Sign / Stamp pad or convert Urdu documents through Word to PDF.",
        },
        {
          question: "How does Whiteout / Redact work?",
          answer:
            "Whiteout draws an opaque white (or black) rectangle directly over the chosen spot on the page before export. Note that for ultra-sensitive PDFs containing hidden text layers underneath, printing or converting pages to images removes underlying text completely.",
        },
        {
          question: "Is my signed PDF stored anywhere online?",
          answer:
            "Never. Once exported or closed, all annotations exist only in your downloaded PDF file.",
        },
      ]}
    >
      <PdfEditorTool />
    </ToolPageShell>
  );
}
