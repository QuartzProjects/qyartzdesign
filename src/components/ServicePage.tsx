import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { WorkGrid, type WorkTile } from "@/components/WorkGrid";
import { getProject, relatedProjects, type ProjectImage } from "@/lib/projects";
import { pageMetadata } from "@/lib/metadata";
import { getService, offeredServices, type Service, type ServiceKey } from "@/lib/services";
import { site, siteUrl } from "@/lib/site";

/** Renders "Words with an *emphasised* word." with the starred word in italic gold. */
export function Emphasis({ text }: { text: string }) {
  return text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : <Fragment key={i}>{part}</Fragment>));
}

/** The pictures each service page leads with and the work it shows. */
function pageMedia(service: Service): { hero: ProjectImage[]; position?: string; tiles: WorkTile[] } {
  if (service.key === "3d-design") {
    // Five renders, each shown once: three in the hero, two as project covers.
    const bar = getProject("hostel-coffee-bar")!;
    const corridor = getProject("hostel-corridor-bar")!;
    return {
      hero: [corridor.gallery[1]!, bar.gallery[1]!, bar.gallery[2]!],
      tiles: ["hostel-coffee-bar", "hostel-corridor-bar", "tech-accessories-store", "boutique-fit-out"].map((slug) => ({
        project: getProject(slug)!,
      })),
    };
  }
  return {
    hero: [{ src: service.image.src, alt: service.image.alt }],
    position: service.image.position,
    tiles: relatedProjects(service).map((p) => ({ project: p })),
  };
}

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
  const { hero, position, tiles } = pageMedia(service);
  const others = offeredServices().filter((s) => s.key !== service.key && s.group === service.group);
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
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl()}/` },
          { "@type": "ListItem", position: 2, name: service.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />

      <section className="page-intro wrap" aria-labelledby="service-heading">
        <span className="eyebrow">
          <Link href="/#services">Services</Link>
          <span aria-hidden="true"> · </span>
          {service.numeral}
        </span>
        <h1 id="service-heading" className="page-title">
          <Emphasis text={service.heading} />
        </h1>
        <p className="page-lede">{service.lede}</p>
        <div className="page-actions">
          <Link className="button button--outline" href={`/enquire?type=${service.key}`}>
            Begin your project
          </Link>
          <a className="text-link" href="#work-heading">
            See the work
          </a>
        </div>
      </section>

      <div className={`service-media wrap-wide${hero.length > 1 ? " service-media--triptych" : ""}`}>
        {hero.map((picture, i) => (
          <div key={picture.src.src} className="service-media__frame">
            <Image
              src={picture.src}
              alt={picture.alt}
              fill
              placeholder="blur"
              quality={85}
              // The first image is the largest thing on screen: fetch it first.
              {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : { loading: "eager" as const })}
              sizes={hero.length > 1 ? "(min-width: 900px) 30vw, (min-width: 600px) 31vw, 90vw" : "(min-width: 1440px) 1376px, 92vw"}
              style={position ? { objectPosition: position } : undefined}
            />
          </div>
        ))}
      </div>

      <section className="included wrap" aria-labelledby="included-heading">
        <div className="included__intro">
          <h2 id="included-heading" className="section-heading">
            What&apos;s included
          </h2>
          <p>Every project is scoped to what you need. These are the parts we most often bring together.</p>
        </div>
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
      </section>

      <section className="work wrap" aria-labelledby="work-heading">
        <div className="section-head">
          <h2 id="work-heading" className="section-heading">
            {service.workHeading}
          </h2>
          <Link className="text-link section-head__link" href={`/work?filter=${service.key}`}>
            More in the portfolio
          </Link>
        </div>
        <WorkGrid items={tiles} columns={tiles.length === 3 ? 3 : 4} showLabel />
      </section>

      <section className="faq wrap" aria-labelledby="faq-heading">
        <div className="faq__intro">
          <h2 id="faq-heading" className="section-heading">
            Questions, answered
          </h2>
          <p>
            Something else on your mind? Call <a href={site.phone.href}>{site.phone.display}</a> or email{" "}
            <a href={`mailto:${site.email}`}>{site.email}</a>.
          </p>
        </div>
        <div className="faq__list">
          {service.faqs.map((faq) => (
            <details key={faq.question} className="faq__item">
              <summary className="faq__question">
                <span>{faq.question}</span>
                <span className="faq__icon" aria-hidden="true" />
              </summary>
              <p className="faq__answer">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <nav className="related-services wrap" aria-labelledby="related-heading">
        <h2 id="related-heading" className="eyebrow">
          Also from the studio
        </h2>
        <ul>
          {others.map((other) => (
            <li key={other.key}>
              <Link href={other.href} className="related-service">
                <span className="service__numeral" aria-hidden="true">
                  {other.numeral}
                </span>
                <span className="related-service__title">
                  {other.title}
                  <span className="related-service__arrow" aria-hidden="true">
                    →
                  </span>
                </span>
                <span className="related-service__summary">{other.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <CtaBand heading={service.cta.heading} action={service.cta.action} href={`/enquire?type=${service.key}`} />
    </>
  );
}
