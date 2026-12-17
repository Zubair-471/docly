import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { CnicPrintTool } from "@/components/tools/CnicPrintTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "cnic-print",
  title: "CNIC Copy A4 Print Online (Front & Back)",
  description:
    "Print CNIC front and back on one A4 page at exact 85.6 × 54 mm (300 DPI) size with optional watermark. 100% browser-local privacy.",
});

export default function CnicPrintPage() {
  return (
    <ToolPageShell
      toolId="cnic-print"
      badge="Exact ID Size"
      title="CNIC & ID Card Front/Back A4 Print Maker"
      subtitle="Align both sides of your CNIC, student card, or driving license at exact CR80 (85.6 × 54 mm) proportions on one printable 300 DPI A4 sheet or PDF."
      howToUse={[
        "Upload or snap clear, well-lit photos of the front and back of your CNIC, B-Form card, student ID, or Pakistani driving license.",
        "Crop closely to the four corners of each card so there is no extra table background around the plastic edges.",
        "Optionally add a safety watermark such as 'FOR SIM VERIFICATION ONLY' or 'FOR BANK ACCOUNT OPENING — DATED' before generating.",
        "Download the ready-to-print 300 DPI A4 JPG or A4 PDF sheet and print it at 100% actual scale on any shop or home printer.",
      ]}
      whyUse={[
        "Many photocopy shops save customers' CNIC photos permanently on desktop folders—Docly builds the entire A4 print sheet strictly inside your browser's local RAM.",
        "Both front and back card images are locked to ISO/IEC 7810 ID-1 (CR80) dimensions of 85.6 × 54 mm so banks, NADRA counters, and couriers accept the proportions.",
        "A optional grayscale black-and-white print toggle reduces ink bleed on older laser printers and makes micro-text and serial numbers sharper.",
        "Instant one-tap PDF export lets you send the exact A4 file to WhatsApp for printing without the shop owner manually resizing or cropping your ID.",
      ]}
      requirements={[
        {
          label: "Physical CNIC Dimension (CR80)",
          detail: "85.6 × 54 mm (aspect ratio 1.585:1) centered on standard 210 × 297 mm A4 sheet",
        },
        {
          label: "Output Print Resolution",
          detail: "2480 × 3508 pixels (true 300 DPI A4 canvas) exported as crisp JPG or PDF",
        },
        {
          label: "Recommended Safety Practice",
          detail: "Add purpose & date watermark for SIM, courier, hotel, or property tenant copies",
        },
        {
          label: "Supported Input Cards",
          detail: "NADRA Smart CNIC, NICOP, Student ID, Driving License, or Bank Card",
        },
      ]}
      bilingual={{
        romanUrduHeading: "CNIC Front aur Back aik A4 page par kaise print karein?",
        romanUrduBody:
          "Apnay shanakhti card ki front aur back tasveer select karein, kinaron ko crop karein, aur chahain to SIM ya bank use ka watermark laga kar 300 DPI A4 PDF ya JPG download kar lein. Aap ka CNIC data kisi server par save nahi hota—printing shop par dene se pehle khud file tayyar rakhein.",
        urduHeading: "شناختی کارڈ کی دونوں سائیڈز ایک A4 صفحے پر محفوظ طریقے سے بنائیں",
        urduBody:
          "اب فوٹو کاپی شاپ پر شناختی کارڈ کی تصویر محفوظ ہونے کا خطرہ نہیں۔ اپنے موبائل سے CNIC کی فرنٹ اور بیک فوٹو اپ لوڈ کریں، اصل سائز (85.6 × 54 mm) میں A4 پیج سیٹ کریں اور واٹر مارک لگا کر فوراً پرنٹ ایبل PDF حاصل کریں۔",
        keywords: [
          "CNIC copy A4 print online",
          "shanakhti card front back print",
          "CNIC watermark print maker",
          "300 DPI A4 ID sheet",
        ],
      }}
      faqs={[
        {
          question: "How do I print CNIC front and back on one A4 page at actual size?",
          answer:
            "Upload both sides into Docly's CNIC A4 Print Maker, crop tightly to the card edges, and download the 300 DPI A4 PDF. When printing, choose 'Actual Size' or '100% Scale' in your printer dialog instead of 'Shrink to Fit' so the card prints at 85.6 × 54 mm.",
        },
        {
          question: "Does Docly upload or store my CNIC photos anywhere?",
          answer:
            "No. All cropping, A4 layout composition, grayscale filtering, and PDF creation run completely inside your phone or laptop browser memory. Nothing touches any remote server or database.",
        },
        {
          question: "Should I put a watermark on my CNIC photocopy before handing it over?",
          answer:
            "Yes, for non-biometric verifications (like hostel registration, parcel pickup, tenancy agreements, or SIM inquiries), writing or stamping the specific purpose and current date across an open area helps prevent misuse while keeping the CNIC number legible.",
        },
        {
          question: "Why should I choose black-and-white vs. color output?",
          answer:
            "Most Pakistani banks, universities, and courier hubs accept high-contrast black-and-white CNIC copies because office laser printers reproduce monochrome text and the 13-digit CNIC number clearly without color smudging.",
        },
        {
          question: "Can I use this for a Driving License, University Card, or NICOP too?",
          answer:
            "Yes. Pakistani Smart Driving Licenses, NICOP cards, and most laminated university ID cards share the exact same CR80 standard dimensions (85.6 × 54 mm), so the layout fits all of them cleanly.",
        },
      ]}
      relatedIds={[
        "watermark-qr",
        "passport-photo",
        "pdf-tools",
        "image-compressor",
      ]}
    >
      <CnicPrintTool />
    </ToolPageShell>
  );
}
