interface BrandMarkProps {
  className?: string;
}

/**
 * Minimal stepped geometric mark using the three DESIGN.md accent tokens:
 * tertiary (#FF8204), secondary (#FA500F), and primary (#C4001D).
 */
export function BrandMark({ className = '' }: BrandMarkProps) {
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
