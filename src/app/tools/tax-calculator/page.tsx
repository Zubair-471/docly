import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { TaxCalculatorTool } from "@/components/tools/TaxCalculatorTool";

export const metadata: Metadata = {
  title: "Pakistan FBR Salary & Freelancer Tax Calculator (FY 2025-26)",
  description:
    "Calculate monthly and annual Pakistan FBR income tax for salaried individuals and compare 0.25% PSEB vs 1% freelancer export remittance tax.",
};

export default function TaxCalculatorPage() {
  return (
    <ToolPageShell
      toolId="tax-calculator"
      badge="FY 2025–26"
      title="Pakistan Salary & Freelancer Tax Calculator"
      subtitle="Estimate monthly & annual FBR income tax deductions for salaried employees and compare 0.25% PSEB-registered vs. 1% standard IT export tax."
      guidePoints={[
        "Salaried slabs use FY 2025–26 reference tiers starting at 0% up to PKR 600,000/year and 1% from PKR 600,001 to 1,200,000/year.",
        "Annual taxable salary above PKR 10,000,000 includes the 9% income tax surcharge.",
        "IT & freelance exporters registered with PSEB who bring remittances via proper banking channels (PRC) qualify for the 0.25% final tax regime instead of 1%.",
      ]}
      faqs={[
        {
          question: "How can freelancers qualify for 0.25% tax instead of 1%?",
          answer:
            "Register with the Pakistan Software Export Board (PSEB) and ensure your bank marks incoming foreign remittances under the proper IT/ITeS purpose code.",
        },
        {
          question: "Is this an official FBR return?",
          answer:
            "No. This is an estimation tool. Always confirm final filings on the official FBR IRIS portal or with a tax consultant.",
        },
      ]}
    >
      <TaxCalculatorTool />
    </ToolPageShell>
  );
}
