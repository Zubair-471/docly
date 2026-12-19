import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { AggregateCalculatorTool } from "@/components/tools/AggregateCalculatorTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "aggregate-calculator",
  title: "Merit & Aggregate Calculator Pakistan",
  description:
    "Calculate university admission merit aggregate with custom Matric, FSc/HSSC, and entry test percentage weights locally in your browser.",
});

export default function AggregateCalculatorPage() {
  return (
    <ToolPageShell
      toolId="aggregate-calculator"
      badge="Custom Weights"
      title="Pakistan Merit & Aggregate Calculator"
      subtitle="Build any admission merit formula by entering your own Matric, FSc / A-Level, and Entry Test marks plus the exact percentage weights from your target university."
      howToUse={[
        "Enter your obtained and total marks for Matric/SSC, FSc/HSSC, and your Entry Test.",
        "Adjust the Weight (%) fields to match the formula published in your target university's current prospectus (set any unused component to 0%).",
        "Confirm the total formula weight equals 100%, then review each component's weighted contribution and overall aggregate.",
        "Copy or share your aggregate summary directly on WhatsApp.",
      ]}
      whyUse={[
        "Universities frequently adjust entry-test vs FSc weights between admission cycles — custom weights keep your estimate accurate instead of relying on outdated hardcoded presets.",
        "Live validation alerts you immediately if your weights do not add up to 100%.",
        "Runs 100% locally in your browser with your last-used weights remembered on your device.",
      ]}
      requirements={[
        {
          label: "Formula Structure",
          detail: "(Matric% × W1) + (FSc% × W2) + (Test% × W3), where W1 + W2 + W3 = 100%.",
        },
        {
          label: "2-Component Merit",
          detail: "Set an unused weight (such as Matric) to 0% when a program only counts FSc and Test.",
        },
        {
          label: "Official Weights",
          detail: "Always check the current year's admission notice or prospectus for exact official weightages.",
        },
        {
          label: "Privacy",
          detail: "Marks stay strictly in your browser; nothing is uploaded or logged.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Matric, FSc aur Entry Test se aggregate kaise nikalain?",
        romanUrduBody:
          "Apne Matric, FSc aur Entry Test ke marks darj karein aur target university ke prospectus ke mutabiq har hissay ka weight (%) set karein. Agar weights ka total 100% ho to sahi merit aggregate foran nikal aata hai.",
        urduHeading: "پاکستان ایڈمیشن میرٹ اور ایگریگیٹ کیلکولیٹر",
        urduBody:
          "میٹرک، ایف ایس سی اور انٹری ٹیسٹ کے نمبر درج کریں اور متعلقہ یونیورسٹی کے آفیشل وزن (٪) کے مطابق اپنا میرٹ ایگریگیٹ فوری معلوم کریں۔",
        keywords: [
          "merit aggregate calculator Pakistan",
          "university aggregate formula builder",
          "matric FSc entry test percentage calculator",
        ],
      }}
      faqs={[
        {
          question: "Why are there no hardcoded university presets?",
          answer:
            "Universities revise admission weightages between programs and years. Entering the exact weights from your target program's current prospectus avoids outdated or inaccurate assumptions.",
        },
        {
          question: "What if my university uses FSc Part-1 marks instead of complete FSc?",
          answer:
            "Enter your Part-1 obtained marks and Part-1 total marks (for example, 510 / 550 or 510 / 560) in the FSc fields — the percentage scales automatically.",
        },
        {
          question: "What if my formula does not include Matric?",
          answer:
            "Simply set the Matric Weight (%) to 0 and split 100% across FSc and Entry Test.",
        },
      ]}
      relatedIds={["cgpa-calculator", "passport-photo", "image-compressor", "pdf-tools"]}
    >
      <AggregateCalculatorTool />
    </ToolPageShell>
  );
}
