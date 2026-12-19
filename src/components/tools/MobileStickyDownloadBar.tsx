"use client";

import { CheckCircle2, Download, Heart } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { WhatsAppShareButton } from "./WhatsAppShareButton";

interface MobileStickyDownloadBarProps {
  filename: string;
  sizeLabel: string;
  buttonLabel?: string;
  shareMessage: string;
  onDownload: () => void;
}

/**
 * Keeps the primary Download action always reachable on mobile (fixed thumb bar)
 * while showing a clean inline success card on desktop widths.
 */
export function MobileStickyDownloadBar({
  filename,
  sizeLabel,
  buttonLabel = "Download File",
  shareMessage,
  onDownload,
}: MobileStickyDownloadBarProps) {
  return (
    <div className="fixed right-0 bottom-0 left-0 z-30 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 shadow-lg sm:static sm:z-auto sm:mt-4 sm:rounded-2xl sm:border sm:p-4 sm:shadow-[var(--shadow-card)]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="docly-check-pop inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--status-success-bg)] text-[var(--status-success)]">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-[var(--text-primary)] sm:text-sm">
              Ready: {filename}
            </p>
            <p className="text-xs text-[var(--text-secondary)] tabular-nums">
              {sizeLabel}
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-[var(--accent-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] sm:flex-none"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>{buttonLabel}</span>
          </button>
          <WhatsAppShareButton message={shareMessage} label="WhatsApp" />
          {BRAND.supportUrl && (
            <a
              href={BRAND.supportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)] sm:inline-flex"
            >
              <Heart className="h-3.5 w-3.5 text-[var(--accent-link)]" aria-hidden="true" />
              <span>Support {BRAND.name}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
