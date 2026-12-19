import { Link } from "react-router-dom";

export function BrandMark({ className = "" }: { className?: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <rect x="2" y="12" width="4" height="6" fill="#FF8204" />
      <rect x="8" y="7" width="4" height="11" fill="#FA500F" />
      <rect x="14" y="2" width="4" height="16" fill="#C4001D" />
    </svg>
  );
}

export function BrandLogo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2 shrink-0">
      <BrandMark />
      <span
        className="text-[20px] font-medium tracking-[-0.01em] text-ink"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Kairo
      </span>
    </Link>
  );
}
