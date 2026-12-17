import { BRAND } from "@/lib/brand";

interface DoclyLogoProps {
  /** Compact icon + wordmark or icon only */
  variant?: "full" | "icon";
  size?: "sm" | "md";
  showMotto?: boolean;
}

/**
 * Original Docly geometric mark: rounded deep-green document badge with a warm
 * yellow corner fold and clear green checkmark, legible down to 24px.
 */
export function DoclyMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="8"
        className="fill-[var(--accent-primary)]"
      />
      <path
        d="M9.5 6.5h8.2L23 11.8V24a1.8 1.8 0 0 1-1.8 1.8H9.5A1.8 1.8 0 0 1 7.7 24V8.3a1.8 1.8 0 0 1 1.8-1.8Z"
        fill="#FAF7F2"
      />
      <path
        d="M17.7 6.5v3.8a1.5 1.5 0 0 0 1.5 1.5H23l-5.3-5.3Z"
        fill="#F5B83D"
      />
      <path
        d="m11.6 17.5 2.8 2.8 5.4-5.7"
        fill="none"
        stroke="#0B6B4F"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DoclyLogo({
  variant = "full",
  size = "md",
  showMotto = false,
}: DoclyLogoProps) {
  const iconPx = size === "sm" ? 28 : 34;
  if (variant === "icon") {
    return <DoclyMark size={iconPx} />;
  }

  return (
    <span className="inline-flex items-center gap-2.5">
      <DoclyMark size={iconPx} />
      <span className="leading-none">
        <span
          className={`font-display block font-extrabold tracking-tight text-[var(--text-primary)] ${
            size === "sm" ? "text-base" : "text-lg"
          }`}
        >
          {BRAND.name}
        </span>
        {showMotto && (
          <span className="mt-0.5 hidden text-[11px] font-medium text-[var(--text-secondary)] sm:block">
            {BRAND.motto}
          </span>
        )}
      </span>
    </span>
  );
}
