"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopySummaryButtonProps {
  text: string;
  label?: string;
}

export function CopySummaryButton({
  text,
  label = "Copy Summary",
}: CopySummaryButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const fallbackCopy = (value: string): boolean => {
    if (typeof document === "undefined") return false;
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    } finally {
      document.body.removeChild(textarea);
    }
    return ok;
  };

  const handleCopy = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
      } else {
        setStatus(fallbackCopy(text) ? "copied" : "error");
      }
    } catch {
      setStatus(fallbackCopy(text) ? "copied" : "error");
    }
    timerRef.current = window.setTimeout(() => setStatus("idle"), 2000);
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-live="polite"
      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] shadow-xs transition-all hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
    >
      {status === "copied" ? (
        <>
          <Check className="h-3.5 w-3.5 text-[var(--accent-link)]" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
          <span>{status === "error" ? "Clipboard Unavailable" : label}</span>
        </>
      )}
    </button>
  );
}
