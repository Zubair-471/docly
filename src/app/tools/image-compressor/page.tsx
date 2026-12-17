import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { ImageCompressorTool } from "@/components/tools/ImageCompressorTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "image-compressor",
  title: "Compress Image to 20KB, 50KB or 100KB",
  description:
    "Compress image to 20KB, 15KB, 30KB, 50KB, or 100KB online for FPSC, PPSC, NTS, and university forms. Browser-local JPG & WebP resizer with no uploads.",
});

export default function ImageCompressorPage() {
  return (
    <ToolPageShell
      toolId="image-compressor"
      badge="Exact KB Target"
      title="Exact-KB Image Compressor & Resizer"
      subtitle="Compress image to 20KB, 15KB, 30KB, 50KB, or 100KB online for job forms, university admissions, and government portals directly inside your browser."
      relatedIds={[
        "passport-photo",
        "signature-maker",
        "pdf-compressor",
        "cnic-print",
      ]}
      howToUse={[
        "Upload or drop your JPEG, PNG, or WebP photo or scanned slip (maximum 40 MB; verified locally for safe decoding).",
        "Click a preset limit like 15 KB, 20 KB, 30 KB, 50 KB, or 100 KB, or enter any custom KB cap printed on your application form.",
        "Keep JPEG format for official recruitment portals (or pick WebP for smallest size) and choose a max dimension if needed.",
        "Review the compressed preview and final byte count, then download your under-target image cleanly from the sticky button.",
      ]}
      whyUse={[
        "Ordinary image compressors guess random percentages and force you to retry 4 or 5 times before landing under a strict 20 KB limit.",
        "Docly runs automatic binary search over JPEG/WebP quality first and proportionally steps down pixels only when needed to hit exact KB caps cleanly.",
        "CNIC photos, fee challans, degrees, and student portraits stay privately inside your device browser without touching external servers.",
        "Clear original-vs-compressed byte readouts confirm immediately that your file meets the portal upload limit before you submit.",
      ]}
      requirements={[
        {
          label: "FPSC / PPSC / SPSC Forms",
          detail: "Typically max 20 KB or 30 KB in JPEG (.jpg) format for both candidate photo and fee challan scan.",
        },
        {
          label: "NTS / PTS / OTS Registrations",
          detail: "Usually 50 KB to 100 KB JPEG limit for passport picture and educational certificate previews.",
        },
        {
          label: "University Admission Portals",
          detail: "Commonly 100 KB or 200 KB max JPEG/PNG for matric/FSc marksheets and domicile copies.",
        },
        {
          label: "Output Format Compatibility",
          detail: "JPEG works on 99% of Pakistani government websites; WebP offers smaller files for modern web uploads.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Photo ya Document ko 20 KB se Kam Kaise Karein",
        romanUrduBody:
          "Apni tasveer select karein aur 20 KB, 30 KB, ya 50 KB button dabayein. Docly khud image ki quality aur size adjust kar ke bilkul limit ke andar clear JPG file bana deta hai, bina kisi upload ke.",
        urduHeading: "تصویر کا سائز 20 یا 50 کے بی سے کم کریں",
        urduBody:
          "ایف پی ایس سی، پی پی ایس سی، این ٹی ایس یا یونیورسٹی فارم کے لیے اپنی تصویر کا سائز مقررہ حد کے مطابق کم کریں۔ یہ ٹول مکمل طور پر آپ کے موبائل براؤزر میں کام کرتا ہے اور تصویر کہیں اپلوڈ نہیں ہوتی۔",
        keywords: [
          "compress image to 20kb",
          "resize photo under 50kb",
          "FPSC image size reducer",
          "reduce jpg size in kb",
        ],
      }}
      faqs={[
        {
          question: "How do I compress an image to exactly under 20 KB without making it unreadable?",
          answer:
            "Select 20 KB and keep Max Width at 1200 px first. Docly uses binary search on JPEG compression to keep text and faces as sharp as possible while strictly landing below 20 KB.",
        },
        {
          question: "What if my scanned certificate is still larger than 15 KB?",
          answer:
            "Our engine automatically steps pixel width down proportionally when minimum JPEG quality alone cannot reach tiny targets like 15 KB or 20 KB, ensuring the final file passes strict portal checks.",
        },
        {
          question: "Which output format should I choose for government job forms?",
          answer:
            "Choose JPEG (default). Almost all Pakistani and international admission portals expect .jpg files rather than .webp.",
        },
        {
          question: "Can I resize a signature image under 20 KB too?",
          answer:
            "Yes, or use our dedicated Signature Cleaner tool if you photographed your signature on paper and want grey shadows removed before resizing under 20 KB.",
        },
        {
          question: "Are my CNIC, challan, or marksheet scans uploaded to a server?",
          answer:
            "No. Canvas decoding and binary-search compression run strictly inside your browser tab.",
        },
      ]}
    >
      <ImageCompressorTool />
    </ToolPageShell>
  );
}
