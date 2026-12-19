import { MessageCircle } from "lucide-react";
import { BRAND } from "@/lib/brand";

/**
 * Env-gated WhatsApp channel / updates CTA.
 * Renders nothing when NEXT_PUBLIC_WHATSAPP_CHANNEL_URL is unset.
 */
export function WhatsAppChannelCta() {
  if (!BRAND.whatsappChannelUrl) return null;

  return (
    <aside className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 sm:flex sm:items-center sm:justify-between sm:gap-4">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
          <MessageCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          Follow {BRAND.name} Updates on WhatsApp
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Get brief alerts for Federal Budget tax slab changes, admission form tips, and new free tools. No spam.
        </p>
      </div>
      <a
        href={BRAND.whatsappChannelUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex min-h-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 sm:mt-0"
      >
        Join Channel
      </a>
    </aside>
  );
}
