import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description:
    `${BRAND.name} privacy policy: zero file uploads, browser-local processing, conditional analytics/ads, affiliate disclosures, and localStorage.`,
});

const ADSENSE_ENV =
  process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() ||
  process.env.NEXT_PUBLIC_ADSENSE_ID?.trim() ||
  "";
const ADS_ENABLED = /^ca-pub-\d{10,20}$/.test(ADSENSE_ENV);
const ANALYTICS_ENABLED = Boolean(
  process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN?.trim() ||
    process.env.NEXT_PUBLIC_GOATCOUNTER_URL?.trim(),
);

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-[var(--text-secondary)]">
        Draft updated: December 20, 2026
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
        3. Privacy-Friendly Analytics
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {ANALYTICS_ENABLED
          ? `This build of ${BRAND.name} uses cookie-free, privacy-friendly analytics to count aggregate page views and tool usage (tool name only — never file names, document contents, or calculator values).`
          : `Analytics are currently disabled in this build of ${BRAND.name}. If enabled later, only cookie-free aggregate page views and tool usage counts (never file names, document contents, or calculator values) will be recorded.`}
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        4. Third-Party Advertising &amp; Cookies
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {ADS_ENABLED
          ? `Third-party advertisements (Google AdSense) are enabled on guide and article pages only — never inside tool upload, preview, or download areas. Google and its partners may use cookies or device identifiers to serve ads. Where required by law, a consent prompt lets you manage personalized advertising.`
          : `Third-party advertisements are currently disabled in this build of ${BRAND.name}. If enabled in the future (on guide and article pages only, never inside tool working areas), vendors such as Google AdSense may use cookies or device identifiers and honor applicable consent settings.`}{" "}
        You may manage Google ad personalization via{" "}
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
        5. Affiliate Links
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        Some guides may include clearly labeled affiliate links (marked{" "}
        <strong>&ldquo;Affiliate link&rdquo;</strong> with{" "}
        <code>rel=&quot;sponsored noopener&quot;</code>). If you choose to visit
        or purchase through an affiliate link, the merchant may pay a small
        commission at no extra cost to you. {BRAND.name} does not share your
        files or inputs with affiliate partners.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        6. Offline Caching (Service Worker)
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
        {BRAND.name} may cache public app assets (HTML, CSS, scripts, icons, and
        guides) in your browser&apos;s local Cache Storage so tools keep opening
        reliably on slow or offline connections. User files and calculator inputs
        are never stored in Cache Storage.
      </p>

      <h2 className="mt-6 text-lg font-semibold text-[var(--text-primary)]">
        7. Contact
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
