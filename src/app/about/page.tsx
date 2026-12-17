import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/about",
  title: `About ${BRAND.name}`,
  description:
    `Learn how ${BRAND.name} (${BRAND.motto}) provides fast, privacy-first PDF, Word, form photo, and Pakistan finance calculators directly in your browser.`,
});

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        About {BRAND.name}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
        {BRAND.name} ({BRAND.motto}) is a free, browser-native suite of everyday
        document and finance utilities built for students, job applicants,
        freelancers, and households in Pakistan and worldwide.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        Why We Process Everything Locally
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        Passport photos, CNIC scans, PDF documents, and salary numbers are
        sensitive personal data. Unlike server-based converters that upload your
        files to remote storage, {BRAND.name} performs image resizing, A4 print
        sheet generation, PDF merging/splitting, and financial calculations
        directly inside your browser.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        Available Utilities
      </h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[var(--text-secondary)]">
        <li>Passport, CNIC, FPSC/PPSC &amp; Visa Photo Maker with A4 sheets</li>
        <li>Exact-KB Image Compressor for online job &amp; admission portals</li>
        <li>PDF Editor (text, signatures, redaction) &amp; PDF Size Compressor</li>
        <li>PDF ↔ Word (.docx), JPG, Text &amp; Image Format Converters</li>
        <li>CNIC Front/Back A4 Print Maker, Signature Cleaner &amp; Watermark/QR Tools</li>
        <li>Pakistan Salaried &amp; Freelancer FBR Tax Calculator</li>
        <li>Pakistan Residential Electricity Bill Estimator</li>
        <li>Zakat, PTA Mobile Tax &amp; Loan EMI Calculators</li>
      </ul>

      <div className="mt-8">
        <Link
          href="/"
          className="text-sm font-semibold text-[var(--accent-primary)] hover:underline"
        >
          ← Back to all tools
        </Link>
      </div>
    </article>
  );
}
