export type ServiceKey = "interior-design" | "retail-commercial" | "3d-design";

export type Service = {
  key: ServiceKey;
  /** The page lives at `/${key}`. */
  href: `/${ServiceKey}`;
  numeral: string;
  title: string;
  /** Short line used on the home page and in the navigation. */
  summary: string;
  /** Label for the portfolio filter. */
  filterLabel: string;
  seo: { title: string; description: string; serviceType: string };
  /** The heading's emphasised word is wrapped in *asterisks*. */
  heading: string;
  lede: string;
  included: { title: string; text: string }[];
  /** Heading above the related projects or renders. */
  workHeading: string;
  faqs: { question: string; answer: string }[];
  cta: { heading: string; action: string };
};

/*
 * Service copy is a first draft for the studio to review. FAQ answers avoid
 * prices and timescales on purpose: add real figures only if the studio wants
 * them public.
 */
export const services: Service[] = [
  {
    key: "interior-design",
    href: "/interior-design",
    numeral: "I",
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
    title: "3D Design",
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
];

export function getService(key: string): Service | undefined {
  return services.find((s) => s.key === key);
}
