import type { StaticImageData } from "next/image";

import type { ServiceKey } from "./services";
import { site } from "./site";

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

/**
 * A founder without a portrait shows only their name and bio, unless the studio would
 * rather have their initial in a frame in its place.
 * TODO(client): set to true only if the studio approves monograms in place of portraits.
 */
export const founderMonograms = false;

/**
 * What the studio holds to, on the Studio page's cream band.
 * TODO(client): confirm, or replace with the studio's own words.
 */
export const studioValues: { numeral: string; title: string; text: string }[] = [
  {
    numeral: "I",
    title: "See it before it's built",
    text: "Photoreal 3D at every stage, so each decision is made looking at the finished space rather than imagining it.",
  },
  {
    numeral: "II",
    title: "One accountable team",
    text: "Design and build under one roof, with one point of contact from the first plan to handover.",
  },
  {
    numeral: "III",
    title: "Details kept true",
    text: "What is drawn is what gets built: every material, finish and detail checked against the design through to completion.",
  },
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

/**
 * What happens after someone gets in touch, as the consultation band at the foot of most
 * pages tells it. Kept free of promises the studio hasn't made (no fees, no timescales
 * beyond the reply time in site.ts).
 * TODO(client): confirm the three steps.
 */
export const consultationSteps: { numeral: string; title: string; text: string }[] = [
  {
    numeral: "I",
    title: "Tell us about the space",
    text: "A few lines on the project, the scope and your timing, by the form, phone or email.",
  },
  {
    numeral: "II",
    title: "We come back to you",
    text: `A reply ${site.replyPromise}, to find a time to talk it through.`,
  },
  {
    numeral: "III",
    title: "A first consultation",
    text: "What you have in mind, what it would take, and the right mix of design, 3D and build.",
  },
];
