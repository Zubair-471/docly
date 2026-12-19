"use client";

import { useEffect } from "react";

interface AdSlotProps {
  slotId: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const ADSENSE_CLIENT_RE = /^ca-pub-\d{10,20}$/;
const AD_SLOT_RE = /^[a-zA-Z0-9_-]{1,64}$/;

/**
 * CLS-safe Google AdSense container.
 * Renders only when NEXT_PUBLIC_ADSENSE_ID (or NEXT_PUBLIC_ADSENSE_CLIENT)
 * is a valid publisher ID.
 */
export function AdSlot({ slotId, format = "auto", className = "" }: AdSlotProps) {
  const rawClientId =
    process.env.NEXT_PUBLIC_ADSENSE_ID?.trim() ||
    process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() ||
    "";
  const clientId = ADSENSE_CLIENT_RE.test(rawClientId) ? rawClientId : "";
  const safeSlotId = AD_SLOT_RE.test(slotId) ? slotId : "";

  useEffect(() => {
    if (!clientId || !safeSlotId) {
      return;
    }
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Ignore ad blocker or uninitialized AdSense script errors.
    }
  }, [clientId, safeSlotId]);

  if (!clientId || !safeSlotId) {
    return null;
  }

  const minHeightClass =
    format === "rectangle" ? "min-h-[250px]" : "min-h-[90px]";

  return (
    <aside
      aria-label="Advertisement"
      className={`${minHeightClass} w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-center ${className}`}
    >
      <ins
        className="adsbygoogle block"
        data-ad-client={clientId}
        data-ad-slot={safeSlotId}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
