"use client";

import { Share2 } from "lucide-react";
import { BRAND } from "@/lib/brand";

interface WhatsAppShareButtonProps {
  message: string;
  label?: string;
  className?: string;
}

export function WhatsAppShareButton({
  message,
  label = "Share on WhatsApp",
  className = "",
}: WhatsAppShareButtonProps) {
  const url =
    typeof window !== "undefined" ? window.location.href : BRAND.url;
  const text = `${message}\n${url}`;
  const href = `https://wa.me/?text=${encodeURIComponent(text)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors duration-150 hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] ${className}`}
    >
      <Share2 className="h-4 w-4 text-[var(--accent-link)]" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}
