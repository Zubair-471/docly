import type { Metadata } from "next";
import { ToolPageShell } from "@/components/layout/ToolPageShell";
import { InvoiceGeneratorTool } from "@/components/tools/InvoiceGeneratorTool";
import { buildToolMetadata } from "@/lib/seo";

export const metadata: Metadata = buildToolMetadata({
  slug: "invoice-generator",
  title: "Freelancer Invoice Generator PDF (PSEB)",
  description:
    "Create clean USD, PKR, GBP, or EUR freelancer invoices with optional NTN, PSEB registration, and bank remittance details locally as PDF.",
});

export default function InvoiceGeneratorPage() {
  return (
    <ToolPageShell
      toolId="invoice-generator"
      badge="PSEB / Export Ready"
      title="Freelancer Invoice Generator (PDF)"
      subtitle="Generate clean A4 PDF invoices in USD, PKR, GBP, or EUR with optional NTN, PSEB registration, and remittance purpose-code fields — nothing is saved or uploaded."
      howToUse={[
        "Set your invoice number, issue/due dates, and currency (USD, PKR, GBP, or EUR).",
        "Enter your details (including optional NTN and PSEB registration number) and your client's billing details.",
        "Add service line items with quantity and rate, plus optional tax % or discount.",
        "Click Download Invoice PDF to save a crisp A4 invoice directly from your browser.",
      ]}
      whyUse={[
        "Built for Pakistani remote developers, designers, and agencies who need clean export invoices for banks and PRC records.",
        "Nothing you type (IBAN, client names, rates, NTN) is stored in localStorage or sent to any server.",
        "Uses standard A4 PDF layout powered locally by dynamically imported pdf-lib.",
      ]}
      requirements={[
        {
          label: "Supported Currencies",
          detail: "USD, PKR, GBP, and EUR with automatic subtotal, discount, and tax math.",
        },
        {
          label: "Export Fields",
          detail: "Optional NTN, PSEB Registration #, and bank remittance / purpose code notes.",
        },
        {
          label: "Output Format",
          detail: "Standard A4 vector PDF (595.28 × 841.89 pt) with selectable English text.",
        },
        {
          label: "Privacy",
          detail: "Zero uploads and zero localStorage persistence — clears completely on refresh.",
        },
      ]}
      bilingual={{
        romanUrduHeading: "Freelancer export invoice PDF kaise banayein?",
        romanUrduBody:
          "Apni details (optional NTN aur PSEB number), client details aur services likhein, currency USD/PKR/GBP/EUR select karein aur seedha A4 PDF download karein. Koi bhi bank ya client data save nahi hota.",
        urduHeading: "فری لانسر انوائس PDF جنریٹر",
        urduBody:
          "اپنا نام، NTN/PSEB نمبر اور کلائنٹ کی تفصیلات درج کریں اور USD یا PKR میں صاف A4 انوائس PDF فوراً ڈاؤن لوڈ کریں۔ آپ کا ڈیٹا کہیں محفوظ نہیں ہوتا۔",
        keywords: [
          "freelancer invoice generator Pakistan",
          "PSEB IT export invoice PDF",
          "free browser invoice maker",
        ],
      }}
      faqs={[
        {
          question: "Are my bank details or client names saved anywhere?",
          answer:
            "No. Unlike most tools, this invoice generator does not even save inputs to localStorage — everything lives only in tab memory and disappears on refresh.",
        },
        {
          question: "Can I include my PSEB registration number and purpose code?",
          answer:
            "Yes. Fill the optional PSEB Reg # field and add your bank remittance / purpose code note (e.g., 9186 for IT services) in Payment Details.",
        },
        {
          question: "Does it support Urdu text inside the PDF invoice?",
          answer:
            "PDF output uses standard Latin Helvetica fonts for universal compatibility and tiny file size, so non-Latin characters are stripped.",
        },
      ]}
      relatedIds={["tax-calculator", "pdf-editor", "pdf-tools", "document-converter"]}
    >
      <InvoiceGeneratorTool />
    </ToolPageShell>
  );
}
