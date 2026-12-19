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
        How {BRAND.name} Works (Local Processing)
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        Passport photos, CNIC scans, PDF documents, and salary numbers are
        sensitive personal data. Unlike server-based converters that upload your
        files to remote storage, {BRAND.name} runs all image resizing, A4 print
        generation, PDF merging/splitting, and financial calculations directly
        inside your browser memory using client-side APIs (Canvas, WebAssembly,
        and JavaScript). When you close the tab, temporary memory is cleared.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        About the Maker
      </h2>
      <div className="studio-card mt-3 rounded-2xl p-5 text-sm leading-relaxed text-[var(--text-secondary)]">
        <p className="font-semibold text-[var(--text-primary)]">
          {BRAND.authorName} · {BRAND.authorLocation}
        </p>
        <p className="mt-1.5">{BRAND.authorBio}</p>
        <p className="mt-2 text-xs">
          Contact:{" "}
          <a
            href={`mailto:${BRAND.email}`}
            className="font-mono font-semibold text-[var(--accent-link)] underline"
          >
            {BRAND.email}
          </a>
        </p>
      </div>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        Contact &amp; Feedback
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        Spot an outdated tax slab or bug? Visit our{" "}
        <Link
          href="/contact"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] underline"
        >
          Contact page
        </Link>{" "}
        for bug-report guidelines (please never email personal ID scans).
      </p>

      <div className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link
          href="/"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          ← Home
        </Link>
        <Link
          href="/contact"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          Contact →
        </Link>
      </div>
    </article>
  );
}
