import { ProjectTile } from "@/components/ProjectTile";
import type { Project } from "@/lib/projects";
import type { Box } from "@/lib/sizes";

/*
 * The home page's four projects, set like a magazine spread on the desktop layout: a wide
 * landscape tile beside a narrower portrait one dropped half a step, then the reverse.
 * Two even columns on tablets, one on phones. The boxes follow the CSS in tiles.css.
 */
const landscape = (wide: number): Box[] => [
  { query: "(min-width: 1440px)", width: wide, unit: "px", ratio: 4 / 3 },
  { query: "(min-width: 900px)", width: 52, unit: "vw", ratio: 4 / 3 },
  { query: "(min-width: 600px)", width: 44, unit: "vw", ratio: 4 / 5 },
  { query: "", width: 90, unit: "vw", ratio: 4 / 3 },
];

const portrait = (narrow: number): Box[] => [
  { query: "(min-width: 1440px)", width: narrow, unit: "px", ratio: 4 / 5 },
  { query: "(min-width: 900px)", width: 37, unit: "vw", ratio: 4 / 5 },
  { query: "(min-width: 600px)", width: 44, unit: "vw", ratio: 4 / 5 },
  { query: "", width: 90, unit: "vw", ratio: 4 / 5 },
];

// Seven and five of the twelve columns of the 1280px content column.
const slots = [landscape(737), portrait(519), portrait(519), landscape(737)];

export function EditorialWorkGrid({ projects }: { projects: Project[] }) {
  return (
    <ul className="editorial-grid" data-lightbox-group="">
      {projects.slice(0, slots.length).map((project, index) => (
        <ProjectTile
          key={project.slug}
          project={project}
          boxes={slots[index]!}
          className={`editorial-grid__item editorial-grid__item--${index % 3 === 0 ? "landscape" : "portrait"}`}
        />
      ))}
    </ul>
  );
}
