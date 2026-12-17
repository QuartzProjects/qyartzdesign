import Image from "next/image";
import Link from "next/link";

import heroImage from "@/assets/hero-bar-dining.jpg";
import { CtaBand } from "@/components/CtaBand";
import { WorkGrid } from "@/components/WorkGrid";
import { pageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/projects";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: `${site.name} · Interior design, London & the South East`,
  absoluteTitle: true,
  description: site.description,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero__intro wrap">
          <h1 id="hero-heading" className="hero__title">
            Interiors with a <em>golden</em> thread.
          </h1>
          <p className="hero__lede">
            Residential, retail and commercial interior design, with photoreal 3D at every stage.
          </p>
          <Link className="button button--outline" href="/enquire">
            Begin your project
          </Link>
        </div>
        <div className="hero__media wrap-wide">
          <Image
            src={heroImage}
            alt="An evening bar and dining room: a curved stone bar with a brass trim, a pale upholstered banquette, marble café tables and warm wall lights."
            fill
            loading="eager"
            fetchPriority="high"
            placeholder="blur"
            quality={85}
            sizes="(min-width: 1440px) 1296px, 90vw"
          />
        </div>
      </section>

      <section id="services" className="services wrap" aria-label="Services">
        <ol className="services__list">
          {services.map((service) => (
            <li key={service.key} className="service service--link">
              <span className="service__numeral" aria-hidden="true">
                {service.numeral}
              </span>
              <h2 className="service__title">
                <Link href={service.href} className="service__link">
                  {service.title}
                  <span className="service__arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              </h2>
              <p className="service__summary">{service.summary}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="work" className="work wrap" aria-labelledby="work-heading">
        <div className="section-head">
          <h2 id="work-heading" className="section-heading">
            Selected work
          </h2>
          <Link className="text-link section-head__link" href="/work">
            View all work
          </Link>
        </div>
        <WorkGrid items={projects.slice(0, 4)} />
      </section>

      <CtaBand />
    </>
  );
}
