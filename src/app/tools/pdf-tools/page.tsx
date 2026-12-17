import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PdfToolkit } from "@/components/tools/PdfToolkit";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "pdf-tools",
  title: "Merge PDF, Split Pages & Images to PDF",
  description:
    "Merge PDFs, split or extract specific pages, reorder & rotate sheets, or combine JPG/PNG photos into one A4 PDF offline on your phone.",
});

export default function PdfToolsPage() {
  return (
    <ToolPageShell
      toolId="pdf-tools"
      badge="100% Private"
      title="Client-Side PDF Merge & Split Toolkit"
      subtitle="Turn phone scans into A4 PDFs, merge up to 25 PDF documents, extract specific page ranges, or reorder and rotate pages—100% locally in your browser."
      relatedIds={[
        "pdf-compressor",
        "pdf-editor",
        "document-converter",
        "cnic-print",
      ]}
      howToUse={[
        "Switch between Images to PDF, Merge PDFs, Split / Extract Pages, and Reorder & Rotate Pages at the top.",
        "In Images to PDF, add multiple JPG/PNG/WebP photos, sort their sequence with up/down arrows, and pick A4 Fit or Original Size.",
        "In Merge PDFs, pick up to 25 PDF documents and arrange their order before combining them into one file.",
        "In Split / Extract, enter ranges such as 1-3, 5, odd, or even; or open Reorder & Rotate to flip rotated scans by 90° and remove unwanted sheets.",
      ]}
      whyUse={[
        "Replaces 4 separate heavy online PDF sites inside one lightweight offline-ready page with no file count timers or watermarks.",
        "Keeps sensitive academic transcripts, affidavits, bank statements, and scanned degrees completely private inside your browser.",
        "Supports odd/even extraction and per-page 90° rotation so upside-down mobile scans fix cleanly before submission.",
        "Built-in memory caps protect mid-range Android devices from browser crashes on huge PDF batches.",
      ]}
      requirements={[
        {
          label: "Supported Input Formats",
          detail: "Standard PDF documents (max 100 MB each) and JPG, PNG, or WebP images (max 40 MB each).",
        },
        {
          label: "Merge & Reorder Caps",
          detail: "Merge up to 25 PDF files in one run; reorder/duplicate up to 200 total pages cleanly per export.",
        },
        {
          label: "Split Range Syntax",
          detail: "Supports single pages (4), hyphen ranges (1-5), keywords (odd, even), or combinations like 1-2, 6, odd.",
        },
        {
          label: "Encrypted PDF Note",
          detail: "Password-locked bank or NADRA PDFs must be unlocked before pdf-lib can read or merge their pages.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Images se PDF Banayein ya PDF Merge aur Split Karein",
        romanUrduBody:
          "Mobile se kheenchay hue documents ki tasveerein ek A4 PDF mein jorein, alag alag PDFs ko ek file mein merge karein, ya zaroori pages (1-3, odd, even) alag nikal lein. Sab kuch phone ke andar hota hai.",
        urduHeading: "تصاویر سے پی ڈی ایف بنائیں یا فائلز جوڑیں اور تقسیم کریں",
        urduBody:
          "اپنے اسناد، فارمز یا دستاویزات کی تصاویر کو ایک صاف اے فور پی ڈی ایف میں بدلیں، متعدد پی ڈی ایف فائلز کو آپس میں جوڑیں، یا صرف مطلوبہ صفحات الگ نکالیں۔ کوئی فائل انٹرنیٹ پر اپلوڈ نہیں ہوتی۔",
        keywords: [
          "merge pdf free no upload",
          "images to a4 pdf",
          "split pdf pages online",
          "rotate pdf pages locally",
        ],
      }}
      faqs={[
        {
          question: "Are my PDFs or scanned certificates sent to any cloud server?",
          answer:
            "Never. Every operation runs locally inside your browser using dynamically loaded pdf-lib.",
        },
        {
          question: "How do I combine Matric, Inter, and Bachelor transcripts into one PDF?",
          answer:
            "Open Merge PDFs (if they are already PDFs) or Images to PDF (if they are phone photos), drag or move them into chronological order, and export.",
        },
        {
          question: "Why did my bank statement PDF fail to merge or split?",
          answer:
            "Many bank e-statements and government e-certificates are encrypted with a password. Print/save an unlocked copy locally first, then merge or split it cleanly.",
        },
        {
          question: "Can I extract only odd or even pages cleanly?",
          answer:
            "Yes. In Split / Extract Pages, type odd or even (or mix like 1-2, even) to extract only matching pages.",
        },
        {
          question: "What page size does Images to PDF use?",
          answer:
            "By default it scales each image cleanly onto standard A4 pages (595.28 × 841.89 pt) with neat margins, or you can switch to Original Size.",
        },
      ]}
    >
      <PdfToolkit />
    </ToolPageShell>
  );
}
