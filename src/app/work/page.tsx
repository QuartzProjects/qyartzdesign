import type { Metadata } from "next";

import { ConsultationBand } from "@/components/ConsultationBand";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { WorkIndex } from "@/components/WorkIndex";
import { pageMetadata } from "@/lib/metadata";
import { cover, projects } from "@/lib/projects";
import { offeredServices } from "@/lib/services";
import { siteUrl } from "@/lib/site";

const description =
  "Interior design, shop fit-outs, workplaces and photoreal 3D visualisation by Quartz Projects, across London and the South East. Filter by service.";

export const metadata: Metadata = pageMetadata({
  title: "Portfolio: Interior, Retail & 3D Design Projects",
  description,
  path: "/work",
});

export default function WorkPage() {
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${base}/work#page`,
    name: "Portfolio",
    description,
    url: `${base}/work`,
    isPartOf: { "@id": `${base}/#business` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: projects.map((project, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${base}/work/${project.slug}`,
        name: project.title,
        image: `${base}${cover(project).src.src}`,
      })),
    },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Breadcrumbs trail={[{ name: "Work", href: "/work" }]} />
      <header className="page-intro wrap">
        <span className="eyebrow">Portfolio</span>
        <h1 className="page-title">
          Projects, built and <em>imagined</em>.
        </h1>
        <p className="page-lede">
          Homes, shops, workplaces and hospitality across London and the South East, and the photoreal renders
          that shaped them. Open a project to see every image.
        </p>
      </header>

      <section className="work-index wrap" aria-labelledby="work-index-heading">
        <h2 id="work-index-heading" className="visually-hidden">
          Projects
        </h2>
        <WorkIndex
          filters={offeredServices()
            .filter((s) => projects.some((p) => p.services.includes(s.key)))
            .map((s) => ({ key: s.key, label: s.filterLabel }))}
        />
      </section>

      <ConsultationBand />
    </>
  );
}
