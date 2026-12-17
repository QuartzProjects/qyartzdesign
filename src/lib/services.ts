import type { StaticImageData } from "next/image";

import coffeeBarDoorway from "@/assets/work/hostel-coffee-bar-doorway.jpg";
import coffeeBarStair from "@/assets/work/hostel-coffee-bar-stair.jpg";
import boutiqueFitOut from "@/assets/work/boutique-fit-out.jpg";
import periodOffice from "@/assets/work/period-office.jpg";
import residentialRefurbishment from "@/assets/work/residential-refurbishment.jpg";
import techAccessoriesStore from "@/assets/work/tech-accessories-store.jpg";

export type ServiceKey =
  | "interior-design"
  | "retail-commercial"
  | "3d-design"
  | "ffe-specification"
  | "residential-build"
  | "commercial-fit-out";

/** Design services come first in the menu, then the build services. */
export type ServiceGroup = "design" | "build";

export const serviceGroups: { key: ServiceGroup; label: string; lede: string }[] = [
  { key: "design", label: "Design", lede: "Interiors, visualisation and specification." },
  { key: "build", label: "Build", lede: "The design built by the same accountable team." },
];

export type Service = {
  key: ServiceKey;
  /** The page lives at `/${key}`. */
  href: `/${ServiceKey}`;
  numeral: string;
  group: ServiceGroup;
  /**
   * Switched off, a service disappears from the menus, the services page, the sitemap and
   * the enquiry form, and its page returns 404.
   */
  offered: boolean;
  title: string;
  /** Short line used in the menus, on cards and on the services page. */
  summary: string;
  /** Label for the portfolio filter. */
  filterLabel: string;
  seo: { title: string; description: string; serviceType: string };
  /** The heading's emphasised word is wrapped in *asterisks*. */
  heading: string;
  lede: string;
  /** The page's picture, cropped to a portrait; `position` picks the part to keep. */
  /** `render` marks a 3D visualisation, which is tagged as one wherever it is shown. */
  image: { src: StaticImageData; alt: string; position?: string; render?: boolean };
  /** "Who it's for": three kinds of client. */
  audience: { title: string; text: string }[];
  included: { title: string; text: string }[];
  /** A "From £…" guide price. Shown only once the studio sets one. */
  fromPrice?: string;
  /** Up to three project slugs for "Related work"; projects tagged with the service otherwise. */
  relatedProjects?: string[];
  /** Heading above the related projects or renders. */
  workHeading: string;
  faqs: { question: string; answer: string }[];
  cta: { heading: string; action: string };
};

/**
 * Trades the studio may add later. They are listed here so the decision is recorded in
 * one place, and appear nowhere on the site.
 * TODO(client): confirm whether new build, commercial construction and building services
 * trades (electrical, plumbing, heating) should be offered; each needs page copy first.
 */
export const plannedServices: { key: string; title: string; group: ServiceGroup; offered: false }[] = [
  { key: "new-build", title: "New Build", group: "build", offered: false },
  { key: "commercial-construction", title: "Commercial Construction", group: "build", offered: false },
  { key: "building-services", title: "Building Services", group: "build", offered: false },
];

/*
 * Service copy is a first draft for the studio to review. FAQ answers avoid
 * prices and timescales on purpose: add real figures only if the studio wants
 * them public.
 * TODO(client): review the copy, especially for FF&E, Residential Build and Commercial
 * Fit-Out, which are new; set `fromPrice` on any service that should show a guide price.
 * TODO(assets): the service pictures stand in for the new renders (bedroom, retail, axo,
 * kitchen) that are not in the repository yet.
 */
export const services: Service[] = [
  {
    key: "interior-design",
    href: "/interior-design",
    numeral: "I",
    group: "design",
    offered: true,
    title: "Interior Design",
    summary: "Homes designed around how you live: layout, light, materials and every detail in between.",
    filterLabel: "Interior",
    seo: {
      title: "Interior Design in London & the South East",
      description:
        "Interior design for homes and period properties in London and the South East: layouts, joinery, lighting and finishes, with photoreal 3D at every stage.",
      serviceType: "Interior design",
    },
    heading: "Rooms designed around how they're *lived* in.",
    lede: "From a single room to a whole-house refurbishment, we plan the layout, light, joinery and finishes, and show you every decision in photoreal 3D before work begins.",
    image: {
      src: residentialRefurbishment,
      alt: "A light bedroom with sage green panelling, an oak herringbone floor, a white bed with a green throw and a tall window.",
      position: "64% 50%",
    },
    audience: [
      {
        title: "Homeowners",
        text: "A whole house, one floor or a single room, planned in detail before the builders arrive.",
      },
      {
        title: "Period properties",
        text: "Original features kept, and made to work with modern kitchens, bathrooms and storage.",
      },
      {
        title: "Developers & landlords",
        text: "Show homes and rentals finished to a clear specification that is simple to build from.",
      },
    ],
    relatedProjects: ["residential-refurbishment", "period-office", "hostel-corridor-bar"],
    included: [
      {
        title: "Space planning",
        text: "Layouts worked out around how you actually use each room, tested on plan before anything is built.",
      },
      {
        title: "Lighting design",
        text: "Layered schemes of ambient, task and accent light, with fittings, circuits and controls drawn up.",
      },
      {
        title: "Joinery & bespoke furniture",
        text: "Wardrobes, kitchens, shelving and built-ins designed to the millimetre for your space.",
      },
      {
        title: "Materials & finishes",
        text: "A sampled palette of flooring, stone, paint, fabric and hardware that works as a whole.",
      },
      {
        title: "Photoreal 3D",
        text: "See every room finished before you commit, updated as the design develops.",
      },
      {
        title: "Drawings & specification",
        text: "Clear drawings and schedules your builder can price from and build to.",
      },
    ],
    workHeading: "Selected projects",
    faqs: [
      {
        question: "Do you take on single rooms, or only whole homes?",
        answer:
          "Both. Many projects start with one room, such as a kitchen or a principal bedroom, and grow from there. We agree the scope at the first consultation so you know exactly what is included.",
      },
      {
        question: "Which areas do you cover?",
        answer:
          "We work in person across London and the South East. For clients further afield we work remotely, using photoreal 3D, video calls and detailed drawings.",
      },
      {
        question: "How are your fees worked out?",
        answer:
          "Fees depend on the size and scope of the project. After a first conversation we send a written proposal that sets out each stage and what it costs, so there are no surprises.",
      },
      {
        question: "Can you work with my builder or architect?",
        answer:
          "Yes. We produce drawings and specifications for your contractor to price and build from, and work alongside architects and other consultants where a project needs them.",
      },
      {
        question: "Will I see the design before it's built?",
        answer:
          "Yes. Photoreal 3D is part of every project, so you can judge layout, light and materials together and make decisions with confidence.",
      },
    ],
    cta: { heading: "Planning a home project?", action: "Book a consultation" },
  },
  {
    key: "retail-commercial",
    href: "/retail-commercial",
    numeral: "II",
    group: "design",
    offered: true,
    title: "Retail & Commercial",
    summary: "Shops, hospitality and workplaces designed to perform as well as they look.",
    filterLabel: "Retail & Commercial",
    seo: {
      title: "Shop Design & Commercial Interiors in London",
      description:
        "Shop design, retail fit-out and commercial interiors in London and the South East: layouts, fixtures, lighting and hospitality and workplace design, visualised in 3D.",
      serviceType: "Retail and commercial interior design",
    },
    heading: "Shops and workplaces that *perform*.",
    lede: "Shop design, hospitality and workplace interiors planned around how customers and teams move, with fixtures, lighting and fit-out drawings ready for your contractor.",
    image: {
      src: boutiqueFitOut,
      alt: "A long boutique interior with walnut wall joinery, slim black display frames, a polished stone floor and rows of ceiling spotlights.",
      position: "50% 50%",
    },
    audience: [
      {
        title: "Independent retailers",
        text: "A first shop or a refit, laid out to sell from the day it opens.",
      },
      {
        title: "Hospitality",
        text: "Cafés, bars and hotel spaces that look good and keep working through a long service.",
      },
      {
        title: "Workplaces",
        text: "Offices and receptions that suit how the team works and say something about the business.",
      },
    ],
    relatedProjects: ["boutique-fit-out", "tech-accessories-store", "period-office"],
    included: [
      {
        title: "Shop design & layout",
        text: "Customer routes, sightlines and merchandising zones planned for footfall, dwell time and sales.",
      },
      {
        title: "Fixtures & displays",
        text: "Counters, shelving and display systems designed for your product and drawn for manufacture.",
      },
      {
        title: "Brand in the space",
        text: "Your identity carried through materials, colour, graphics and signage, not just the logo.",
      },
      {
        title: "Retail & hospitality lighting",
        text: "Lighting that sells the product, sets the mood and stays comfortable through a long day.",
      },
      {
        title: "Fit-out drawings",
        text: "Drawings and schedules ready for your shopfitter or contractor to price and build from.",
      },
      {
        title: "Workplaces & hospitality",
        text: "Offices, cafés, bars and receptions designed to work hard and wear well every day.",
      },
    ],
    workHeading: "Selected projects",
    faqs: [
      {
        question: "Do you design shops for independent retailers as well as brands?",
        answer:
          "Yes. We work with independents opening their first shop as well as established brands rolling out a new concept. The process scales to the project.",
      },
      {
        question: "Can you work to an opening date?",
        answer:
          "Retail and hospitality programmes are usually set by a lease or an opening date. We plan the design stages around it, so drawings are ready in time for contractors to price and build.",
      },
      {
        question: "Do you take landlord and building requirements into account?",
        answer:
          "Yes. We design to the landlord's fit-out guide and work alongside your contractor and other consultants on building regulations, fire safety and accessibility.",
      },
      {
        question: "Can we see the shop before it's built?",
        answer:
          "Yes. Photoreal 3D shows the finished space from the customer's point of view, which also helps with landlord approvals, investors and launch marketing.",
      },
      {
        question: "Do you design offices and hospitality spaces too?",
        answer:
          "We do. Workplaces, cafés, bars and hotel spaces follow the same approach: start with how people use the space, then layout, light and materials.",
      },
    ],
    cta: { heading: "Opening or refitting a space?", action: "Discuss your project" },
  },
  {
    key: "3d-design",
    href: "/3d-design",
    numeral: "III",
    group: "design",
    offered: true,
    title: "3D Design & Visualisation",
    summary: "Renders and models that let you decide with confidence, wherever you are in the world.",
    filterLabel: "3D",
    seo: {
      title: "3D Interior Visualisation & Photoreal Renders",
      description:
        "Photoreal 3D interior renders for homes, shops and hospitality: judge layout, materials and lighting before you build. Based in London, working worldwide.",
      serviceType: "3D interior visualisation",
    },
    heading: "Decide with *confidence*, in photoreal 3D.",
    lede: "Photoreal renders and 3D models of your space, so you can judge layout, light and materials together, and share the design with anyone, wherever they are.",
    image: {
      src: coffeeBarDoorway,
      alt: "A 3D render seen through a white moulded doorway: a coffee bar with a fluted walnut counter, brass stools, shelves of cups and two opal pendant lights.",
      position: "50% 50%",
      render: true,
    },
    audience: [
      {
        title: "Homeowners",
        text: "See a kitchen, an extension or a whole home finished before committing to it.",
      },
      {
        title: "Brands & landlords",
        text: "Pictures for approvals, investors and launch marketing before the doors open.",
      },
      {
        title: "Architects & designers",
        text: "Photoreal renders of your own designs, modelled from your drawings.",
      },
    ],
    relatedProjects: ["hostel-coffee-bar", "hostel-corridor-bar", "tech-accessories-store"],
    included: [
      {
        title: "Photoreal renders",
        text: "Gallery-quality images of the key views, for decisions, approvals and marketing.",
      },
      {
        title: "Material & lighting studies",
        text: "Finishes, colours and day-to-evening lighting compared side by side before you choose.",
      },
      {
        title: "Layout options",
        text: "Alternative arrangements tested quickly in 3D before you commit to one.",
      },
      {
        title: "Models from your drawings",
        text: "We build the model from architects' plans, a measured survey or our own measurements.",
      },
      {
        title: "Visuals for launches",
        text: "Images for brochures, landlords, investors and social media before the doors open.",
      },
      {
        title: "Updates as you go",
        text: "Renders revised as the design develops, so the pictures always match the drawings.",
      },
    ],
    workHeading: "Projects shaped in 3D",
    faqs: [
      {
        question: "Can you render a design by another designer or architect?",
        answer:
          "Yes. Send us plans, elevations and a finishes schedule, or tell us what you have, and we'll confirm what else we need to build the model.",
      },
      {
        question: "What do you need to get started?",
        answer:
          "Dimensioned floor plans, photographs of the space if it exists, and any material or furniture choices already made. If you don't have plans, we can measure the space.",
      },
      {
        question: "How many rounds of changes are included?",
        answer:
          "Each proposal states the number of revision rounds, so you know exactly what's covered before work starts.",
      },
      {
        question: "Can we use the renders for marketing?",
        answer:
          "Yes. Final images are supplied at high resolution for print and web, and the agreed uses are set out in the proposal.",
      },
      {
        question: "Do you work with clients outside London?",
        answer:
          "Yes. 3D work is done remotely, so we work with clients across the UK and abroad, with reviews over video call.",
      },
    ],
    cta: { heading: "Need to see it before you build?", action: "Request a render quote" },
  },
  {
    key: "ffe-specification",
    href: "/ffe-specification",
    numeral: "IV",
    group: "design",
    offered: true,
    title: "FF&E Specification",
    summary: "Furniture, lighting and fittings chosen, specified and scheduled to suit the design and the budget.",
    filterLabel: "FF&E",
    seo: {
      title: "FF&E Specification in London & the South East",
      description:
        "Furniture, fixtures and equipment specified for homes, hospitality and workplaces in London and the South East: selection, schedules and bespoke pieces, seen in 3D first.",
      serviceType: "FF&E specification",
    },
    heading: "Every chair, lamp and *fitting*, specified.",
    lede: "Furniture, fixtures and equipment chosen to suit the design, the way the space is used and the budget, then scheduled so every piece can be ordered as intended.",
    image: {
      src: coffeeBarStair,
      alt: "A 3D render of a coffee bar beside a staircase with lit treads, under three opal pendants, with a water refill station set into walnut panelling.",
      position: "50% 50%",
      render: true,
    },
    audience: [
      {
        title: "Homes",
        text: "The furniture, lighting and soft furnishings that finish a room, chosen together.",
      },
      {
        title: "Hospitality",
        text: "Seating, tables and fittings rated for a busy service and built to last.",
      },
      {
        title: "Workplaces",
        text: "Desks, chairs and meeting rooms furnished around how the team works.",
      },
    ],
    relatedProjects: ["hostel-coffee-bar", "period-office", "boutique-fit-out"],
    included: [
      {
        title: "Furniture selection",
        text: "Loose furniture chosen for comfort, durability and how each room is used.",
      },
      {
        title: "Lighting & fittings",
        text: "Decorative lights, ironmongery and sanitaryware selected to work with the scheme.",
      },
      {
        title: "Fabrics & finishes",
        text: "Upholstery, curtains and rugs sampled together, with commercial-grade options where needed.",
      },
      {
        title: "FF&E schedules",
        text: "Every item listed with its supplier, finish, size and quantity, ready to order from.",
      },
      {
        title: "Bespoke pieces",
        text: "One-off furniture and joinery designed and drawn up for a maker.",
      },
      {
        title: "Seen in 3D first",
        text: "Pieces placed in the 3D model, so scale, colour and finish are judged in the room.",
      },
    ],
    workHeading: "Selected projects",
    faqs: [
      {
        question: "Can you specify furniture for a scheme we already have?",
        answer:
          "Yes. We can work from your existing design, or from drawings by your architect or designer, and specify the pieces that complete it.",
      },
      {
        question: "Do you specify for commercial use?",
        answer:
          "Yes. For hospitality and workplaces we choose pieces and fabrics rated for commercial use and heavy wear, and note fire-safety requirements in the schedule.",
      },
      {
        question: "Will we see the furniture before it's ordered?",
        answer:
          "Yes. Pieces are placed in the 3D model, so you can judge scale, colour and finish in the room before anything is ordered.",
      },
      {
        question: "Can you work to a set budget?",
        answer:
          "Yes. The schedule is built around an agreed budget, with alternatives noted wherever a piece would push it over.",
      },
    ],
    cta: { heading: "Furnishing a home or a venue?", action: "Book a consultation" },
  },
  {
    key: "residential-build",
    href: "/residential-build",
    numeral: "V",
    group: "build",
    offered: true,
    title: "Residential Build",
    summary: "Extensions, loft conversions, kitchens, bathrooms and full refurbishments, designed and built by one team.",
    filterLabel: "Residential Build",
    seo: {
      title: "Extensions, Loft Conversions & Refurbishments in London",
      description:
        "Design and build for homes in London and the South East: extensions, loft conversions, kitchens, bathrooms and full refurbishments, by one accountable team.",
      serviceType: "Residential design and build",
    },
    heading: "Designed and *built* by one team.",
    lede: "Extensions, loft conversions, kitchens, bathrooms and whole-house refurbishments, with the design, the 3D and the build in the hands of one accountable team.",
    image: {
      src: periodOffice,
      alt: "A refurbished period room with grey panelled walls, an original fireplace, a crystal chandelier and a herringbone floor.",
      position: "50% 60%",
    },
    audience: [
      {
        title: "Growing households",
        text: "More room from an extension or a loft conversion, planned around how you live.",
      },
      {
        title: "Kitchens & bathrooms",
        text: "The rooms that work hardest, designed in detail and built to the drawings.",
      },
      {
        title: "Whole-house refurbishments",
        text: "An older home brought up to date, with one team responsible from start to finish.",
      },
    ],
    // TODO(client): confirm which projects the studio built, and add photographs of them.
    relatedProjects: ["residential-refurbishment", "period-office"],
    included: [
      {
        title: "Extensions",
        text: "Rear, side and wraparound extensions that open up the ground floor.",
      },
      {
        title: "Loft conversions",
        text: "Bedrooms, bathrooms and studies made from the space under the roof.",
      },
      {
        title: "Kitchens",
        text: "Layout, joinery and appliances planned together, then built and fitted.",
      },
      {
        title: "Bathrooms",
        text: "Family bathrooms, en suites and wet rooms, tiled and finished in detail.",
      },
      {
        title: "Full refurbishment",
        text: "Whole homes updated: layout, joinery, finishes and the details that tie them together.",
      },
      {
        title: "One point of contact",
        text: "The people who designed it stay with the project on site, so it is built as drawn.",
      },
    ],
    workHeading: "Selected projects",
    faqs: [
      {
        question: "Why use one team for design and build?",
        answer:
          "Decisions made in 3D are built as drawn, questions on site are answered by the people who designed the space, and you have one point of contact from first sketch to handover.",
      },
      {
        question: "Which areas do you build in?",
        answer: "We take on building work across London and the South East.",
      },
      {
        question: "Will I see the finished rooms before building starts?",
        answer:
          "Yes. Photoreal 3D is part of every project, so layout, light and finishes are agreed before work starts on site.",
      },
      {
        question: "How is the cost worked out?",
        answer:
          "Once the design is agreed we send a written quotation that sets out each stage of the work, so you know exactly what is included before anything starts.",
      },
    ],
    cta: { heading: "Planning an extension or a refurbishment?", action: "Book a consultation" },
  },
  {
    key: "commercial-fit-out",
    href: "/commercial-fit-out",
    numeral: "VI",
    group: "build",
    offered: true,
    title: "Commercial Fit-Out",
    summary: "Shopfitting, office and hospitality fit-outs, built from the design drawings through to opening day.",
    filterLabel: "Fit-Out",
    seo: {
      title: "Commercial Fit-Out & Shopfitting in London",
      description:
        "Shopfitting, office and hospitality fit-outs in London and the South East, built from the design drawings, with photoreal 3D of the space before work starts.",
      serviceType: "Commercial fit-out",
    },
    heading: "From drawings to *opening* day.",
    lede: "Shopfitting, office and hospitality fit-outs built from the design drawings, with the design team on hand until the doors open.",
    image: {
      src: techAccessoriesStore,
      alt: "A brightly lit phone accessories shop with dense colourful wall displays, bold graphics and a central customisation counter.",
      position: "50% 50%",
    },
    audience: [
      {
        title: "Retailers",
        text: "Shop floors, counters and displays fitted to the design and ready to trade.",
      },
      {
        title: "Hospitality",
        text: "Cafés, bars and restaurants fitted out around service, seating and atmosphere.",
      },
      {
        title: "Offices",
        text: "Workspaces, meeting rooms and receptions fitted out around how the team works.",
      },
    ],
    relatedProjects: ["boutique-fit-out", "tech-accessories-store", "period-office"],
    included: [
      {
        title: "Shopfitting",
        text: "Counters, wall systems and displays built and installed to the drawings.",
      },
      {
        title: "Office fit-out",
        text: "Partitions, ceilings, flooring and joinery for workspaces and receptions.",
      },
      {
        title: "Hospitality fit-out",
        text: "Bars, banquettes and back-of-house built to take a busy service.",
      },
      {
        title: "Joinery & fixtures",
        text: "Bespoke joinery made and fitted to the design.",
      },
      {
        title: "Programme planning",
        text: "Work sequenced around your lease, your opening date or an office that stays open.",
      },
      {
        title: "Snagging & handover",
        text: "Every detail checked against the design before the space is handed over.",
      },
    ],
    workHeading: "Selected projects",
    faqs: [
      {
        question: "Can you work to an opening date?",
        answer:
          "Yes. The programme is planned back from your opening date or lease terms, so drawings are ready in time for the work to be priced and built.",
      },
      {
        question: "Do you work to landlord fit-out guides?",
        answer:
          "Yes. We design and build to the landlord's requirements and work with building control and other consultants on fire safety and accessibility.",
      },
      {
        question: "Can the work be done while we keep trading?",
        answer:
          "Where it's needed, work can be phased and the noisiest jobs scheduled out of hours, so the business keeps running.",
      },
      {
        question: "Will we see the space before it's built?",
        answer:
          "Yes. Photoreal 3D shows the finished space from the customer's point of view, which also helps with landlord approvals and launch marketing.",
      },
    ],
    cta: { heading: "Fitting out a shop, office or venue?", action: "Book a consultation" },
  },
];

/** The services the studio currently offers, in menu order (I–VI). */
export function offeredServices(): Service[] {
  return services.filter((s) => s.offered);
}

export function getService(key: string): Service | undefined {
  return services.find((s) => s.key === key);
}
