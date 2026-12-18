import Image from "next/image";
import Link from "next/link";

import heroImage from "@/assets/hero-bar-dining.jpg";
import corridorBar from "@/assets/work/hostel-corridor-bar.jpg";
import { ConsultationBand } from "@/components/ConsultationBand";
import { CreamBand } from "@/components/CreamBand";
import { EditorialWorkGrid } from "@/components/EditorialWorkGrid";
import { HeroPicture } from "@/components/HeroPicture";
import { ProcessSteps } from "@/components/ProcessSteps";
import { SectionHead } from "@/components/SectionHead";
import { ServiceCard } from "@/components/ServiceCard";
import { TestimonialSlot } from "@/components/TestimonialSlot";
import { pageMetadata } from "@/lib/metadata";
import { featuredProjects, statusLabels } from "@/lib/projects";
import { getService, serviceGroups, services } from "@/lib/services";
import { consultation, site } from "@/lib/site";

export const metadata = pageMetadata({
  title: `${site.name} · Interior design, London & the South East`,
  absoluteTitle: true,
  description: site.description,
  path: "/",
});

const interior = getService("interior-design")!;
const retail = getService("retail-commercial")!;
const visualisation = getService("3d-design")!;
const residentialBuild = getService("residential-build")!;
const buildGroup = serviceGroups.find((g) => g.key === "build")!;

/** The four cards under "What we do": three Design services, and Build as one. */
const cards = [
  { href: interior.href, title: interior.title, summary: interior.summary, image: interior.image },
  { href: retail.href, title: retail.title, summary: retail.summary, image: retail.image },
  { href: visualisation.href, title: "3D Visualisation", summary: visualisation.summary, image: visualisation.image },
  {
    href: "/services#build",
    title: "Design & Build",
    summary: `${buildGroup.lede} ${services
      .filter((s) => s.group === "build" && s.offered)
      .map((s) => s.title)
      .join(" and ")}.`,
    // TODO(assets): the kitchen render (renders/kitchen.jpg) belongs here once supplied.
    image: residentialBuild.image,
  },
].map((card, i) => ({ ...card, numeral: ["I", "II", "III", "IV"][i]! }));

/** What a visualisation gives you, from the 3D service's own list. */
const deliverables = visualisation.included.slice(0, 3);

export default function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero__head wrap">
          <div className="hero__main">
            <p className="eyebrow">Interior design · 3D · Build</p>
            <h1 id="hero-heading" className="hero__title t-display">
              Interiors with a <em>golden</em> thread.
            </h1>
          </div>
          <div className="hero__aside">
            <p className="hero__lede lede">
              Residential, retail and commercial interior design, with photoreal 3D at every stage.
            </p>
            <div className="hero__actions">
              <Link className="button button--solid" href={consultation.href} data-magnetic>
                {consultation.label}
              </Link>
              <Link className="text-link" href="/work" data-magnetic>
                View our work{" "}
                <span className="text-link__arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
        <figure className="hero__figure wrap-wide">
          <div className="hero__media">
            {/* TODO(assets): the brief puts the drawing-room render (renders/living.jpg) here. */}
            <HeroPicture
              fallback={heroImage}
              alt="An evening bar and dining room: a curved stone bar with a brass trim, a pale upholstered banquette, marble café tables and warm wall lights."
              sizes="(min-width: 1440px) 1376px, 92vw"
            />
          </div>
          <figcaption className="hero__caption meta">
            <span>Bar and dining room · {statusLabels.visualisation}</span>
            <span>{site.reach}</span>
          </figcaption>
        </figure>
      </section>

      <section className="intro section wrap" aria-labelledby="intro-heading">
        <h2 id="intro-heading" className="eyebrow intro__eyebrow">
          The studio
        </h2>
        <div className="intro__body">
          {/* TODO(client): confirm the studio statement. */}
          <p className="statement">
            Every project starts with how a space will be used. We design it with you, show you every
            decision in photoreal <em>3D</em>, then build it with one accountable team.
          </p>
          <ul className="intro__facts" aria-label="At a glance">
            <li className="intro__fact">Design to build</li>
            <li className="intro__fact">Photoreal 3D, every stage</li>
            <li className="intro__fact">Homes &amp; commercial</li>
          </ul>
          <Link className="text-link" href="/studio">
            About the studio{" "}
            <span className="text-link__arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>

      <section id="services" className="section section--raised" aria-labelledby="services-heading">
        <div className="wrap">
          <SectionHead
            id="services-heading"
            eyebrow="What we do"
            heading="Design, visualise and build, under *one* roof."
            link={{ href: "/services", label: "All services" }}
          />
          <ul className="service-cards">
            {cards.map((card) => (
              <ServiceCard key={card.href} {...card} />
            ))}
          </ul>
        </div>
      </section>

      <section id="work" className="section wrap" aria-labelledby="work-heading">
        <SectionHead
          id="work-heading"
          eyebrow="Selected work"
          heading="Recent *projects*."
          link={{ href: "/work", label: "All projects" }}
        />
        <EditorialWorkGrid projects={featuredProjects()} />
      </section>

      <CreamBand labelledBy="process-heading">
        <SectionHead
          id="process-heading"
          eyebrow="How we work"
          heading="Five stages, one golden *thread*."
          link={{ href: "/studio#process", label: "How we work" }}
        />
        <ProcessSteps tone="paper" />
      </CreamBand>

      <section className="feature-3d section wrap" aria-labelledby="feature-3d-heading">
        <div className="feature-3d__media">
          {/* TODO(assets): the brief puts the restaurant render here, once the hero has the drawing-room render. */}
          <Image
            src={corridorBar}
            alt="A 3D render of a long corridor coffee bar: a marble counter on a fluted walnut base, lit brass shelves and a perch counter with stools opposite."
            fill
            placeholder="blur"
            sizes="(min-width: 1440px) 592px, (min-width: 900px) 42vw, 90vw"
          />
          <span className="tag">{statusLabels.visualisation}</span>
        </div>
        <div className="feature-3d__body">
          <p className="eyebrow">Photoreal 3D</p>
          <h2 id="feature-3d-heading" className="section-heading">
            See the room <em>before</em> it&apos;s built.
          </h2>
          <p className="lede">{visualisation.lede}</p>
          <ul className="feature-3d__list">
            {deliverables.map((item) => (
              <li key={item.title} className="feature-3d__item">
                <h3 className="feature-3d__title">{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
          <Link className="button button--outline" href={visualisation.href}>
            3D visualisation
            <span className="button__arrow" aria-hidden="true">
              →
            </span>
          </Link>
        </div>
      </section>

      <TestimonialSlot />

      <ConsultationBand />
    </>
  );
}
