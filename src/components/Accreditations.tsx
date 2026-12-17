import Image from "next/image";

import { accreditations, type Accreditation } from "@/lib/content";

/**
 * Trade bodies, accreditations and insurance, as their logos. Hidden until the studio
 * supplies real ones (content.ts).
 */
export function Accreditations({ items = accreditations }: { items?: Accreditation[] }) {
  if (items.length === 0) return null;
  return (
    <section className="accreditations section wrap" aria-labelledby="accreditations-heading">
      <h2 id="accreditations-heading" className="eyebrow">
        Accreditations &amp; insurance
      </h2>
      <ul className="accreditations__list">
        {items.map((item) => {
          const logo = (
            <Image src={item.logo} alt={item.name} className="accreditations__logo" sizes="160px" />
          );
          return (
            <li key={item.name}>
              {item.href ? (
                <a className="accreditations__link" href={item.href} rel="noopener noreferrer">
                  {logo}
                </a>
              ) : (
                logo
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
