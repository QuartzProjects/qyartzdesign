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
            {service.title}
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
