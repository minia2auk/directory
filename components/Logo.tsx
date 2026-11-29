/**
 * The PaidMCP mark: a lime tile with the "p." face.
 *
 * The colours default to CSS tokens. Generated images cannot read CSS
 * variables, so they pass hex values. app/icon.svg is the same drawing as a
 * static file for the favicon.
 */
export function Logo({
  size = 28,
  fill = "var(--fill)",
  ink = "var(--fill-ink)",
}: {
  size?: number;
  fill?: string;
  ink?: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true">
      <rect width="28" height="28" rx="6" fill={fill} />
      <rect x="8" y="7" width="3" height="15" rx="1.5" fill={ink} />
      <circle
        cx="14.5"
        cy="12"
        r="5"
        fill="none"
        stroke={ink}
        strokeWidth="3"
      />
      <rect x="12.6" y="10.3" width="1.2" height="3" rx="0.6" fill={ink} />
      <rect x="15.3" y="10.3" width="1.2" height="3" rx="0.6" fill={ink} />
      <circle cx="20.6" cy="19.4" r="1.7" fill={ink} />
    </svg>
  );
}
