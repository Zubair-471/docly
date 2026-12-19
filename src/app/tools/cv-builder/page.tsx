import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { CvBuilderTool } from "@/components/tools/CvBuilderTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "cv-builder",
  title: "ATS CV & Resume Builder (English & Urdu)",
  description:
    "Build clean, ATS-friendly single-column CVs and resumes in English or Urdu (RTL) with instant local PDF export and zero data stored.",
});

export default function CvBuilderPage() {
  return (
    <ToolPageShell
      toolId="cv-builder"
      badge="ATS Friendly"
      title="CV & Resume Builder (English & Urdu)"
      subtitle="Create clean, single-column ATS-ready resumes with Classic and Modern templates, full Urdu RTL preview support, and browser-local PDF export."
      howToUse={[
        "Choose Classic ATS or Modern Compact template and pick English or Urdu (RTL).",
        "Enter your contact info, summary, experience bullets, education, skills, and certifications.",
        "Preview your A4 resume live on the right side.",
        "Click Download ATS PDF (English) or Print / Save PDF (best for Urdu script ligatures).",
      ]}
      whyUse={[
        "Single-column layout parses cleanly through automated Applicant Tracking Systems (ATS).",
        "Supports both English and Urdu RTL resumes without uploading your personal phone number or address.",
        "Memory-only: refreshing the page clears all entered fields.",
      ]}
      requirements={[
        {
          label: "Templates",
          detail: "Classic ATS (centered serif-style spacing) and Modern Compact (left-aligned accent rules).",
        },
        {
          label: "Languages",
          detail: "English vector PDF via pdf-lib; Urdu RTL print-ready PDF via browser print dialog.",
        },
        {
          label: "Privacy",
          detail: "100% browser-local with zero localStorage persistence or server uploads.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "ATS-friendly CV aur Urdu Resume kaise banayein?",
        romanUrduBody:
          "Apna ATS-friendly CV ya Resume bilkul free aur private banayen. English ke liye seedha PDF download karein aur Urdu ke liye Print / Save as PDF use karein.",
        urduHeading: "انگریزی اور اردو سی وی میکر",
        urduBody:
          "اپنا صاف ستھرا اور اے ٹی ایس دوست سی وی یا ریزیومے انگریزی یا اردو میں براؤزر کے اندر ہی مفت بنائیں۔ آپ کا ڈیٹا کسی سرور پر محفوظ نہیں ہوتا۔",
        keywords: [
          "ATS CV builder Pakistan",
          "Urdu resume maker PDF",
          "free browser CV maker",
        ],
      }}
      faqs={[
        {
          question: "Why use Print / Save as PDF for Urdu CVs?",
          answer:
            "Standard client-side PDF fonts cannot shape Urdu Nastaliq ligatures properly. Printing via your browser preserves crisp RTL Urdu shaping cleanly.",
        },
        {
          question: "Are my CV details saved anywhere?",
          answer:
            "No. Everything stays purely in React memory during your session and is cleared on refresh.",
        },
      ]}
      relatedIds={["passport-photo", "signature-maker", "image-compressor", "pdf-tools"]}
    >
      <CvBuilderTool />
    </ToolPageShell>
  );
}
