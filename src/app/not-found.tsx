import type { Metadata } from "next";
import Link from "next/link";

import { consultation } from "@/lib/site";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="not-found wrap" aria-labelledby="nf-heading">
      <p className="eyebrow">Page not found</p>
      <h1 id="nf-heading" className="page-title">
        This room hasn&apos;t been <em>designed</em> yet.
      </h1>
      <p className="page-lede">The page you were looking for has moved, or never existed.</p>
      <div className="not-found__actions">
        <Link className="button button--solid" href="/">
          Back to the homepage
        </Link>
        <Link className="button button--outline" href="/work">
          View our work
        </Link>
      </div>
      <nav className="not-found__more" aria-label="Elsewhere on the site">
        <ul>
          <li>
            <Link className="text-link" href="/services">
              Services
            </Link>
          </li>
          <li>
            <Link className="text-link" href="/studio">
              The studio
            </Link>
          </li>
          <li>
            <Link className="text-link" href={consultation.href}>
              {consultation.label}
            </Link>
          </li>
        </ul>
      </nav>
    </section>
  );
}
