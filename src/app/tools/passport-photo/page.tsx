import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PassportPhotoTool } from "@/components/tools/PassportPhotoTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "passport-photo",
  title: "Passport Size Photo Maker Pakistan",
  description:
    "Free passport size photo maker Pakistan: crop for NADRA, FPSC, PPSC, US Visa & Schengen and export a 300 DPI A4 print sheet offline.",
});

export default function PassportPhotoPage() {
  return (
    <ToolPageShell
      toolId="passport-photo"
      badge="A4 Print Sheet"
      title="Passport, CNIC & Visa Photo Maker"
      subtitle="Crop any portrait into official Pakistan Passport / CNIC, FPSC/PPSC, US Visa, or Schengen sizes and export a ready 300 DPI A4 sheet locally on your phone."
      relatedIds={[
        "image-compressor",
        "cnic-print",
        "signature-maker",
        "pdf-tools",
      ]}
      howToUse={[
        "Tap Choose Photo and pick a clear front-facing portrait taken in bright even lighting (your photo stays inside your phone browser).",
        "Select your target preset such as Pakistan Passport / CNIC (35×45 mm), FPSC / PPSC / NTS square, US Visa (2×2 in), or Schengen Visa.",
        "Drag directly on the portrait preview inside the face guide oval, tweak zoom, brightness, or background tone, and download the single photo.",
        "Need studio prints? Tap 6 Photos (A4) or 8 Photos (A4) to export a 300 DPI printable sheet with subtle scissors cut lines.",
      ]}
      whyUse={[
        "Avoid paying repeated studio fees or waiting in photostat queues just to get a compliant passport photo for online portals or printed forms.",
        "Every crop stays 100% inside your browser using HTML5 Canvas—your personal photos and family portraits are never uploaded to any remote server.",
        "Supports exact millimeter-to-pixel 300 DPI scaling so both online submissions and local photocopy shop printers produce accurate physical prints.",
        "Combine directly with our 20 KB Image Compressor when recruitment portals reject standard studio photos over strict kilobyte file limits.",
      ]}
      requirements={[
        {
          label: "Pakistan Passport & NADRA CNIC",
          detail: "35 × 45 mm (413 × 531 px at 300 DPI), clean white or light blue background, head centered facing camera.",
        },
        {
          label: "FPSC, PPSC, NTS & SPSC Portals",
          detail: "300 × 300 px square JPEG under 20 KB–50 KB depending on portal notice; keep neutral expression without shadows.",
        },
        {
          label: "US Visa & Green Card (DV)",
          detail: "2 × 2 inches (600 × 600 px at 300 DPI) strictly on plain white/off-white background without eyeglasses.",
        },
        {
          label: "Printable 300 DPI A4 Sheet",
          detail: "2480 × 3508 px sheet packing 6 or 8 crisp copies—always ask the printer shop for Actual Size / 100% scale.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Passport aur Job Form Photo Kaise Banayein",
        romanUrduBody:
          "Apni simple mobile selfie ya portrait select karein, NADRA, FPSC, PPSC, NTS ya US Visa size chunein, aur face ko oval guide mein set kar ke foran download karein. A4 sheet par 6 ya 8 photos bana kar kisi bhi print shop se saste mein print nikalwayein.",
        urduHeading: "پاسپورٹ اور جاب فارم فوٹو گھر بیٹھے تیار کریں",
        urduBody:
          "اپنی تصویر منتخب کریں، نادرا، ایف پی ایس سی، پی پی ایس سی یا ویزا سائز چنیں اور چہرہ گائیڈ کے مطابق سیٹ کر کے ایک کلک میں سنگل فوٹو یا پرنٹ کے لیے اے فور شیٹ ڈاؤن لوڈ کریں۔ آپ کی تصویر کسی سرور پر اپلوڈ نہیں ہوتی۔",
        keywords: [
          "passport size photo maker Pakistan",
          "FPSC photo size",
          "NADRA photo maker online",
          "A4 6 photo sheet",
        ],
      }}
      faqs={[
        {
          question: "Which size preset works for NADRA passport and CNIC renewal?",
          answer:
            "Choose the Pakistan Passport / CNIC preset (35 × 45 mm, exported at 413 × 531 px 300 DPI). Keep both ears and shoulders visible against a plain white or light background.",
        },
        {
          question: "What dimensions do FPSC, PPSC, and NTS online applications ask for?",
          answer:
            "Most Pakistani testing agencies ask for a 1×1 square portrait (300 × 300 px) in JPEG format under 20 KB to 50 KB. Export the FPSC square crop here and run our Exact-KB Image Compressor if your file needs shrinking under 20 KB.",
        },
        {
          question: "Are my passport or family photos uploaded anywhere?",
          answer:
            "No. Cropping, brightness adjustment, and 300 DPI A4 sheet generation run completely inside your phone or desktop browser without network uploads.",
        },
        {
          question: "Will the dashed face oval be saved onto my downloaded photo?",
          answer:
            "Never. The face alignment oval is strictly an on-screen visual aid and is omitted completely from both single exports and A4 sheets.",
        },
        {
          question: "How should I print the 6-photo or 8-photo A4 sheet at a photocopy shop?",
          answer:
            "Download the A4 JPG file, bring it on USB or phone, and ask the shop operator to print on A4 glossy photo paper at 100% / Actual Size (not Fit to Page).",
        },
        {
          question: "Can I use a phone photo taken against a wall at home?",
          answer:
            "Yes. Stand in bright indirect daylight facing a window in front of a plain white or light wall, avoid harsh shadows behind your neck, and use our Brightness slider if the wall looks slightly dim.",
        },
      ]}
    >
      <PassportPhotoTool />
    </ToolPageShell>
  );
}
