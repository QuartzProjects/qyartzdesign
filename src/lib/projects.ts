import type { StaticImageData } from "next/image";

import boutiqueFitOut from "@/assets/work/boutique-fit-out.jpg";
import coffeeBarDoorway from "@/assets/work/hostel-coffee-bar-doorway.jpg";
import coffeeBarHallway from "@/assets/work/hostel-coffee-bar-hallway.jpg";
import coffeeBarStair from "@/assets/work/hostel-coffee-bar-stair.jpg";
import corridorBarReverse from "@/assets/work/hostel-corridor-bar-reverse.jpg";
import corridorBar from "@/assets/work/hostel-corridor-bar.jpg";
import periodOffice from "@/assets/work/period-office.jpg";
import residentialRefurbishment from "@/assets/work/residential-refurbishment.jpg";
import techAccessoriesStore from "@/assets/work/tech-accessories-store.jpg";

import type { ServiceKey } from "./services";

export type ProjectImage = { src: StaticImageData; alt: string };

/** A finished, photographed project, or a design shown in photoreal 3D. */
export type ProjectStatus = "completed" | "visualisation";
export type Sector = "Residential" | "Retail" | "Hospitality" | "Workplace";

export const statusLabels: Record<ProjectStatus, string> = {
  completed: "Completed",
  visualisation: "3D visualisation",
};

export type Project = {
  slug: string;
  title: string;
  status: ProjectStatus;
  sector: Sector;
  /** Shown only when set. Leave out anything the client hasn't agreed to publish. */
  location?: string;
  year?: string;
  /** The services this project illustrates; drives the service pages' related work. */
  services: ServiceKey[];
  /** The first image is the cover. */
  gallery: ProjectImage[];
  summary: string;
  scope: string[];
  /** Case-study narrative: each block is shown only when written. */
  brief?: string;
  approach?: string;
  outcome?: string;
  /** Shown in "Selected work" on the home page, in the order of this list. */
  featured?: boolean;
  /**
   * A wide (two-column, 16:10) tile in the portfolio grid, for landscape pictures. The
   * portfolio has three columns: keep the wide tiles placed so every row fills.
   */
  wide?: boolean;
};

/*
 * Project copy is a first draft written from the images. Please check the
 * titles, descriptions and scope against the real jobs before launch.
 * TODO(client): confirm the hostel renders may be shown, and whether the
 * client can be named.
 * TODO(client): confirm the four photographed projects are the studio's own completed work,
 * and add what can be published of each: location, year, the brief, the approach and the
 * outcome (each appears on the case study once written), plus more photographs.
 */
export const projects: Project[] = [
  {
    slug: "boutique-fit-out",
    title: "Boutique Fit-Out",
    status: "completed",
    sector: "Retail",
    featured: true,
    wide: true,
    services: ["retail-commercial"],
    gallery: [
      {
        src: boutiqueFitOut,
        alt: "A long boutique interior with walnut wall joinery, slim black display frames, a polished stone floor and rows of ceiling spotlights.",
      },
    ],
    summary:
      "A calm, gallery-like shop floor. Warm walnut joinery and slim black display frames line the walls, a polished stone floor runs the full length, and tracked lighting keeps attention on the product.",
    scope: ["Space planning", "Joinery design", "Lighting layout", "Photoreal 3D"],
  },
  {
    slug: "period-office",
    title: "Period Office",
    status: "completed",
    sector: "Workplace",
    featured: true,
    services: ["retail-commercial", "interior-design"],
    gallery: [
      {
        src: periodOffice,
        alt: "A period office with grey panelled walls, an original fireplace, a crystal chandelier, timber desks and a herringbone floor.",
      },
    ],
    summary:
      "A period room turned into a working office. The cornicing, fireplace and chandelier stay; herringbone floors, deep grey panelling and simple timber desks make it a place to work.",
    scope: ["Heritage-sensitive refurbishment", "Furniture & finishes", "Lighting"],
  },
  {
    slug: "hostel-coffee-bar",
    title: "Hostel Coffee Bar",
    status: "visualisation",
    sector: "Hospitality",
    services: ["3d-design", "retail-commercial"],
    gallery: [
      {
        src: coffeeBarDoorway,
        alt: "View through a white moulded doorway to a coffee bar: a fluted walnut counter with brass trim and two brass stools, shelves of cups, reeded glass panels above and two opal pendant lights.",
      },
      {
        src: coffeeBarStair,
        alt: "The coffee bar beside a staircase with lit treads rising to a laundry door, under three opal pendants, with a water refill station set into walnut panelling on the right.",
      },
      {
        src: coffeeBarHallway,
        alt: "The coffee bar seen from the hallway: a pale stone floor, two upholstered stools at the lit counter, the staircase beneath an arched opening and fire extinguishers by a doorway.",
      },
    ],
    summary:
      "A guest coffee bar for a London hostel, visualised before a single fixing went in. Fluted walnut counters on brass plinths, a veined marble top and reeded glass clerestories, lit by opal pendants and warm lines of light beneath the shelves and stair treads.",
    scope: ["Photoreal 3D visualisation", "Counter & joinery design", "Lighting concept", "Material palette"],
  },
  {
    slug: "residential-refurbishment",
    title: "Residential Refurbishment",
    status: "completed",
    sector: "Residential",
    featured: true,
    wide: true,
    services: ["interior-design"],
    gallery: [
      {
        src: residentialRefurbishment,
        alt: "A light bedroom with sage green panelling, an oak herringbone floor, a white bed with a green throw and a tall window.",
      },
    ],
    summary:
      "A light, quiet bedroom. Sage panelling, an oak herringbone floor and soft layered textiles, with a full-height window bringing in the morning.",
    scope: ["Layout & joinery", "Materials & finishes", "Styling"],
  },
  {
    slug: "tech-accessories-store",
    title: "Tech Accessories Store",
    status: "completed",
    sector: "Retail",
    featured: true,
    wide: true,
    services: ["retail-commercial"],
    gallery: [
      {
        src: techAccessoriesStore,
        alt: "A brightly lit phone accessories shop with dense colourful wall displays, bold graphics and a central customisation counter on a timber floor.",
      },
    ],
    summary:
      "A high-energy store built around a while-you-wait case customisation counter. Dense wall merchandising, bold graphics and a clear route through the shop make a small footprint work hard.",
    scope: ["Retail layout", "Fixture design", "Brand graphics integration", "3D visualisation"],
  },
  {
    slug: "hostel-corridor-bar",
    title: "Hostel Corridor Bar",
    status: "visualisation",
    sector: "Hospitality",
    services: ["3d-design", "interior-design"],
    gallery: [
      {
        src: corridorBar,
        alt: "A long corridor coffee bar: a marble counter on a curved fluted walnut base with an espresso machine and lit brass shelves, opposite a perch counter with stools and a backlit mirror, leading to a walnut door numbered 102.",
      },
      {
        src: corridorBarReverse,
        alt: "The corridor bar from the other end: the curved marble counter and stools on the left, opal pendants overhead, and a backlit mirror above a fluted console on the right.",
      },
    ],
    summary:
      "A narrow guest corridor reworked as a place to stop for coffee. A long marble counter on a curved, fluted walnut base faces a perch counter and an antiqued mirror, while a lit ceiling cove and opal pendants keep the corridor warm and bright.",
    scope: ["Photoreal 3D visualisation", "Layout study", "Joinery design", "Lighting concept"],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

export function cover(project: Project): ProjectImage {
  return project.gallery[0]!;
}

export function projectsFor(service: ServiceKey): Project[] {
  return projects.filter((p) => p.services.includes(service));
}

/** The projects for a service's "Related work": its chosen ones, or those tagged with it. */
export function relatedProjects(service: { key: ServiceKey; relatedProjects?: string[] }, limit = 3): Project[] {
  const chosen = service.relatedProjects?.map((slug) => getProject(slug)).filter((p): p is Project => !!p);
  return (chosen?.length ? chosen : projectsFor(service.key)).slice(0, limit);
}

export function featuredProjects(): Project[] {
  return projects.filter((p) => p.featured);
}

/** "Retail · Completed", or "Hospitality · 3D visualisation". */
export function projectMeta(project: Project): string {
  return `${project.sector} · ${statusLabels[project.status]}`;
}
