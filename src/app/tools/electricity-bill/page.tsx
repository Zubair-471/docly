import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { ElectricityBillTool } from "@/components/tools/ElectricityBillTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "electricity-bill",
  title: "LESCO & K-Electric Bill Calculator Pakistan",
  description:
    "Estimate LESCO, K-Electric, IESCO, MEPCO, and FESCO residential electricity bills across Protected vs. Unprotected unit slabs locally.",
});

export default function ElectricityBillPage() {
  return (
    <ToolPageShell
      toolId="electricity-bill"
      badge="Slab Breakdown"
      title="Pakistan Electricity Bill Estimator"
      subtitle="Estimate residential electricity costs across protected and unprotected unit slabs (LESCO, KE, IESCO, MEPCO, FESCO) with editable FCA and tax inputs."
      howToUse={[
        "Enter the total monthly units consumed (kWh) from your electricity meter reading or last WAPDA/DISCO bill.",
        "Select whether your meter holds 'Protected' status (consistently <= 200 units for the past 6 months) or 'Unprotected' residential tariff.",
        "Adjust optional bill extras such as Fuel Cost Adjustment (FCA), Quarterly Tariff Adjustment (QTA), meter rent, PTV fee, or GST if printed on your region's bill.",
        "Review your unit-by-unit slab breakdown and immediately see how crossing key thresholds like 200 or 300 units jumps your total monthly bill.",
      ]}
      whyUse={[
        "Helps Pakistani households track daily meter readings mid-month before accidentally crossing the critical 200-unit Protected boundary or 300-unit slab.",
        "Works as a clear reference estimator across LESCO (Lahore), K-Electric (Karachi), IESCO (Islamabad), FESCO (Faisalabad), GEPCO, MEPCO, PESCO, and HESCO uniform tariffs.",
        "Breaks down base energy cost vs. surcharges and taxes separately so you know why two similar unit counts produce different final bills.",
        "Customizable FCA rate per unit lets you plug in the current month's NEPRA-notified adjustment factor.",
      ]}
      requirements={[
        {
          label: "Protected Residential Category",
          detail: "Applies when consumption stays <= 200 kWh continuously for 6 consecutive billing months",
        },
        {
          label: "Key Slab Cliff Warning",
          detail: "Crossing 201 units shifts the meter into Unprotected tariffs for up to 6 months",
        },
        {
          label: "Applicable DISCO Utilities",
          detail: "LESCO, K-Electric, IESCO, MEPCO, FESCO, GEPCO, PESCO, HESCO, SEPCO, QESCO",
        },
        {
          label: "Variable Surcharges",
          detail: "FCA, QTA, Electricity Duty (1.5%), PTV Fee (Rs. 35), GST, and Further Tax/Income Tax",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Bijli ka bill aur unit slab (200 / 300 units) ka hisab kaise lagayein?",
        romanUrduBody:
          "Apne bijli ke meter ke total units likhain aur Protected ya Unprotected category select karein. Yeh LESCO, K-Electric, IESCO, MEPCO aur baqi tamam DISCOs ke residential tariff slabs aur FCA taxes ke sath aap ka andazan mahana bill foran nikal deta hai.",
        urduHeading: "لیسکو، کے الیکٹرک اور واپڈا بجلی بل کا ماہانہ تخمینہ لگائیں",
        urduBody:
          "مہینے کے دوران اپنے بجلی میٹر کے یونٹس درج کر کے اندازہ لگائیں کہ آپ کا بل کتنا بنے گا۔ پروٹیکٹڈ (200 یونٹ سے کم) اور نان پروٹیکٹڈ سلیب کے فرق اور فیول ایڈجسٹمنٹ سمیت مکمل تفصیل دیکھیں۔",
        keywords: [
          "LESCO bill calculator",
          "K-Electric unit rate calculator",
          "Pakistan electricity bill slab calculator",
          "200 units protected slab WAPDA",
        ],
      }}
      faqs={[
        {
          question: "What happens if my electricity meter crosses 200 units by just 1 or 5 units?",
          answer:
            "Crossing 200 units removes your 'Protected' consumer subsidy status and moves your account into the 'Unprotected' slab structure for the next 6 billing cycles, causing a steep jump in per-unit cost and energy charges.",
        },
        {
          question: "Does this calculator work for LESCO, K-Electric, IESCO, MEPCO, and FESCO?",
          answer:
            "Yes. Under Pakistan's uniform national residential tariff framework notified by NEPRA, base energy slab rates are aligned across major DISCOs and K-Electric, while FCA and local municipality charges can be adjusted in the inputs.",
        },
        {
          question: "Why does my official bill differ slightly due to Peak vs. Off-Peak or FCA?",
          answer:
            "If you have a Time-of-Use (ToU) 3-phase meter or sanctioned load >= 5 kW, peak hours (evening) carry a higher rate than off-peak hours. Additionally, NEPRA updates monthly Fuel Cost Adjustment (FCA) and Quarterly Tariff Adjustment (QTA) per kWh on subsequent bills.",
        },
        {
          question: "Is the PTV license fee and Electricity Duty fixed on residential bills?",
          answer:
            "Standard domestic single-phase bills include Rs. 35 PTV fee, provincial Electricity Duty (typically 1.5% on base cost), GST, and additional surcharges depending on total bill threshold and filer status.",
        },
        {
          question: "How can I avoid crossing into the next electricity slab mid-month?",
          answer:
            "Check your meter's kWh display every Sunday, divide your remaining unit allowance before the 200 or 300 boundary by remaining billing days, and adjust heavy appliances like water motors, irons, and ACs accordingly.",
        },
      ]}
      relatedIds={[
        "tax-calculator",
        "finance-calculators",
        "pdf-tools",
        "watermark-qr",
      ]}
    >
      <ElectricityBillTool />
    </ToolPageShell>
  );
}
