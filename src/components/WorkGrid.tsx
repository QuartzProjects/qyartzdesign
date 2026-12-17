import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { statusLabels, type Project, type ProjectImage } from "@/lib/projects";
import type { ServiceKey } from "@/lib/services";

export type WorkTile = {
  project: Project;
  /** Which gallery image the tile shows (and the lightbox opens at). Defaults to the cover. */
  image?: number;
};

/** How wide a tile is at each breakpoint, as [media query, width, unit]. */
const tileWidths = {
  3: [["(min-width: 1360px)", 416, "px"], ["(min-width: 900px)", 30, "vw"], ["(min-width: 600px)", 31, "vw"], ["", 90, "vw"]],
  4: [["(min-width: 1360px)", 308, "px"], ["(min-width: 900px)", 23, "vw"], ["(min-width: 600px)", 46, "vw"], ["", 90, "vw"]],
} as const;

/**
 * The `sizes` for a tile's picture. Tiles are portrait (3:4, or 4:5 on phones)
 * and the picture fills them, so a landscape picture is drawn wider than the
 * tile: a 16:9 one about 2.4 times as wide. Asking for the tile's own width
 * would fetch a file too small and leave it soft.
 */
function tileSizes(columns: 3 | 4, picture: ProjectImage): string {
  const ratio = picture.src.width / picture.src.height;
  return tileWidths[columns]
    .map(([query, width, unit]) => {
      const tileRatio = query ? 3 / 4 : 4 / 5;
      const drawn = Math.round(width * Math.max(1, ratio / tileRatio));
      return `${query} ${drawn}${unit}`.trim();
    })
    .join(", ");
}

/**
 * A grid of project tiles. Each tile is a real link to the project page, so it
 * works without JavaScript and can be opened in a new tab; the lightbox
 * (see Lightbox.tsx) intercepts ordinary clicks to show the project over the
 * current page, moving through the tiles of this grid.
 */
export function WorkGrid({
  items,
  headingLevel = 3,
  columns = 4,
  showLabel = false,
  filter = null,
  preloadFirst = false,
}: {
  items: (Project | WorkTile)[];
  headingLevel?: 2 | 3;
  columns?: 3 | 4;
  showLabel?: boolean;
  /** Hides the tiles that don't belong to this service (the portfolio filter). */
  filter?: ServiceKey | null;
  /** For a grid at the top of the page, where the first tile is the largest thing in view on a phone. */
  preloadFirst?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const tiles = items.map((item) => ("project" in item ? item : { project: item }));
  return (
    <ul className={`work-grid${columns === 3 ? " work-grid--3" : ""}`} data-lightbox-group="">
      {tiles.map(({ project, image = 0 }, index) => {
        const picture = project.gallery[image] ?? project.gallery[0]!;
        const pictures = project.gallery.length;
        return (
          <li
            key={`${project.slug}-${image}`}
            className="work-card"
            hidden={filter ? !project.services.includes(filter) : undefined}
            style={{ "--vt-name": `work-${project.slug}` } as CSSProperties}
          >
            <Link
              href={`/work/${project.slug}`}
              className="work-card__link"
              aria-haspopup="dialog"
              data-lightbox={project.slug}
              data-lightbox-image={image}
            >
              <span className="work-card__media" data-lightbox-media="">
                <Image
                  src={picture.src}
                  alt={picture.alt}
                  fill
                  placeholder="blur"
                  preload={preloadFirst && index === 0}
                  fetchPriority={preloadFirst && index === 0 ? "high" : undefined}
                  sizes={tileSizes(columns, picture)}
                />
              </span>
              {pictures > 1 && <span className="work-card__count">{pictures} images</span>}
              <span className="work-card__caption">
                {showLabel && (
                  <span className="work-card__label">
                    {project.status === "visualisation" ? statusLabels.visualisation : project.sector}
                  </span>
                )}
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
