import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { PropertyVehicleTaxTool } from "@/components/tools/PropertyVehicleTaxTool";
import { PROPERTY_VEHICLE_META } from "@/lib/calculators/property-vehicle-tax";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "property-vehicle-tax",
  title: `Property & Vehicle Tax Calculator Pakistan (${PROPERTY_VEHICLE_META.taxYear})`,
  description:
    "Calculate FBR advance tax on property sale/purchase (Sections 236C & 236K) and new vehicle registration withholding tax (Section 231B) for filers and non-filers.",
});

export default function PropertyVehicleTaxPage() {
  return (
    <ToolPageShell
      toolId="property-vehicle-tax"
      badge={PROPERTY_VEHICLE_META.taxYear}
      title="Property & Vehicle Tax Calculator Pakistan"
      subtitle={`Estimate FBR advance income tax for property buyers/sellers (Sections 236K & 236C) and motor vehicle registration (Section 231B) using verified ${PROPERTY_VEHICLE_META.taxYear} Finance Act rates.`}
      workflowSteps={["Pick property or vehicle", "Enter value & status", "Review WHT"]}
      privacyLabel="Calculated locally on your device"
      howToUse={[
        "Choose Property (Sections 236C / 236K) or Vehicle (Section 231B).",
        "Select Active Filer (ATL) or Non-Filer (Non-ATL) status.",
        "Enter the FBR/DC property value or vehicle invoice/import value.",
        "Review the payable advance tax and compare savings as an Active Filer.",
      ]}
      whyUse={[
        "Reflects Finance Act 2026 simplified flat filer rates (2.75% seller / 1.25% buyer) with the abolished late-filer tier.",
        "Compares exact 3× non-filer multiplier on Section 231B vehicle registrations across engine capacities up to 3000cc+ and EVs.",
        "Runs 100% locally with zero financial data sent anywhere.",
      ]}
      requirements={[
        {
          label: "Property Seller (Sec. 236C)",
          detail: "Active Filer: 2.75% flat | Non-Filer: 11.5% flat.",
        },
        {
          label: "Property Buyer (Sec. 236K)",
          detail: "Active Filer: 1.25% flat | Non-Filer: 10.5% (≤50M), 14.5% (50M–100M), 18.5% (>100M).",
        },
        {
          label: "Vehicle WHT (Sec. 231B)",
          detail: "0.5%–10% of vehicle value for filers (3× for non-filers); 3% filer rate for EVs ≥ PKR 5M.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Property aur gari ki kharid-o-farokht par FBR tax ka hisab",
        romanUrduBody:
          "Property kharidne (236K) ya bechne (236C) aur nayi gari register karwane (231B) par Filer aur Non-Filer advance tax ka fori hisab lagayein.",
        urduHeading: "پراپرٹی اور گاڑی کے ٹیکس کا کیلکولیٹر",
        urduBody:
          "ایف بی آر فنانس ایکٹ کے تحت پراپرٹی کی خرید و فروخت (236C / 236K) اور گاڑی کی رجسٹریشن (231B) پر فائلر اور نان فائلر ٹیکس کا فوری تخمینہ لگائیں۔",
        keywords: [
          "property tax calculator pakistan 236c 236k",
          "vehicle registration tax 231b pakistan",
          "filer vs non filer property tax",
        ],
      }}
      faqs={[
        {
          question: "Is there still a separate late-filer category for property tax?",
          answer:
            "Under the Finance Act 2026 simplifications, the separate late-filer tier was abolished — transactions now evaluate strictly as Active Filer (ATL) or Non-Filer on execution day.",
        },
        {
          question: "Does this include provincial annual token tax (Punjab/Sindh/ICT)?",
          answer:
            "No. This tool computes federal FBR advance withholding tax (236C, 236K, and 231B). Provincial Motor Vehicle Tax (MVT) varies by province and should be verified on your provincial Excise e-Pay portal.",
        },
      ]}
      relatedIds={["tax-calculator", "finance-calculators", "electricity-bill", "invoice-generator"]}
    >
      <PropertyVehicleTaxTool />
    </ToolPageShell>
  );
}
