import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConsultationBand } from "@/components/ConsultationBand";
import { JsonLd } from "@/components/JsonLd";
import { WorkIndex } from "@/components/WorkIndex";
import { cover, projects } from "@/lib/projects";
import { siteUrl } from "@/lib/site";
import type { WorkFilterKey } from "@/lib/work-filters";

export const workDescription =
  "Interior design, shop fit-outs, workplaces and photoreal 3D visualisation by Quartz Projects, across London and the South East.";

/**
 * The portfolio, all projects or one filter's (see work/page.tsx and
 * work/filtered/[filter]/page.tsx: each view is prerendered).
 */
export function WorkPageView({ filter }: { filter: WorkFilterKey | null }) {
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${base}/work#page`,
    name: "Portfolio",
    description: workDescription,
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
      <header className="page-head wrap">
        <p className="eyebrow">Portfolio</p>
        <h1 className="page-title">
          Projects, built and <em>imagined</em>.
        </h1>
        <p className="lede page-head__lede">
          Homes, shops, workplaces and hospitality across London and the South East, and the photoreal renders
          that shaped them. Open a project to see every image.
        </p>
      </header>

      <section className="work-index wrap" aria-labelledby="work-index-heading">
        <h2 id="work-index-heading" className="visually-hidden">
          Projects
        </h2>
        <WorkIndex initial={filter} />
      </section>

      <ConsultationBand />
    </>
  );
}
