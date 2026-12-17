import type { ReactNode } from "react";

/**
 * The one light section a page may have (the process on the home and service pages, the
 * values on the Studio page). It swaps in the cream-band aliases from globals.css, so
 * anything inside reads dark on cream without new colours.
 */
export function CreamBand({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={className ? `cream-band section ${className}` : "cream-band section"} aria-labelledby={labelledBy}>
      <div className="wrap">{children}</div>
    </section>
  );
}
