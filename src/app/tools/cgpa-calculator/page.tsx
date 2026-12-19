import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { CgpaCalculatorTool } from "@/components/tools/CgpaCalculatorTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "cgpa-calculator",
  title: "CGPA & GPA Calculator Pakistan (HEC + Unis)",
  description:
    "Calculate semester SGPA and cumulative CGPA with HEC, NUST, FAST, COMSATS, QAU, PU, LUMS, and UET 4.0 grading scale presets locally.",
});

export default function CgpaCalculatorPage() {
  return (
    <ToolPageShell
      toolId="cgpa-calculator"
      badge="HEC + 7 Unis"
      title="Pakistan CGPA & Semester GPA Calculator"
      subtitle="Compute semester SGPA and cumulative CGPA across multiple semesters using HEC uniform 4.0 guidelines or Pakistani university presets (NUST, FAST, COMSATS, QAU, PU, LUMS, UET)."
      howToUse={[
        "Choose your university preset (or HEC Uniform 4.0 scale) from the dropdown.",
        "Optionally enter your Previous CGPA and Completed Credit Hours to compute an updated cumulative GPA.",
        "Add courses, adjust credit hours (0.5–6), and pick each letter grade — SGPA and CGPA update instantly.",
        "Click Add Another Semester to plan multiple semesters, then copy or share your summary on WhatsApp.",
      ]}
      whyUse={[
        "Pakistani universities use noticeably different 4.0 grade-point steps (for example, NUST uses 0.50 increments, QAU awards 3.80 for A- and 3.50 for B+, COMSATS uses 3.66 for A-).",
        "Supports multi-semester planning and previous-CGPA rollups without messy Excel formulas.",
        "Runs 100% locally in your browser — no student portal login or transcript upload needed.",
      ]}
      requirements={[
        {
          label: "HEC Uniform Scale",
          detail: "A = 4.00 (85%+), A- = 3.67, B+ = 3.33, B = 3.00 ... D = 1.00 (50–53%), F = 0.00.",
        },
        {
          label: "Supported University Presets",
          detail: "HEC, NUST, FAST-NUCES, COMSATS (CUI), QAU, Punjab University (PU), LUMS, and UET Lahore.",
        },
        {
          label: "Relative vs Absolute Grading",
          detail: "Final letter grades in theory courses may follow class-relative curves set by your department.",
        },
        {
          label: "Estimate Notice",
          detail: "Always verify final CGPA and probation/graduation thresholds on your official university transcript.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "HEC aur Pakistani universities ka GPA / CGPA kaise calculate karein?",
        romanUrduBody:
          "Apni university select karein (HEC, NUST, FAST, COMSATS, QAU, PU, LUMS, UET), pichla CGPA aur credit hours optional tor par darj karein, phir har course ke credit hours aur grade chunein. SGPA aur cumulative CGPA foran update ho jata hai.",
        urduHeading: "پاکستانی یونیورسٹیوں اور HEC کا GPA / CGPA کیلکولیٹر",
        urduBody:
          "اپنی یونیورسٹی کا گریڈنگ اسکیل منتخب کریں، کریڈٹ آورز اور گریڈز درج کریں اور اپنا سمسٹر GPA اور مجموعی CGPA فوری معلوم کریں۔ حتمی تصدیق کے لیے اپنی یونیورسٹی کی آفیشل ٹرانسکرپٹ دیکھیں۔",
        keywords: [
          "HEC CGPA calculator Pakistan",
          "NUST FAST COMSATS QAU GPA calculator",
          "SGPA to CGPA calculator",
          "4.0 scale Pakistan",
        ],
      }}
      faqs={[
        {
          question: "Do all Pakistani universities use the exact same 4.0 GPA scale?",
          answer:
            "No. While all operate on a 4.00 maximum, intermediate grade points differ — for instance, NUST uses 0.50 steps (B+ = 3.50), QAU awards 3.80 for A- and 3.50 for B+, COMSATS uses 3.66 for A-, and PU/LUMS use 3.70 for A-.",
        },
        {
          question: "How is CGPA calculated across multiple semesters?",
          answer:
            "CGPA equals total quality points (sum of course credit hours × grade points across all semesters) divided by total attempted credit hours.",
        },
        {
          question: "Should I multiply CGPA by 25 to get my percentage?",
          answer:
            "CGPA × 25 is only a rough shortcut used by some employers. HEC's equivalence guidelines map CGPAs to band-based percentages — always confirm what formula the target portal or university requires.",
        },
        {
          question: "Are my grades or GPA saved anywhere online?",
          answer:
            "No. Only your selected university preset is remembered locally in your browser's localStorage.",
        },
      ]}
      relatedIds={["tax-calculator", "finance-calculators", "pdf-tools", "cnic-print"]}
    >
      <CgpaCalculatorTool />
    </ToolPageShell>
  );
}
