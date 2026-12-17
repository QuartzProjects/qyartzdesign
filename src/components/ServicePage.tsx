import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConsultationBand } from "@/components/ConsultationBand";
import { CreamBand } from "@/components/CreamBand";
import { Emphasis } from "@/components/Emphasis";
import { Faq } from "@/components/Faq";
import { FromPrice } from "@/components/FromPrice";
import { JsonLd } from "@/components/JsonLd";
import { ProcessSteps } from "@/components/ProcessSteps";
import { SectionHead } from "@/components/SectionHead";
import { WorkGrid, type WorkTile } from "@/components/WorkGrid";
import { pageMetadata } from "@/lib/metadata";
import { relatedProjects, statusLabels } from "@/lib/projects";
import { getService, serviceGroups, type Service, type ServiceKey } from "@/lib/services";
import { consultation, siteUrl } from "@/lib/site";
import { coverSizes, type Box } from "@/lib/sizes";
import { workHref } from "@/lib/work-filters";

/** The service's projects, up to three. A cover the hero already shows gives way to the project's next picture. */
function relatedTiles(service: Service): WorkTile[] {
  return relatedProjects(service).map((project) => ({
    project,
    image: project.gallery.length > 1 && project.gallery[0]!.src === service.image.src ? 1 : 0,
  }));
}

/** The hero picture: beside the text from 900px, under it (4:3 on tablets, 4:5 on phones) below that. */
const heroBoxes: Box[] = [
  { query: "(min-width: 1440px)", width: 519, unit: "px", ratio: 4 / 5 },
  { query: "(min-width: 900px)", width: 37, unit: "vw", ratio: 4 / 5 },
  { query: "(min-width: 600px)", width: 90, unit: "vw", ratio: 4 / 3 },
  { query: "", width: 90, unit: "vw", ratio: 4 / 5 },
];

/** Each service page's own title, description and social card. */
export function serviceMetadata(key: ServiceKey): Metadata {
  const service = getService(key)!;
  return pageMetadata({ title: service.seo.title, description: service.seo.description, path: service.href });
}

/** The page for one service, or a 404 while the service is switched off (see services.ts). */
export function ServicePageFor({ serviceKey }: { serviceKey: ServiceKey }) {
  const service = getService(serviceKey);
  if (!service?.offered) notFound();
  return <ServicePage service={service} />;
}

export function ServicePage({ service }: { service: Service }) {
  const tiles = relatedTiles(service);
  const group = serviceGroups.find((g) => g.key === service.group)!;
  const enquire = `/enquire?type=${service.key}`;
  const url = `${siteUrl()}${service.href}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: service.title,
        serviceType: service.seo.serviceType,
        description: service.seo.description,
        url,
        provider: { "@id": `${siteUrl()}/#business` },
        areaServed: [
          { "@type": "City", name: "London" },
          { "@type": "AdministrativeArea", name: "South East England" },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `${service.title}: what's included`,
          itemListElement: service.included.map((item) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item.title, description: item.text },
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: service.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Breadcrumbs
        trail={[
          { name: "Services", href: "/services" },
          { name: service.title, href: service.href },
        ]}
      />

      <section className="service-hero wrap" aria-labelledby="service-heading">
        <div className="service-hero__text">
          <p className="eyebrow">
            Service {service.numeral} · {group.label}
          </p>
          <h1 id="service-heading" className="page-title">
            <Emphasis text={service.heading} />
          </h1>
          <p className="lede">{service.lede}</p>
          <div className="service-hero__actions">
            <Link className="button button--solid" href={enquire}>
              {consultation.label}
            </Link>
            {tiles.length > 0 && (
              <a className="text-link" href="#work">
                See {service.filterLabel} projects{" "}
                <span className="text-link__arrow" aria-hidden="true">
                  ↓
                </span>
              </a>
            )}
          </div>
        </div>
        <div className="service-hero__media">
          <Image
            src={service.image.src}
            alt={service.image.alt}
            fill
            placeholder="blur"
            quality={85}
            preload
            fetchPriority="high"
            sizes={coverSizes(heroBoxes, service.image.src)}
            style={service.image.position ? { objectPosition: service.image.position } : undefined}
          />
          {service.image.render && <span className="tag">{statusLabels.visualisation}</span>}
        </div>
      </section>

      <section className="audience section wrap" aria-labelledby="audience-heading">
        <SectionHead id="audience-heading" heading="Who it's *for*." />
        <ul className="audience__list">
          {service.audience.map((item) => (
            <li key={item.title} className="audience__item">
              <h3 className="audience__title t-h3">{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="included section section--raised" aria-labelledby="included-heading">
        <div className="wrap">
          <SectionHead
            id="included-heading"
            eyebrow="What's included"
            heading="Scoped to what you *need*."
            text="Every project is scoped to you. These are the parts we most often bring together."
          />
          <ol className="included__list">
            {service.included.map((item, i) => (
              <li key={item.title} className="included__item">
                <span className="included__index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="included__title">{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CreamBand labelledBy="process-heading">
        <SectionHead
          id="process-heading"
          eyebrow="How a project runs"
          heading="Five stages, one golden *thread*."
          link={{ href: "/studio#process", label: "How we work" }}
        />
        <ProcessSteps tone="paper" />
      </CreamBand>

      <FromPrice price={service.fromPrice} />

      {tiles.length > 0 && (
        <section id="work" className="section wrap" aria-labelledby="work-heading">
          <SectionHead
            id="work-heading"
            eyebrow="Related work"
            heading={service.workHeading}
            link={{ href: workHref(service.key), label: "All projects" }}
          />
          <WorkGrid items={tiles} columns={3} />
        </section>
      )}

      <Faq faqs={service.faqs} />

      <ConsultationBand heading={service.cta.heading} action={service.cta.action} href={enquire} />
    </>
  );
}
