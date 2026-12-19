import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description:
    `${BRAND.name} privacy policy: zero file uploads, browser-local processing, localStorage preferences, and advertising disclosures.`,
});

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-[var(--text-secondary)]">
        Effective Date: December 17, 2026
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        1. Zero Server Uploads for Files &amp; Inputs
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        All images, PDFs, and financial figures entered into {BRAND.name} are
        processed strictly inside your browser&apos;s local memory. {BRAND.name} does
        not upload, transmit, store, or inspect your media files or calculator
        inputs on any server.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        2. Local Browser Storage
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {BRAND.name} uses your browser&apos;s <code>localStorage</code> solely on
        your own device to remember your color theme preference (Light, Dark, or
        System via <code>{BRAND.themeStorageKey}</code>) and optional last-used
        tool presets (prefixed with <code>{BRAND.presetStoragePrefix}</code>).
        No file contents or sensitive document data are ever saved to{" "}
        <code>localStorage</code>, and you can clear this anytime in your
        browser settings.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        3. Third-Party Advertising, Cookies &amp; Consent
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        To keep these utilities free without user accounts, {BRAND.name} may
        display third-party advertisements (such as Google AdSense) once enabled.
        Third-party vendors, including Google, may use cookies or device
        identifiers to serve ads based on your prior visits to this or other
        websites. Where required by law (including the EEA, UK, and similar
        regions), a cookie consent prompt will let you choose whether to accept
        personalized advertising. You may opt out of personalized advertising
        anytime via{" "}
        <a
          href="https://adssettings.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--accent-link)] underline"
        >
          Google Ad Settings
        </a>
        .
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        4. Offline Caching (Service Worker)
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {BRAND.name} may cache public app assets (HTML, CSS, scripts, icons, and
        guides) in your browser&apos;s local Cache Storage so tools keep opening
        reliably on slow or offline connections. User files and calculator inputs
        are never stored in Cache Storage.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        5. Contact
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        Questions about this policy? Visit our{" "}
        <Link
          href="/contact"
          prefetch={false}
          className="text-[var(--accent-link)] underline"
        >
          Contact page
        </Link>{" "}
        or email <code>{BRAND.email}</code>.
      </p>

      <div className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link
          href="/"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          ← Back to all tools
        </Link>
        <Link
          href="/terms"
          prefetch={false}
          className="font-semibold text-[var(--accent-link)] hover:underline"
        >
          Terms of Service →
        </Link>
      </div>
    </article>
  );
}
