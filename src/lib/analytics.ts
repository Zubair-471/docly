const SAFE_TOOL_ID_RE = /^[a-z0-9-]{1,48}$/;

/**
 * Privacy-safe tool usage hook (tool ID only — never file names, contents,
 * or calculator values). Cloudflare Web Analytics' free beacon tracks
 * aggregate page views without cookies and has no custom JS event endpoint,
 * so this helper strictly validates the ID and safely no-ops by default.
 */
export function trackToolUsage(toolId: string): void {
  if (!SAFE_TOOL_ID_RE.test(toolId)) return;
  if (typeof window === "undefined") return;
  if (!process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN?.trim()) return;
  // Intentional no-op: Cloudflare Web Analytics beacon records page views only.
}
