import type { Metadata } from "next";
import Link from "next/link";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { TaxCalculatorTool } from "@/components/tools/TaxCalculatorTool";
import { DEFAULT_TAX_YEAR, getTaxYearConfig } from "@/lib/calculators/pk-tax";
import { buildToolMetadata } from "@/lib/seo";

const ACTIVE_TAX = getTaxYearConfig(DEFAULT_TAX_YEAR);
const ACTIVE_YEAR_SPAN = ACTIVE_TAX.key;
const ACTIVE_YEAR_KEYWORDS = ACTIVE_YEAR_SPAN.replace("-", " 20");

export const metadata: Metadata = buildToolMetadata({
  slug: "tax-calculator",
  title: `FBR Salary Tax Calculator Pakistan (${ACTIVE_YEAR_SPAN})`,
  description:
    `Calculate monthly and annual FBR salary tax (${ACTIVE_TAX.fiscalYear}) and compare ${ACTIVE_TAX.freelancerRates.psebPercent}% PSEB IT export tax vs. ${ACTIVE_TAX.freelancerRates.standardPercent}% standard freelance tax rates.`,
});

export default function TaxCalculatorPage() {
  return (
    <ToolPageShell
      toolId="tax-calculator"
      badge={ACTIVE_TAX.fiscalYear}
      title="Pakistan Salary & Freelancer Tax Calculator"
      subtitle={`Estimate monthly & annual FBR income tax deductions for salaried employees (${ACTIVE_TAX.fiscalYear} default, switchable) and compare ${ACTIVE_TAX.freelancerRates.psebPercent}% PSEB-registered vs. ${ACTIVE_TAX.freelancerRates.standardPercent}% standard IT export tax.`}
      workflowSteps={["Enter salary", "Review slabs", "Share summary"]}
      privacyLabel="Calculated locally on your device"
      howToUse={[
        "Select 'Salaried Employee' if your tax is deducted by a Pakistani employer on your monthly payslip, or choose 'Freelancer / IT Exporter'.",
        "Enter your gross monthly or annual salary in PKR (excluding tax-exempt allowances if your payroll excludes medical allowance up to 10% of basic).",
        "Switch between the selected tax year's salaried slabs (surcharge rules apply by year) and export remittance options (0.25% PSEB vs. 1%).",
        "Inspect the exact monthly tax deduction, net take-home pay, effective tax rate percentage, and progressive slab-by-slab breakdown immediately.",
      ]}
      whyUse={[
        "Budget-year FBR tax brackets use progressive marginal slabs (plus a 9% salaried surcharge above Rs. 10 Million in FY 2025–26, abolished for salaried individuals from FY 2026–27)—manual Excel formulas often miscalculate bracket edges.",
        "Remote software engineers, Upwork/Fiverr freelancers, and agencies receiving foreign IT remittances via bank PRC can compare 0.25% PSEB tax savings vs. 1% standard tax.",
        "Shows both monthly payslip withholding and full 12-month fiscal year liability (July 1 – June 30) side by side with zero spreadsheet confusion.",
        "Your salary figure and freelance earnings stay completely private inside your browser without entering phone numbers or CNIC details.",
      ]}
      requirements={[
        {
          label: "Default Fiscal Year",
          detail: `${ACTIVE_TAX.effectiveFrom} – ${ACTIVE_TAX.effectiveTo} progressive FBR salaried reference slabs (switchable to prior year)`,
        },
        {
          label: "Salaried Tax-Free Threshold",
          detail: "Annual taxable salary up to PKR 600,000 (PKR 50,000/month) = Rs. 0 tax",
        },
        {
          label: "High-Income Surcharge",
          detail:
            ACTIVE_TAX.surchargeRatePercent > 0 && ACTIVE_TAX.surchargeThresholdPkr !== null
              ? `${ACTIVE_TAX.surchargeRatePercent}% above PKR ${(ACTIVE_TAX.surchargeThresholdPkr / 1_000_000).toFixed(0)}M in ${ACTIVE_TAX.fiscalYear}`
              : `Abolished (0%) for salaried individuals in ${ACTIVE_TAX.fiscalYear}; 9% applies only when FY 2025–26 is selected`,
        },
        {
          label: "IT & Software Export Remittance",
          detail: `${ACTIVE_TAX.freelancerRates.psebPercent}% final withholding (valid PSEB registration) vs. ${ACTIVE_TAX.freelancerRates.standardPercent}% without PSEB certificate`,
        },
      ]}
      bilingual={{
        romanUrduHeading: "Pakistan mein mahana salary tax aur freelance export tax ka hisab",
        romanUrduBody:
          `Apni mahana ya salana tankhwa darj karein aur dekhein ke ${ACTIVE_TAX.fiscalYear} ke FBR slabs ke mutabiq har mahine kitna income tax katega aur hath mein net salary kitni aayegi. Agar aap IT freelancer ya software exporter hain to ${ACTIVE_TAX.freelancerRates.psebPercent}% PSEB aur ${ACTIVE_TAX.freelancerRates.standardPercent}% bank tax ka farq bhi check kar sakte hain.`,
        urduHeading: "پاکستان تنخواہ دار اور فری لانسرز کے لیے انکم ٹیکس کیلکولیٹر",
        urduBody:
          `مالی سال ${ACTIVE_YEAR_SPAN} کے ایف بی آر (FBR) سلیبز کے مطابق اپنی ماہانہ اور سالانہ تنخواہ پر لاگو انکم ٹیکس اور اصل ملنے والی رقم کا فوری حساب لگائیں۔ آئی ٹی فری لانسرز ${ACTIVE_TAX.freelancerRates.psebPercent}% اور ${ACTIVE_TAX.freelancerRates.standardPercent}% ایکسپورٹ ٹیکس کا موازنہ بھی کر سکتے ہیں۔`,
        keywords: [
          "FBR salary tax calculator",
          `Pakistan income tax slabs ${ACTIVE_YEAR_KEYWORDS}`,
          "freelancer tax calculator Pakistan PSEB",
          "monthly salary tax deduction PK",
        ],
      }}
      faqs={[
        {
          question: "Up to what salary is income tax zero in Pakistan?",
          answer:
            `Under the reference ${ACTIVE_TAX.fiscalYear} salaried tax slabs, annual taxable salary up to PKR 600,000 (PKR 50,000 per month) is completely exempt from income tax. Tax applies progressively only on amounts exceeding Rs. 600,000.`,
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
      <p className="mt-4 text-xs text-[var(--text-secondary)]">
        Last verified against Finance Act / FBR:{" "}
        <strong className="text-[var(--text-primary)]">{ACTIVE_TAX.lastVerified}</strong> ·{" "}
        <Link href="/tax" className="font-semibold text-[var(--accent-link)] hover:underline">
          Browse pre-computed salary tax tables (Rs 50k – 1M) →
        </Link>
      </p>
    </ToolPageShell>
  );
}
