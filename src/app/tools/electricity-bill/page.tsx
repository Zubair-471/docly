import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { ElectricityBillTool } from "@/components/tools/ElectricityBillTool";

export const metadata: Metadata = {
  title: "Pakistan Electricity Bill Estimator (LESCO, KE, IESCO, MEPCO)",
  description:
    "Estimate monthly residential electricity bills in Pakistan across protected and unprotected unit slabs with configurable FCA, fixed charges, and GST.",
};

export default function ElectricityBillPage() {
  return (
    <ToolPageShell
      toolId="electricity-bill"
      badge="Slab Breakdown"
      title="Pakistan Electricity Bill Estimator"
      subtitle="Estimate residential electricity costs across protected and unprotected unit slabs (LESCO, KE, IESCO, MEPCO, FESCO) with editable FCA and tax inputs."
      guidePoints={[
        "Crossing 200 units moves the bill from Protected slabs to Unprotected slabs, causing a sharp jump in per-unit cost.",
        "You can enter your DISCO's current Fuel Charges Adjustment (FCA) and Fixed Charges printed on your latest bill for closer accuracy.",
        "Actual bills may also include Quarterly Tariff Adjustments (QTA), meter rent, or additional surcharges notified by NEPRA.",
      ]}
      faqs={[
        {
          question: "Why does crossing 200 units increase my bill so much?",
          answer:
            "Protected consumer status only applies up to 200 units/month. Exceeding 200 units applies higher unprotected unit rates across slabs.",
        },
        {
          question: "Does this cover K-Electric and WAPDA DISCOs?",
          answer:
            "Yes, uniform residential reference tariff slabs are used as the baseline, with editable FCA, fixed charges, and GST.",
        },
      ]}
    >
      <ElectricityBillTool />
    </ToolPageShell>
  );
}
