import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Mail, MessageSquare, ShieldCheck } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/contact",
  title: `Contact ${BRAND.name}`,
  description:
    `Get in touch with ${BRAND.name} for bug reports, tool suggestions, rate updates, or advertising inquiries. Never email personal ID scans.`,
});

export default function ContactPage() {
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
        Contact {BRAND.name}
      </h1>
      <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
        Have a suggestion for a new document tool, spotted an outdated tax or
        electricity tariff reference, or found a bug on your phone? Reach out
        anytime—feedback helps keep {BRAND.name} accurate and fast.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <section className="studio-card rounded-2xl p-5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-link)]">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-3 text-base font-bold text-[var(--text-primary)]">
            Email Support
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            Send bug reports, rate-update tips, or general questions to:
          </p>
          <a
            href={`mailto:${BRAND.email}`}
            className="mt-3 inline-flex min-h-11 items-center break-all rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 font-mono text-xs font-semibold text-[var(--accent-link)] hover:border-[var(--accent-primary)]"
          >
            {BRAND.email}
          </a>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            Typical response time: 2–3 business days.
          </p>
        </section>

        <section className="studio-card rounded-2xl p-5">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-warm-soft)] text-[var(--accent-warm-text)]">
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display mt-3 text-base font-bold text-[var(--text-primary)]">
            What to Include in a Bug Report
          </h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-[var(--text-secondary)]">
            <li>Which tool page you were using</li>
            <li>Device and browser (e.g., Android Chrome, Desktop Edge)</li>
            <li>The error message shown on screen</li>
            <li>Approximate file size or page count (no need to send the file)</li>
          </ul>
        </section>
      </div>

      <aside className="mt-6 flex items-start gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--status-success-bg)] p-4 text-sm text-[var(--text-primary)]">
        <ShieldCheck
          className="mt-0.5 h-5 w-5 shrink-0 text-[var(--status-success)]"
          aria-hidden="true"
        />
        <p className="leading-relaxed">
          <strong>Privacy reminder:</strong> Please do{" "}
          <strong>not</strong> email CNIC scans, passport photos, bank
          statements, or signed contracts. {BRAND.name} processes files locally
          in your browser so you never need to share sensitive documents with us.
        </p>
      </aside>

      <div className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link
          href="/privacy"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          Privacy Policy →
        </Link>
        <Link
          href="/terms"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          Terms of Service →
        </Link>
        <Link
          href="/disclaimer"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          Calculation Disclaimer →
        </Link>
      </div>
    </article>
  );
}
