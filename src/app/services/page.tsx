import Link from "next/link";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConsultationBand } from "@/components/ConsultationBand";
import { JsonLd } from "@/components/JsonLd";
import { SectionHead } from "@/components/SectionHead";
import { ServiceRow } from "@/components/ServiceRow";
import { pageMetadata } from "@/lib/metadata";
import { offeredServices, serviceGroups } from "@/lib/services";
import { site, siteUrl } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Services: interior design, 3D visualisation and build",
  description: `Interior design, photoreal 3D, FF&E, residential build and commercial fit-out from ${site.name}, one accountable team across London and the South East.`,
  path: "/services",
});

/** "Where does your project start?": each card opens the enquiry form at that scope. */
const starts = [
  {
    scope: "design",
    title: "Design only",
    text: "A designed scheme, drawings and a specification for your own builder to price and build from.",
  },
  {
    scope: "design-3d",
    title: "Design + 3D",
    text: "The design, with photoreal 3D of the finished space so every decision is made seeing it.",
  },
  {
    scope: "design-build",
    title: "Design & build",
    text: "One team from the first plan to handover: designed, visualised and built.",
  },
];

export default function ServicesPage() {
  const services = offeredServices();
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${site.name} services`,
    itemListElement: services.map((service, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: service.title,
      url: `${base}${service.href}`,
    })),
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Breadcrumbs trail={[{ name: "Services", href: "/services" }]} />

      <header className="page-head wrap">
        <p className="eyebrow">Services</p>
        <h1 className="page-title">
          Design to build, <em>one</em> accountable team.
        </h1>
        <p className="lede page-head__lede">
          Interior design, photoreal 3D and the building work itself, under one roof. Start with the part you
          need; the rest is there when the project calls for it.
        </p>
      </header>

      <section className="finder section wrap" aria-labelledby="finder-heading">
        <SectionHead id="finder-heading" eyebrow="Start here" heading="Where does your project *start*?" />
        <ul className="finder__list" data-spotlight>
          {starts.map((start) => (
            <li key={start.scope} className="finder-card card">
              <h3 className="finder-card__title">
                <Link className="stretched" href={`/enquire?scope=${start.scope}`}>
                  {start.title}
                </Link>
              </h3>
              <p className="finder-card__text">{start.text}</p>
              <span className="finder-card__go" aria-hidden="true">
                Begin here <span className="text-link__arrow">→</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {serviceGroups.map((group) => {
        const list = services.filter((s) => s.group === group.key);
        if (list.length === 0) return null;
        return (
          <section
            key={group.key}
            id={group.key}
            className="service-group section wrap"
            aria-labelledby={`${group.key}-heading`}
          >
            <div className="service-group__head">
              <h2 id={`${group.key}-heading`} className="section-heading">
                {group.label}
              </h2>
              <p className="service-group__lede">{group.lede}</p>
            </div>
            <ul className="service-rows">
              {list.map((service) => (
                <ServiceRow key={service.key} service={service} />
              ))}
            </ul>
          </section>
        );
      })}

      <ConsultationBand heading="Not sure which you *need*?" />
    </>
  );
}
