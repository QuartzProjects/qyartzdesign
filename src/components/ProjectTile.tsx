import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import { projectMeta, statusLabels, type Project } from "@/lib/projects";
import { coverSizes, type Box } from "@/lib/sizes";

/**
 * One project in a grid: the picture, a "3D visualisation" tag on renders, the title, the
 * sector and status, and (in the portfolio) the summary. The caption sits under the
 * picture, never over it.
 *
 * The tile is a real link to the project page, so it works without JavaScript and opens in
 * a new tab; the lightbox (Lightbox.tsx) takes ordinary clicks and shows the project over
 * the page, moving through the tiles of the same `[data-lightbox-group]`. It morphs from
 * the `[data-lightbox-media]` box, so that box holds the picture alone.
 */
export function ProjectTile({
  project,
  image = 0,
  boxes,
  headingLevel = 3,
  summary = false,
  preload = false,
  hidden,
  className,
}: {
  project: Project;
  /** Which gallery picture the tile shows, and the lightbox opens at. Defaults to the cover. */
  image?: number;
  /** The tile's picture box at each breakpoint, for `sizes`. */
  boxes: Box[];
  headingLevel?: 2 | 3;
  summary?: boolean;
  /** For a tile at the top of a page, where it is the largest thing in view on a phone. */
  preload?: boolean;
  hidden?: boolean;
  className?: string;
}) {
  const picture = project.gallery[image] ?? project.gallery[0]!;
  const Heading = `h${headingLevel}` as const;
  return (
    <li
      className={className ? `tile ${className}` : "tile"}
      hidden={hidden || undefined}
      style={{ "--vt-name": `work-${project.slug}-${image}` } as CSSProperties}
    >
      <Link
        href={`/work/${project.slug}`}
        className="tile__link"
        aria-haspopup="dialog"
        data-lightbox={project.slug}
        data-lightbox-image={image}
      >
        <span className="tile__frame">
          <span className="tile__media" data-lightbox-media="">
            <Image
              src={picture.src}
              alt={picture.alt}
              fill
              placeholder="blur"
              preload={preload}
              fetchPriority={preload ? "high" : undefined}
              sizes={coverSizes(boxes, picture.src)}
            />
          </span>
          {project.status === "visualisation" && <span className="tag">{statusLabels.visualisation}</span>}
        </span>
        <span className="tile__caption">
          <Heading className="tile__title">
            {project.title}
            <span className="tile__arrow" aria-hidden="true">
              →
            </span>
          </Heading>
          <span className="tile__meta">{projectMeta(project)}</span>
          {summary && <span className="tile__summary">{project.summary}</span>}
        </span>
      </Link>
    </li>
  );
}
