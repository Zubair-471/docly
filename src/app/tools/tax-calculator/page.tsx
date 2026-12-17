import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { TaxCalculatorTool } from "@/components/tools/TaxCalculatorTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "tax-calculator",
  title: "FBR Salary Tax Calculator Pakistan (2025-26)",
  description:
    "Calculate monthly and annual FBR salary tax deductions and compare 0.25% PSEB IT export tax vs. 1% standard freelance tax rates.",
});

export default function TaxCalculatorPage() {
  return (
    <ToolPageShell
      toolId="tax-calculator"
      badge="FY 2025–26"
      title="Pakistan Salary & Freelancer Tax Calculator"
      subtitle="Estimate monthly & annual FBR income tax deductions for salaried employees and compare 0.25% PSEB-registered vs. 1% standard IT export tax."
      howToUse={[
        "Select 'Salaried Employee' if your tax is deducted by a Pakistani employer on your monthly payslip, or choose 'Freelancer / IT Exporter'.",
        "Enter your gross monthly or annual salary in PKR (excluding tax-exempt allowances if your payroll excludes medical allowance up to 10% of basic).",
        "Switch between the standard salaried tax slabs, surcharge rules for income above Rs. 10 Million, and export remittance options (0.25% PSEB vs. 1%).",
        "Inspect the exact monthly tax deduction, net take-home pay, effective tax rate percentage, and progressive slab-by-slab breakdown immediately.",
      ]}
      whyUse={[
        "Budget-year FBR tax brackets use progressive marginal slabs plus a 10% surcharge above Rs. 10 Million—manual Excel formulas often miscalculate bracket edges.",
        "Remote software engineers, Upwork/Fiverr freelancers, and agencies receiving foreign IT remittances via bank PRC can compare 0.25% PSEB tax savings vs. 1% standard tax.",
        "Shows both monthly payslip withholding and full 12-month fiscal year liability (July 1 – June 30) side by side with zero spreadsheet confusion.",
        "Your salary figure and freelance earnings stay completely private inside your browser without entering phone numbers or CNIC details.",
      ]}
      requirements={[
        {
          label: "Pakistan Fiscal Year",
          detail: "July 1, 2025 – June 30, 2026 progressive FBR salaried reference slabs",
        },
        {
          label: "Salaried Tax-Free Threshold",
          detail: "Annual taxable salary up to PKR 600,000 (PKR 50,000/month) = Rs. 0 tax",
        },
        {
          label: "High-Income Surcharge",
          detail: "Additional 9% / 10% surcharge rules reflected where annual taxable income exceeds PKR 10M",
        },
        {
          label: "IT & Software Export Remittance",
          detail: "0.25% final withholding (valid PSEB registration) vs. 1.0% without PSEB certificate",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Pakistan mein mahana salary tax aur freelance export tax ka hisab",
        romanUrduBody:
          "Apni mahana ya salana tankhwa darj karein aur dekhein ke FY 2025-26 ke FBR slabs ke mutabiq har mahine kitna income tax katega aur hath mein net salary kitni aayegi. Agar aap IT freelancer ya software exporter hain to 0.25% PSEB aur 1% bank tax ka farq bhi check kar sakte hain.",
        urduHeading: "پاکستان تنخواہ دار اور فری لانسرز کے لیے انکم ٹیکس کیلکولیٹر",
        urduBody:
          "مالی سال 2025-26 کے ایف بی آر (FBR) سلیبز کے مطابق اپنی ماہانہ اور سالانہ تنخواہ پر لاگو انکم ٹیکس، سرچارج اور اصل ملنے والی رقم کا فوری حساب لگائیں۔ آئی ٹی فری لانسرز 0.25% اور 1% ایکسپورٹ ٹیکس کا موازنہ بھی کر سکتے ہیں۔",
        keywords: [
          "FBR salary tax calculator",
          "Pakistan income tax slabs 2025 2026",
          "freelancer tax calculator Pakistan PSEB",
          "monthly salary tax deduction PK",
        ],
      }}
      faqs={[
        {
          question: "Up to what salary is income tax zero in Pakistan?",
          answer:
            "Under the reference FY 2025–26 salaried tax slabs, annual taxable salary up to PKR 600,000 (PKR 50,000 per month) is completely exempt from income tax. Tax applies progressively only on amounts exceeding Rs. 600,000.",
        },
        {
          question: "What is the difference between 0.25% and 1% tax for Pakistani freelancers?",
          answer:
            "Pakistani software developers, designers, and remote IT freelancers receiving foreign remittances through proper banking channels (with Purpose Code / PRC) fall under a final withholding regime of 1% normally, or a reduced 0.25% rate when registered with the Pakistan Software Export Board (PSEB).",
        },
        {
          question: "Does the calculator apply tax only on the amount above each slab?",
          answer:
            "Yes. Just like official FBR progressive taxation, each higher percentage rate applies strictly to the portion of annual taxable income above that bracket threshold, added to the fixed tax of earlier slabs.",
        },
        {
          question: "Are medical allowance exemptions included automatically?",
          answer:
            "Since employer payroll structures vary (e.g., whether a separate 10% tax-exempt medical allowance or employer-provided hospitalization policy exists), enter your annual or monthly taxable salary figure for the sharpest payslip estimate.",
        },
        {
          question: "Where should I verify final tax filing amounts?",
          answer:
            "Always confirm your final annual tax return, tax credits (such as Zakat, pension funds, or charitable donations), and employer CPR deductions inside the official FBR IRIS portal or with a certified tax consultant.",
        },
      ]}
      relatedIds={[
        "finance-calculators",
        "electricity-bill",
        "pdf-tools",
        "cnic-print",
      ]}
    >
      <TaxCalculatorTool />
    </ToolPageShell>
  );
}
