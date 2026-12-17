import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { FinanceCalculatorsTool } from "@/components/tools/FinanceCalculatorsTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "finance-calculators",
  title: "Zakat, PTA Mobile Tax & Loan EMI Calculator",
  description:
    "Calculate 2.5% annual Zakat on Gold or Silver Nisab, check PTA mobile registration tax estimates, and compute monthly loan EMI locally.",
});

export default function FinanceCalculatorsPage() {
  return (
    <ToolPageShell
      toolId="finance-calculators"
      badge="3-in-1 Finance"
      title="Zakat, PTA Mobile Tax & Loan EMI Calculators"
      subtitle="Calculate annual 2.5% Zakat using live gold or silver rates, estimate PTA mobile registration tiers, and compute monthly loan installments."
      howToUse={[
        "Pick one of the three dedicated tabs at the top: 'Zakat Calculator (2.5%)', 'PTA Mobile Duty Estimator', or 'Loan / Home EMI'.",
        "For Zakat, select either Gold Nisab (87.48g / 7.5 tola) or Silver Nisab (612.36g / 52.5 tola), update current PKR rate per gram/tola, enter cash, gold, investments, and subtract immediate liabilities.",
        "For PTA DIRBS Mobile Tax, select the approximate USD handset bracket and whether you register using Passport (with international travel history) or CNIC.",
        "For Loan EMI, enter loan principal in PKR, annual interest/markup percentage, and tenure in months or years to inspect monthly installment and total interest cost.",
      ]}
      whyUse={[
        "Silver Nisab vs. Gold Nisab eligibility varies widely in PKR—letting you input exact local market sarafa rates guarantees an accurate Zakat check rather than stale assumptions.",
        "Before buying an overseas iPhone, Pixel, or Samsung flagship, checking Passport vs. CNIC PTA tax brackets prevents unexpected customs sticker shock.",
        "Standard reducing-balance Loan EMI math breaks down how much goes toward principal vs. bank markup over 12–240 months for car financing or housing loans.",
        "Zero personal balance sheet numbers or IMEI details are transmitted to any analytics tracker or backend.",
      ]}
      requirements={[
        {
          label: "Gold Nisab Threshold",
          detail: "7.5 tola = 87.48 grams of pure gold held above personal living needs for 1 lunar year",
        },
        {
          label: "Silver Nisab Threshold",
          detail: "52.5 tola = 612.36 grams of silver (lower threshold used by many scholars for wider charity benefit)",
        },
        {
          label: "Official PTA IMEI Check Code",
          detail: "Dial *8484# on any Pakistani SIM or use dirbs.pta.gov.pk for binding device-specific challan",
        },
        {
          label: "Loan EMI Formula",
          detail: "Standard reducing-balance monthly amortization across principal, annual rate, and tenure",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Zakat 2.5%, PTA mobile tax (*8484#) aur Loan EMI calculate karein",
        romanUrduBody:
          "Apne sona (Gold 7.5 tola), chandi (Silver 52.5 tola), bank balance aur qarz ke hisab se 2.5% salana Zakat calculate karein. Sath hi naye ya bahar se aaye mobile phone ka andazan PTA Passport/CNIC tax aur bank loan ki mahana qist (EMI) check karein.",
        urduHeading: "زکوٰۃ، پی ٹی اے موبائل ٹیکس اور ماہانہ قسط (EMI) کیلکولیٹر",
        urduBody:
          "سونے یا چاندی کے موجودہ نصاب کے مطابق اپنی سالانہ 2.5% زکوٰۃ کا حساب لگائیں، بیرون ملک سے لائے گئے موبائل پر پاسپورٹ یا شناختی کارڈ کے تحت متوقع پی ٹی اے ٹیکس جانیں اور کار یا ہوم لون کی ماہانہ قسط معلوم کریں۔",
        keywords: [
          "Zakat calculator Pakistan gold silver nisab",
          "PTA mobile tax calculator CNIC passport",
          "loan EMI calculator PKR",
          "2.5 percent zakat calculator PK",
        ],
      }}
      faqs={[
        {
          question: "Should I calculate Zakat Nisab using Gold (87.48g) or Silver (612.36g)?",
          answer:
            "If you own only cash, savings, stocks, or mixed assets, many Pakistani scholars recommend checking eligibility against Silver Nisab (52.5 tola / 612.36 grams) because the threshold is lower and helps more eligible recipients—though you can switch between Gold and Silver Nisab in one click based on your scholar's guidance.",
        },
        {
          question: "Are personal daily-use home, clothes, or primary car exempt from Zakat?",
          answer:
            "Yes. Zakat at 2.5% applies only to net zakatable wealth (cash, savings, gold/silver jewelry/bullion, foreign currency, tradable inventory, and investment shares held beyond immediate due debts for one Hijri year), not your primary residence or tools of trade.",
        },
        {
          question: "Why is Passport PTA mobile tax lower than CNIC PTA tax?",
          answer:
            "Under FBR/PTA baggage rules, travelers returning to Pakistan within 60 days who register one personal mobile phone against their stamped passport qualify for reduced duty brackets compared to standard CNIC registration.",
        },
        {
          question: "Does this PTA estimator replace the official *8484# PSID challan?",
          answer:
            "No. Exact customs assessment depends on FBR's C&F assessed value of your exact model and variant rather than retail price alone. Always generate your binding PSID via dialing *8484# or the PTA DIRBS portal before paying.",
        },
        {
          question: "How is Loan EMI calculated in this tool?",
          answer:
            "It uses the standard reducing-balance amortization formula: EMI = P × r × (1+r)^n / ((1+r)^n − 1), showing your monthly installment, total markup payable, and grand total repayment across the selected tenure.",
        },
      ]}
      relatedIds={[
        "tax-calculator",
        "electricity-bill",
        "pdf-tools",
        "cnic-print",
      ]}
    >
      <FinanceCalculatorsTool />
    </ToolPageShell>
  );
}
