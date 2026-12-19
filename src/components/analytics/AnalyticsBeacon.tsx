import Script from "next/script";

const CF_TOKEN_RE = /^[a-f0-9-]{16,64}$/i;

/**
 * Loads cookie-free Cloudflare Web Analytics only when
 * NEXT_PUBLIC_CF_ANALYTICS_TOKEN is configured with a valid token.
 * Renders nothing when unset.
 */
export function AnalyticsBeacon() {
  const token = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN?.trim() ?? "";
  if (!token || !CF_TOKEN_RE.test(token)) {
    return null;
  }

  return (
    <Script
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
      strategy="afterInteractive"
    />
  );
}
