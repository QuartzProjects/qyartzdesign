import Link from "next/link";

import { Emphasis } from "@/components/Emphasis";

/**
 * A section's eyebrow and heading, with an optional line of text or a link on the right
 * (below on phones). `heading` may mark a word for emphasis with *asterisks*.
 */
export function SectionHead({
  id,
  eyebrow,
  heading,
  text,
  link,
}: {
  id: string;
  eyebrow?: string;
  heading: string;
  text?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="sec-head">
      <div className="sec-head__main">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 id={id} className="section-heading">
          <Emphasis text={heading} />
        </h2>
      </div>
      {(text || link) && (
        <div className="sec-head__aside">
          {text && <p>{text}</p>}
          {link && (
            <Link className="text-link" href={link.href}>
              {link.label} <span className="text-link__arrow" aria-hidden="true">→</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
