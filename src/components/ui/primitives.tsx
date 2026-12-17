"use client";

import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, Upload, X } from "lucide-react";

type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";

export function DoclyButton({
  variant = "primary",
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const styles: Record<ButtonVariant, string> = {
    primary:
      "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-primary-hover)]",
    secondary:
      "border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-link)]",
    accent:
      "bg-[var(--accent-warm)] text-[#1B1F1D] hover:brightness-95",
    ghost:
      "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]",
  };
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-primary)] disabled:opacity-50 ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function DoclyCard({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] ${className}`}
    >
      {children}
    </div>
  );
}

export interface UploadDropZoneProps {
  title: string;
  hint: string;
  accept: string;
  multiple?: boolean;
  buttonLabel?: string;
  fileSummary?: string | null;
  onFiles: (files: FileList | null) => void;
  inputLabel?: string;
}

export function UploadDropZone({
  title,
  hint,
  accept,
  multiple = false,
  buttonLabel = "Choose File",
  fileSummary,
  onFiles,
  inputLabel,
}: UploadDropZoneProps) {
  const inputId = useId();
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onFiles(e.dataTransfer.files);
      }}
      className="flex flex-col justify-between gap-4 rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 transition-colors duration-150 hover:border-[var(--accent-primary)] sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-soft-text)]">
          <Upload className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold text-[var(--text-primary)]">{title}</p>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            {fileSummary || hint}
          </p>
        </div>
      </div>

      <label
        htmlFor={inputId}
        className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--accent-primary-hover)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--accent-primary)]"
      >
        <Upload className="h-4 w-4" aria-hidden="true" />
        <span>{buttonLabel}</span>
        <input
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          aria-label={inputLabel || title}
          onChange={(e) => {
            onFiles(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>
    </div>
  );
}

export function StepIndicator({
  steps = ["Upload", "Adjust", "Download"],
  currentStep = 1,
}: {
  steps?: readonly string[];
  currentStep?: 1 | 2 | 3;
}) {
  return (
    <ol
      aria-label="Tool steps"
      className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
    >
      {steps.map((label, idx) => {
        const num = idx + 1;
        const active = num === currentStep;
        const done = num < currentStep;
        return (
          <li
            key={label}
            aria-current={active ? "step" : undefined}
            className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 py-1.5 text-xs font-semibold sm:text-sm ${
              active
                ? "bg-[var(--accent-primary)] text-white"
                : done
                  ? "bg-[var(--accent-soft)] text-[var(--accent-soft-text)]"
                  : "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
            }`}
          >
            <span className="font-mono inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current/30 text-[11px] font-bold">
              {done ? "✓" : num}
            </span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function DoclyToast({
  tone = "info",
  message,
  onDismiss,
}: {
  tone?: "success" | "warning" | "error" | "info";
  message: string;
  onDismiss?: () => void;
}) {
  const map = {
    success: {
      cls: "border-[var(--status-success)]/35 bg-[var(--status-success-bg)] text-[var(--status-success)]",
      Icon: CheckCircle2,
      role: "status" as const,
    },
    warning: {
      cls: "border-[var(--status-warning)]/35 bg-[var(--status-warning-bg)] text-[var(--status-warning)]",
      Icon: TriangleAlert,
      role: "status" as const,
    },
    error: {
      cls: "border-[var(--status-error)]/35 bg-[var(--status-error-bg)] text-[var(--status-error)]",
      Icon: AlertCircle,
      role: "alert" as const,
    },
    info: {
      cls: "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]",
      Icon: Info,
      role: "status" as const,
    },
  }[tone];

  const Icon = map.Icon;
  return (
    <div
      role={map.role}
      className={`docly-check-pop flex items-start justify-between gap-3 rounded-xl border p-3.5 text-sm ${map.cls}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss message"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg hover:bg-black/5"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function DoclyModal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function DoclyInput({
  label,
  className = "",
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block text-sm">
      <span className="font-semibold text-[var(--text-primary)]">{label}</span>
      <input
        className={`mt-1.5 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] focus:outline-none ${className}`}
        {...rest}
      />
    </label>
  );
}

export function DoclyTabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex flex-wrap gap-1.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5"
    >
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-150 ${
              selected
                ? "bg-[var(--accent-primary)] text-white"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
