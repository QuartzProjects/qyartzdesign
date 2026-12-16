import Image from "next/image";
import Link from "next/link";

import type { Project } from "@/lib/projects";

export type WorkTile = {
  project: Project;
  /** Which gallery image the tile shows (and the lightbox opens at). Defaults to the cover. */
  image?: number;
};

const sizes = {
  3: "(min-width: 1360px) 416px, (min-width: 900px) 30vw, (min-width: 600px) 31vw, 90vw",
  4: "(min-width: 1360px) 308px, (min-width: 900px) 23vw, (min-width: 600px) 46vw, 90vw",
} as const;

/**
 * A grid of project tiles. Each tile is a real link to the project page, so it
 * works without JavaScript and can be opened in a new tab; the lightbox
 * intercepts ordinary clicks to show the project over the current page.
 */
export function WorkGrid({
  items,
  headingLevel = 3,
  columns = 4,
  showLabel = false,
}: {
  items: (Project | WorkTile)[];
  headingLevel?: 2 | 3;
  columns?: 3 | 4;
  showLabel?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const tiles = items.map((item) => ("project" in item ? item : { project: item }));
  return (
    <ul className={`work-grid${columns === 3 ? " work-grid--3" : ""}`}>
      {tiles.map(({ project, image = 0 }) => {
        const picture = project.gallery[image] ?? project.gallery[0]!;
        return (
          <li key={`${project.slug}-${image}`} className="work-card">
            <Link
              href={`/work/${project.slug}`}
              className="work-card__link"
              data-lightbox={project.slug}
              data-lightbox-image={image}
            >
              <span className="work-card__media">
                <Image src={picture.src} alt={picture.alt} fill placeholder="blur" sizes={sizes[columns]} />
              </span>
              <span className="work-card__caption">
                {showLabel && <span className="work-card__label">{project.label}</span>}
                <Heading className="work-card__title">
                  {project.title}
                  <span className="work-card__arrow" aria-hidden="true">
                    →
                  </span>
                </Heading>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
