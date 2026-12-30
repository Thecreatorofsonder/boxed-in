interface Props {
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

// Boxed In logo: a rounded square outline with a sonar "break" in the middle —
// the two halves of a word emerging from darkness.
export default function Logo({ size = 28, className, style }: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="27" height="27" rx="7" stroke="currentColor" strokeWidth="3" />
      <path d="M16 2.5 V 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M16 22 V 29.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <circle cx="16" cy="16" r="4.5" fill="var(--accent, #22d3ee)" />
      <circle cx="16" cy="16" r="8.5" stroke="var(--accent, #22d3ee)" strokeWidth="1.6" opacity="0.45" />
      <circle cx="16" cy="16" r="12.5" stroke="var(--accent, #22d3ee)" strokeWidth="1.2" opacity="0.2" />
    </svg>
  );
}
