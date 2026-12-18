import Link from "next/link";

import type { Service } from "@/lib/services";

/** One service on the services page: numeral, name, summary; the whole row is the link. */
export function ServiceRow({ service }: { service: Service }) {
  return (
    <li className="service-row card">
      <span className="numeral" aria-hidden="true">
        {service.numeral}
      </span>
      <div className="service-row__body">
        <h3 className="service-row__title">
          <Link href={service.href} className="stretched">
            {/* The name moves on hover, not the link: the link's ::after covers the row. */}
            <span className="service-row__name">{service.title}</span>
          </Link>
        </h3>
        <p className="service-row__summary">{service.summary}</p>
      </div>
      <span className="service-row__arrow" aria-hidden="true">
        →
      </span>
    </li>
  );
}
