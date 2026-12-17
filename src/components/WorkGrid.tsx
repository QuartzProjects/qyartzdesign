import { ProjectTile } from "@/components/ProjectTile";
import type { Project } from "@/lib/projects";
import type { ServiceKey } from "@/lib/services";
import type { Box } from "@/lib/sizes";

export type WorkTile = {
  project: Project;
  /** Which gallery image the tile shows (and the lightbox opens at). Defaults to the cover. */
  image?: number;
};

/** A tile's box at each breakpoint: the content column split into 3 or 4, 2 on tablets, 1 on phones. */
const boxes: Record<3 | 4, Box[]> = {
  3: [
    { query: "(min-width: 1440px)", width: 411, unit: "px", ratio: 4 / 5 },
    { query: "(min-width: 900px)", width: 29, unit: "vw", ratio: 4 / 5 },
    { query: "(min-width: 600px)", width: 44, unit: "vw", ratio: 4 / 5 },
    { query: "", width: 90, unit: "vw", ratio: 4 / 5 },
  ],
  4: [
    { query: "(min-width: 1440px)", width: 302, unit: "px", ratio: 4 / 5 },
    { query: "(min-width: 900px)", width: 22, unit: "vw", ratio: 4 / 5 },
    { query: "(min-width: 600px)", width: 44, unit: "vw", ratio: 4 / 5 },
    { query: "", width: 90, unit: "vw", ratio: 4 / 5 },
  ],
};

/**
 * A plain grid of project tiles (see ProjectTile), one lightbox group. The portfolio, the
 * service pages' related work and the case study's next projects use it.
 */
export function WorkGrid({
  items,
  headingLevel = 3,
  columns = 3,
  summary = false,
  filter = null,
  preloadFirst = false,
}: {
  items: (Project | WorkTile)[];
  headingLevel?: 2 | 3;
  columns?: 3 | 4;
  summary?: boolean;
  /** Hides the tiles that don't belong to this service (the portfolio filter). */
  filter?: ServiceKey | null;
  /** For a grid at the top of the page, where the first tile is the largest thing in view on a phone. */
  preloadFirst?: boolean;
}) {
  const tiles = items.map((item) => ("project" in item ? item : { project: item }));
  return (
    <ul className={`tile-grid tile-grid--${columns}`} data-lightbox-group="">
      {tiles.map(({ project, image = 0 }, index) => (
        <ProjectTile
          key={`${project.slug}-${image}`}
          project={project}
          image={image}
          boxes={boxes[columns]}
          headingLevel={headingLevel}
          summary={summary}
          preload={preloadFirst && index === 0}
          hidden={filter ? !project.services.includes(filter) : undefined}
        />
      ))}
    </ul>
  );
}
