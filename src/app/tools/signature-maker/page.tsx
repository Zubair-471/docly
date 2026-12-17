import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { SignatureMakerTool } from "@/components/tools/SignatureMakerTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "signature-maker",
  title: "Online Signature Cleaner & Resizer (PNG/JPG)",
  description:
    "Convert a phone photo or screen drawing into a crisp transparent PNG signature or under-20 KB white-background JPG for FPSC and NTS forms.",
});

export default function SignatureMakerPage() {
  return (
    <ToolPageShell
      toolId="signature-maker"
      badge="Transparent PNG"
      title="Signature Cleaner & Form Resizer"
      subtitle="Turn a phone photo of your handwritten signature on paper—or a fresh screen drawing—into a clean white-background JPG under 20 KB or transparent PNG for signing PDFs."
      howToUse={[
        "Sign with a dark blue or black pen on plain white paper and snap a close-up photo, or draw directly on your screen using the built-in signature pad.",
        "Adjust the background threshold slider until shadows, paper grain, and ruled lines vanish completely, leaving only dark, crisp ink strokes.",
        "Select either 'Transparent PNG' to overlay cleanly on top of contracts and PDF letters, or 'White JPG Under 20 KB' for online admission portals.",
        "Download your cleaned signature file in one tap, or open Docly's PDF Editor to place it directly onto your document.",
      ]}
      whyUse={[
        "Phone photos of paper signatures almost always turn gray and shadowed on forms; adaptive threshold cleaning restores a pure #FFFFFF white or transparent background.",
        "Pakistani job portals (FPSC, PPSC, NTS, CTS, HEC) and bank KYC forms frequently require separate signature uploads under 20 KB—our automatic KB cap guarantees acceptance.",
        "Because your personal signature is sensitive biometric and legal identity data, keeping extraction 100% inside local browser memory ensures zero cloud exposure.",
        "Automatic tight bounding-box trimming removes excess blank margins so your signature scales cleanly inside small form signature boxes.",
      ]}
      requirements={[
        {
          label: "Transparent Output (PDF Signing)",
          detail: "32-bit PNG with alpha transparency—overlays naturally over form lines and seals",
        },
        {
          label: "Portal Upload Output",
          detail: "Pure white-background JPG compressed under 20 KB (standard 300 × 100 px ratio)",
        },
        {
          label: "Best Paper Photo Tip",
          detail: "Use unlined white A4 paper with black/dark blue gel pen near daylight window",
        },
        {
          label: "Privacy Guarantee",
          detail: "Zero server uploads—signature never transmitted across the internet",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Kaghaz par kiye gaye signature ko clean PNG ya 20 KB JPG kaise banayein?",
        romanUrduBody:
          "Saaf safaid kaghaz par neelay ya kaalay pen se dastakhat karein aur mobile se photo kheench kar yahan upload karein, ya seedha screen par sign karein. Background threshold adjust karne se kaghaz ka saya khatam ho jayega aur aap Transparent PNG ya 20 KB se kam JPG download kar sakenge.",
        urduHeading: "کاغذ پر کیے گئے دستخط کو صاف Transparent PNG یا فارم JPG میں بدلیں",
        urduBody:
          "ملازمت اور داخلے کے آن لائن فارمز یا پی ڈی ایف دستاویزات پر لگانے کے لیے اپنے ہاتھ کے دستخط کی تصویر کا سایہ ختم کریں، بیک گراؤنڈ بالکل سفید یا شفاف (Transparent) بنائیں اور فوراً ڈاؤن لوڈ کریں۔",
        keywords: [
          "transparent signature PNG maker",
          "signature photo background remover",
          "FPSC signature size under 20KB",
          "digital signature cleaner Pakistan",
        ],
      }}
      faqs={[
        {
          question: "How do I make a transparent signature from a phone photo of paper?",
          answer:
            "Take a photo of your signature on blank white paper in even light, upload it to Docly's Signature Cleaner, and raise the threshold slider slightly until the gray paper texture turns transparent while your ink stays solid.",
        },
        {
          question: "When should I download Transparent PNG vs. White-Background JPG?",
          answer:
            "Use Transparent PNG when pasting your signature onto Word documents, PDF application forms, or digital letters so the signature sits cleanly above horizontal lines. Choose White-Background JPG when an online upload box explicitly asks for a JPG/JPEG under 20 KB or 50 KB.",
        },
        {
          question: "Can I draw my signature with my finger or mouse instead of taking a photo?",
          answer:
            "Yes. Switch to the Draw tab to sketch your signature directly on your smartphone touchscreen or trackpad with adjustable ink color and stroke thickness.",
        },
        {
          question: "Why does my paper photo still show faint gray specks around the signature?",
          answer:
            "Uneven indoor shadows or lined notebook paper create mid-gray noise. Try shooting near a bright window without flash, and nudge the ink-threshold control slightly higher so faint paper fibers drop out cleanly.",
        },
        {
          question: "Is it safe to clean my legal bank or university signature online?",
          answer:
            "With traditional online background removers, your signature image gets sent to external cloud APIs. Docly executes pixel thresholding on an HTML5 Canvas locally inside your device browser, so your signature never leaves your phone or computer.",
        },
      ]}
      relatedIds={[
        "pdf-editor",
        "passport-photo",
        "image-compressor",
        "cnic-print",
      ]}
    >
      <SignatureMakerTool />
    </ToolPageShell>
  );
}
