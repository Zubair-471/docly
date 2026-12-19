import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/disclaimer",
  title: "Financial & Calculation Disclaimer",
  description:
    `Important disclaimer regarding FBR tax slabs, electricity tariff estimates, PTA mobile duty estimates, and Zakat calculations on ${BRAND.name}.`,
});

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        Calculation &amp; Information Disclaimer
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        All calculators and guides on {BRAND.name}—including the Pakistan Salary &amp;
        Freelancer Tax Calculator, Electricity Bill Estimator, Zakat Calculator,
        PTA Mobile Tax Estimator, and Loan/EMI Calculator—are provided for{" "}
        <strong>general informational and estimation purposes only</strong>.{" "}
        {BRAND.name} is not a licensed tax, legal, or financial advisor.
      </p>

      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
        <li>
          <strong>Tax Calculations:</strong> Budget amendments, SROs, rebates,
          or employer adjustments can change final tax liability. Verify final
          returns via the official FBR IRIS portal or a qualified tax advisor.
        </li>
        <li>
          <strong>Electricity Bills:</strong> Actual DISCO bills (LESCO, KE,
          IESCO, MEPCO, FESCO, etc.) include monthly Fuel Charges Adjustments
          (FCA), Quarterly Tariff Adjustments (QTA), meter rent, and government
          surcharges that vary by billing cycle.
        </li>
        <li>
          <strong>PTA Mobile Duties:</strong> Exact customs and FBR registration
          duties depend on IMEI/model valuation and active FBR rules; always
          verify your final PSID through PTA&apos;s official{" "}
          <code>*8484#</code> / DIRBS system.
        </li>
        <li>
          <strong>Passport &amp; Form Photos:</strong> Confirm current file-size,
          background color, and pixel rules on the target portal (NADRA, FPSC,
          PPSC, embassy) before final submission.
        </li>
        <li>
          <strong>Affiliate Links &amp; External Services:</strong> Guides may
          contain clearly labeled affiliate links or links to independent
          third-party providers. {BRAND.name} is not responsible for external
          pricing, terms, or services.
        </li>
      </ul>

      <div className="mt-8">
        <Link
          href="/"
          prefetch={false}
          className="text-sm font-semibold text-[var(--accent-link)] hover:underline"
        >
          ← Home
        </Link>
      </div>
    </article>
  );
}
