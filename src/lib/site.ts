import type { StaticImageData } from "next/image";

import boutiqueFitOut from "@/assets/work/boutique-fit-out.jpg";
import periodOffice from "@/assets/work/period-office.jpg";
import residentialRefurbishment from "@/assets/work/residential-refurbishment.jpg";
import techAccessoriesStore from "@/assets/work/tech-accessories-store.jpg";

/**
 * Site-wide content and contact details. Everything a non-developer is likely to
 * want to change lives in this one file.
 */
export const site = {
  name: "Quartz Projects",
  domain: "designbyquartz.com",
  tagline: "Interiors with a golden thread.",
  description:
    "Residential, retail and commercial interior design, with photoreal 3D at every stage. London & the South East.",
  phone: { display: "0208 036 1217", href: "tel:+442080361217" },
  // The design shows "[NEW EMAIL]@designbyquartz.com": the address was still to be
  // chosen. Change it here and it updates everywhere, including the enquiry form.
  email: "hello@designbyquartz.com",
  area: "London & the South East",
} as const;

export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercelProd) return `https://${vercelProd}`;
  return `https://${site.domain}`;
}

export type NavItem = { label: string; href: string };

export const navLeft: NavItem[] = [
  { label: "Services", href: "/#services" },
  { label: "Work", href: "/#work" },
  { label: "Studio", href: "/studio" },
];

export const navRight: NavItem[] = [
  { label: "Journal", href: "/journal" },
  { label: "Enquire", href: "/enquire" },
];

export type ServiceKey = "interior-design" | "retail-commercial" | "3d-design";

export const services: {
  key: ServiceKey;
  numeral: string;
  title: string;
  summary: string;
}[] = [
  {
    key: "interior-design",
    numeral: "I",
    title: "Interior Design",
    summary:
      "Homes designed around how you live: layout, light, materials and every detail in between.",
  },
  {
    key: "retail-commercial",
    numeral: "II",
    title: "Retail & Commercial",
    summary:
      "Shops, hospitality and workplaces designed to perform as well as they look.",
  },
  {
    key: "3d-design",
    numeral: "III",
    title: "3D Design",
    summary:
      "Renders and models that let you decide with confidence, wherever you are in the world.",
  },
];

export type Project = {
  slug: string;
  title: string;
  sector: string;
  service: ServiceKey;
  image: StaticImageData;
  alt: string;
  summary: string;
  scope: string[];
};

export const projects: Project[] = [
  {
    slug: "boutique-fit-out",
    title: "Boutique Fit-Out",
    sector: "Retail",
    service: "retail-commercial",
    image: boutiqueFitOut,
    alt: "A long boutique interior with walnut wall joinery, slim black display frames, a polished stone floor and rows of ceiling spotlights.",
    summary:
      "A calm, gallery-like shop floor. Warm walnut joinery and slim black display frames line the walls, a polished stone floor runs the full length, and tracked lighting keeps attention on the product.",
    scope: ["Space planning", "Joinery design", "Lighting layout", "Photoreal 3D"],
  },
  {
    slug: "tech-accessories-store",
    title: "Tech Accessories Store",
    sector: "Retail",
    service: "retail-commercial",
    image: techAccessoriesStore,
    alt: "A brightly lit phone accessories shop with dense colourful wall displays, bold graphics and a central customisation counter on a timber floor.",
    summary:
      "A high-energy store built around a while-you-wait case customisation counter. Dense wall merchandising, bold graphics and a clear route through the shop make a small footprint work hard.",
    scope: ["Retail layout", "Fixture design", "Brand graphics integration", "3D visualisation"],
  },
  {
    slug: "period-office",
    title: "Period Office",
    sector: "Commercial",
    service: "retail-commercial",
    image: periodOffice,
    alt: "A period office with grey panelled walls, an original fireplace, a crystal chandelier, timber desks and a herringbone floor.",
    summary:
      "A period room turned into a working office. The cornicing, fireplace and chandelier stay; herringbone floors, deep grey panelling and simple timber desks make it a place to work.",
    scope: ["Heritage-sensitive refurbishment", "Furniture & finishes", "Lighting"],
  },
  {
    slug: "residential-refurbishment",
    title: "Residential Refurbishment",
    sector: "Residential",
    service: "interior-design",
    image: residentialRefurbishment,
    alt: "A light bedroom with sage green panelling, an oak herringbone floor, a white bed with a green throw and a tall window.",
    summary:
      "A light, quiet bedroom. Sage panelling, an oak herringbone floor and soft layered textiles, with a full-height window bringing in the morning.",
    scope: ["Layout & joinery", "Materials & finishes", "Styling"],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
