/** A name, a dotted leader and a price: the row every price list is made of. */
export function PriceRow({
  name,
  price,
  className = "text-13",
  muted = false,
}: {
  name: React.ReactNode;
  price: string;
  className?: string;
  muted?: boolean;
}) {
  return (
    <span className={`flex items-baseline gap-2 font-mono ${className}`}>
      <span className={`min-w-0 truncate ${muted ? "text-muted" : ""}`}>
        {name}
      </span>
      <span className="pm-leader" aria-hidden="true" />
      <span className="pm-price font-medium text-accent">{price}</span>
    </span>
  );
}
