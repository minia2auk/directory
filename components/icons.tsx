type IconProps = { size?: number; className?: string };

function Svg({
  size = 18,
  className,
  strokeWidth = 2,
  children,
}: IconProps & { strokeWidth?: number; children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {children}
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function Check(props: IconProps) {
  return (
    <Svg strokeWidth={2.2} {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function Search(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </Svg>
  );
}

export function Menu(props: IconProps) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Svg>
  );
}

export function Close(props: IconProps) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Svg>
  );
}

export function Contrast(props: IconProps) {
  return (
    <Svg strokeWidth={1.8} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 0 0 17Z" fill="currentColor" />
    </Svg>
  );
}

/** The PaidMCP mark: a lime tile with the "p." face. */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="6" fill="var(--fill)" />
      <rect x="8" y="7" width="3" height="15" rx="1.5" fill="var(--fill-ink)" />
      <circle
        cx="14.5"
        cy="12"
        r="5"
        fill="none"
        stroke="var(--fill-ink)"
        strokeWidth="3"
      />
      <rect
        x="12.6"
        y="10.3"
        width="1.2"
        height="3"
        rx="0.6"
        fill="var(--fill-ink)"
      />
      <rect
        x="15.3"
        y="10.3"
        width="1.2"
        height="3"
        rx="0.6"
        fill="var(--fill-ink)"
      />
      <circle cx="20.6" cy="19.4" r="1.7" fill="var(--fill-ink)" />
    </svg>
  );
}
