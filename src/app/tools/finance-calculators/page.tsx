import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { FinanceCalculatorsTool } from "@/components/tools/FinanceCalculatorsTool";

export const metadata: Metadata = {
  title: "Zakat, PTA Mobile Tax & Loan EMI Calculators (Pakistan)",
  description:
    "Calculate 2.5% Zakat with Gold/Silver Nisab check, estimate PTA mobile registration duties, and plan monthly car or home loan EMIs.",
};

export default function FinanceCalculatorsPage() {
  return (
    <ToolPageShell
      toolId="finance-calculators"
      badge="3-in-1 Finance"
      title="Zakat, PTA Mobile Tax & Loan EMI Calculators"
      subtitle="Calculate annual 2.5% Zakat using live gold or silver rates, estimate PTA mobile registration tiers, and compute monthly loan installments."
      guidePoints={[
        "Zakat applies at 2.5% when net zakatable wealth held for one lunar year meets or exceeds the Silver (612.36 g) or Gold (87.48 g) Nisab.",
        "PTA mobile duty depends on phone customs valuation and CNIC vs. Passport registration; always confirm your final PSID via *8484#.",
        "Loan EMI uses the standard reducing-balance amortization formula for car, personal, or home financing.",
      ]}
      faqs={[
        {
          question: "Should I use Gold or Silver Nisab for Zakat?",
          answer:
            "In Pakistan, many scholars recommend Silver Nisab (612.36 grams) for mixed cash/savings because it benefits more people in need, while gold-only owners often check Gold Nisab (87.48 grams).",
        },
        {
          question: "Are my financial numbers saved anywhere?",
          answer:
            "No. Every calculation runs locally in your browser without storing or sending your numbers.",
        },
      ]}
    >
      <FinanceCalculatorsTool />
    </ToolPageShell>
  );
}
