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

export type Project = {
  slug: string;
  title: string;
  /** Shown on tiles and in the lightbox, e.g. "Retail" or "3D visualisation". */
  label: string;
  sector: string;
  /** The services this project illustrates; drives the portfolio filter and service pages. */
  services: ServiceKey[];
  /** The first image is the cover. */
  gallery: ProjectImage[];
  summary: string;
  scope: string[];
};

/*
 * Project copy is a first draft written from the images. Please check the
 * titles, descriptions and scope against the real jobs before launch.
 * TODO(client): confirm the hostel renders may be shown, and whether the
 * client can be named.
 */
export const projects: Project[] = [
  {
    slug: "boutique-fit-out",
    title: "Boutique Fit-Out",
    label: "Retail",
    sector: "Retail",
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
    slug: "tech-accessories-store",
    title: "Tech Accessories Store",
    label: "Retail",
    sector: "Retail",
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
    slug: "period-office",
    title: "Period Office",
    label: "Commercial",
    sector: "Commercial",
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
    slug: "residential-refurbishment",
    title: "Residential Refurbishment",
    label: "Residential",
    sector: "Residential",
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
    slug: "hostel-coffee-bar",
    title: "Hostel Coffee Bar",
    label: "3D visualisation",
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
    slug: "hostel-corridor-bar",
    title: "Hostel Corridor Bar",
    label: "3D visualisation",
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
