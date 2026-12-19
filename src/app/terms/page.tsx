import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { buildPageMetadata, formatIsoDateLabel } from "@/lib/seo";

const TERMS_LAST_UPDATED = "2026-12-19";

export const metadata: Metadata = buildPageMetadata({
  path: "/terms",
  title: "Terms of Service",
  description:
    `Terms of service for using ${BRAND.name}'s free browser-local PDF, photo, and Pakistan finance calculators.`,
});

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-5">
        <Link
          href="/"
          prefetch={false}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Home
        </Link>
      </nav>

      <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-[var(--text-secondary)]">
        Last updated:{" "}
        <time dateTime={TERMS_LAST_UPDATED}>
          {formatIsoDateLabel(TERMS_LAST_UPDATED)}
        </time>
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        1. Acceptance of Terms
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        By accessing or using {BRAND.name} ({BRAND.motto}), you agree to these
        Terms of Service and our{" "}
        <Link
          href="/privacy"
          prefetch={false}
          className="text-[var(--accent-link)] underline"
        >
          Privacy Policy
        </Link>
        . If you do not agree, please discontinue use of the site.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        2. Free Client-Side Utilities
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {BRAND.name} provides free browser-based tools for document formatting,
        image resizing, PDF manipulation, and financial estimation. Processing
        takes place on your device; you remain solely responsible for keeping
        backups of your original files and verifying outputs before submission
        to any portal, employer, bank, or government agency.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        3. Acceptable Use
      </h2>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
        <li>Use the tools only for lawful personal, academic, or business tasks.</li>
        <li>Do not attempt to disrupt, scrape aggressively, or reverse-engineer site infrastructure.</li>
        <li>Do not use document editing or watermarking features to forge official IDs or records.</li>
      </ul>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        4. No Professional Advice or Warranty
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        All tools, guides, and calculators are provided &ldquo;as is&rdquo;
        without warranties of any kind. Tax slabs, electricity tariffs, Zakat
        thresholds, and PTA duties are reference estimates—see our{" "}
        <Link
          href="/disclaimer"
          prefetch={false}
          className="text-[var(--accent-link)] underline"
        >
          Calculation Disclaimer
        </Link>{" "}
        and verify final figures on official government portals.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        5. Third-Party Links &amp; Advertising
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {BRAND.name} may display advertisements or link to official external
        portals (such as FBR, PSEB, or PTA). We do not control the content or
        privacy practices of third-party websites.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        6. Updates to These Terms
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        We may update these terms as new tools or policies are added. Continued
        use after an update constitutes acceptance of the revised terms. For
        questions, visit our{" "}
        <Link
          href="/contact"
          prefetch={false}
          className="text-[var(--accent-link)] underline"
        >
          Contact page
        </Link>
        .
      </p>
    </article>
  );
}
