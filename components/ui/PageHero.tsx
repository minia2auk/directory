/** The band at the top of a page: eyebrow, headline, lead and optional extras. */
export function PageHero({
  eyebrow,
  title,
  lead,
  size = "page",
  aside,
  beam = false,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  /** "display" is the larger headline used on Home and Build. */
  size?: "display" | "page";
  /** A second column beside the text, such as a terminal. */
  aside?: React.ReactNode;
  /** The line of light that travels along the bottom edge. */
  beam?: boolean;
  children?: React.ReactNode;
}) {
  const text = (
    <div className="pm-stagger flex min-w-0 flex-col gap-5">
      {eyebrow ? <div className="pm-eyebrow text-muted">{eyebrow}</div> : null}
      <h1 className={size === "display" ? "pm-h1 pm-h1-display" : "pm-h1"}>
        {title}
      </h1>
      {lead ? <p className="pm-lead">{lead}</p> : null}
      {children}
    </div>
  );

  return (
    <section className="pm-dots relative overflow-hidden border-b border-line">
      {beam ? <span className="pm-beam" aria-hidden="true" /> : null}
      <div
        className={`pm-wrap pm-hero ${aside ? "grid items-center gap-x-16 gap-y-8 lg:grid-cols-2" : ""}`}
      >
        {text}
        {aside}
      </div>
    </section>
  );
}
