import Link from "next/link";

import { consultation, site } from "@/lib/site";

/**
 * Call and Book, always to hand at the foot of a phone's screen (hidden from 900px, where
 * the header has both). It needs no JavaScript: the stylesheet hides it on the enquiry
 * page, while the menu or the lightbox is open, and while someone is typing in a field
 * (so it never sits on top of the keyboard).
 */
export function MobileActionBar() {
  return (
    <nav className="action-bar" aria-label="Call or book">
      <a className="button button--outline button--small" href={site.phone.href}>
        Call<span className="visually-hidden"> {site.phone.display}</span>
      </a>
      <Link className="button button--solid button--small" href={consultation.href}>
        {consultation.label}
      </Link>
    </nav>
  );
}
