import type { StaticImageData } from "next/image";

import type { ServiceKey } from "./services";

/*
 * Content slots. Each section that reads from here renders nothing until real content
 * is added: no placeholder quotes, logos or biographies ever reach the site.
 */

export type Testimonial = {
  quote: string;
  name: string;
  /** e.g. "Kitchen and extension, Richmond". Optional. */
  project?: string;
  /** The service pages it may appear on (the home page shows the first one). */
  serviceKeys: ServiceKey[];
};

/** TODO(client): add testimonials, each with the client's permission to publish it. */
export const testimonials: Testimonial[] = [];

export type Accreditation = { name: string; logo: StaticImageData; href?: string };

/** TODO(client): trade body, accreditation and insurance logos (files in src/assets/accreditations/). */
export const accreditations: Accreditation[] = [];

export type Founder = { name: string; role: string; bio: string; portrait?: StaticImageData };

/**
 * The studio's founders. The section on the Studio page appears once a bio is written;
 * founders without a bio are left out of it.
 * TODO(client): confirm roles, and write a short bio for each (a portrait is optional).
 */
export const founders: Founder[] = [
  { name: "Luqman", role: "Co-founder", bio: "" },
  { name: "Elyas", role: "Co-founder", bio: "" },
];

/** How a project runs, shared by the home page, the service pages and the Studio page. */
export const processStages: { numeral: string; title: string; text: string }[] = [
  {
    numeral: "I",
    title: "Listen",
    text: "A first conversation and a visit to the space: how you use it, what it must do, the budget and the timings.",
  },
  {
    numeral: "II",
    title: "Design",
    text: "Layout, light and materials worked out together, from the first plan to the smallest finish.",
  },
  {
    numeral: "III",
    title: "Visualise",
    text: "Photoreal 3D at every stage, so each decision is made seeing the finished space.",
  },
  {
    numeral: "IV",
    title: "Build",
    text: "Built by our own team, or drawn up for your contractor to price and build from.",
  },
  {
    numeral: "V",
    title: "Handover",
    text: "Every detail checked against the design before the space is handed back to you.",
  },
];
