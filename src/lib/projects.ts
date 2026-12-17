import type { StaticImageData } from "next/image";

import apartmentDining from "@/assets/work/apartment-dining.jpg";
import apartmentMainBedroomDetail from "@/assets/work/apartment-main-bedroom-detail.jpg";
import apartmentMainBedroom from "@/assets/work/apartment-main-bedroom.jpg";
import apartmentTwinBedroomDressing from "@/assets/work/apartment-twin-bedroom-dressing.jpg";
import apartmentTwinBedroom from "@/assets/work/apartment-twin-bedroom.jpg";
import apartment from "@/assets/work/apartment.jpg";
import bathroomsDoubleVanity from "@/assets/work/bathrooms-double-vanity.jpg";
import bathroomsShower from "@/assets/work/bathrooms-shower.jpg";
import bathroomsWalkInShowerSide from "@/assets/work/bathrooms-walk-in-shower-side.jpg";
import bathroomsWalkInShower from "@/assets/work/bathrooms-walk-in-shower.jpg";
import bathrooms from "@/assets/work/bathrooms.jpg";
import boutiqueFitOut from "@/assets/work/boutique-fit-out.jpg";
import courtyardGardenAbove from "@/assets/work/courtyard-garden-above.jpg";
import courtyardGardenBar from "@/assets/work/courtyard-garden-bar.jpg";
import courtyardGardenChess from "@/assets/work/courtyard-garden-chess.jpg";
import courtyardGardenEvening from "@/assets/work/courtyard-garden-evening.jpg";
import courtyardGardenPaths from "@/assets/work/courtyard-garden-paths.jpg";
import courtyardGardenPergolas from "@/assets/work/courtyard-garden-pergolas.jpg";
import courtyardGardenTree from "@/assets/work/courtyard-garden-tree.jpg";
import courtyardGarden from "@/assets/work/courtyard-garden.jpg";
import coffeeBarDoorway from "@/assets/work/hostel-coffee-bar-doorway.jpg";
import coffeeBarHallway from "@/assets/work/hostel-coffee-bar-hallway.jpg";
import coffeeBarStair from "@/assets/work/hostel-coffee-bar-stair.jpg";
import corridorBarReverse from "@/assets/work/hostel-corridor-bar-reverse.jpg";
import corridorBar from "@/assets/work/hostel-corridor-bar.jpg";
import mainSuiteDressing from "@/assets/work/main-suite-dressing.jpg";
import mainSuiteWardrobe from "@/assets/work/main-suite-wardrobe.jpg";
import mainSuite from "@/assets/work/main-suite.jpg";
import majlisAbove from "@/assets/work/majlis-above.jpg";
import majlisFormalLounge from "@/assets/work/majlis-formal-lounge.jpg";
import majlis from "@/assets/work/majlis.jpg";
import openPlanLivingDining from "@/assets/work/open-plan-living-dining.jpg";
import openPlanLivingKitchenUnits from "@/assets/work/open-plan-living-kitchen-units.jpg";
import openPlanLivingKitchen from "@/assets/work/open-plan-living-kitchen.jpg";
import openPlanLivingLounge from "@/assets/work/open-plan-living-lounge.jpg";
import openPlanLiving from "@/assets/work/open-plan-living.jpg";
import periodOffice from "@/assets/work/period-office.jpg";
import residentialRefurbishment from "@/assets/work/residential-refurbishment.jpg";
import techAccessoriesStore from "@/assets/work/tech-accessories-store.jpg";
import terraceGardenDining from "@/assets/work/terrace-garden-dining.jpg";
import terraceGardenFountain from "@/assets/work/terrace-garden-fountain.jpg";
import terraceGardenKitchen from "@/assets/work/terrace-garden-kitchen.jpg";
import terraceGardenLounge from "@/assets/work/terrace-garden-lounge.jpg";
import terraceGardenPlanting from "@/assets/work/terrace-garden-planting.jpg";
import terraceGardenSteps from "@/assets/work/terrace-garden-steps.jpg";
import terraceGardenWaterWall from "@/assets/work/terrace-garden-water-wall.jpg";
import terraceGarden from "@/assets/work/terrace-garden.jpg";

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
 * TODO(client): the two gardens come from the "Landscape Design" portfolio and the five
 * interiors from "Selected Interiors". Confirm they may be shown, and add a location and
 * year where they can be published.
 * TODO(assets): the majlis's formal lounge is only 680px wide; a larger export would let it
 * be shown bigger.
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
  {
    slug: "courtyard-garden",
    title: "Courtyard Garden",
    status: "visualisation",
    sector: "Residential",
    wide: true,
    services: ["3d-design"],
    gallery: [
      {
        src: courtyardGardenPergolas,
        alt: "A courtyard lawn crossed by stepping stones, with a young tree, the glass garden room, black steel pergolas with folded shades, giant chess pieces and a water wall against the hedge.",
      },
      {
        src: courtyardGarden,
        alt: "A glass garden room at dusk, framed in dark steel under a louvred roof, with cream sofas and a low ottoman inside and a palm and lit trees behind.",
      },
      {
        src: courtyardGardenPaths,
        alt: "Stepping stones through the lawn below the house, with wildflowers, a tree in a round planter and a stair with steel rails.",
      },
      {
        src: courtyardGardenAbove,
        alt: "Looking down over the pergola's louvres to the lawn, a tree in a round bed and the house wall with its steel railings and a timber door.",
      },
      {
        src: courtyardGardenChess,
        alt: "Giant chess pieces in white and dark red on a board of stone squares set into the lawn, among flowering shrubs and a potted tree.",
      },
      {
        src: courtyardGardenEvening,
        alt: "The courtyard at nightfall: uplit trees, the glowing garden room under a black steel pergola, and a lit water wall in a timber frame behind a twisting tree in a stone bowl.",
      },
      {
        src: courtyardGardenBar,
        alt: "A curved white outdoor bar with a dark counter, a barbecue and three rattan stools, against a wall of climbing plants, with stepping stones and a chess knight on the lawn.",
      },
      {
        src: courtyardGardenTree,
        alt: "A twisting tree in a stone bowl in front of a water wall, under the dark beams of a pergola, with agaves and ferns around it.",
      },
    ],
    summary:
      "A courtyard garden, visualised in photoreal 3D. Black steel pergolas and a glass garden room frame a lawn crossed by stepping stones, with a giant chess board, a curved outdoor bar and a water wall lit for the evening.",
    scope: ["Landscape design", "Photoreal 3D visualisation", "Pergolas & garden room", "Paths & planting", "Evening lighting"],
  },
  {
    slug: "open-plan-living",
    title: "Open-Plan Living",
    status: "visualisation",
    sector: "Residential",
    services: ["interior-design", "3d-design"],
    gallery: [
      {
        src: openPlanLiving,
        alt: "An open-plan living room: a pale modular sofa, a leather lounge chair and a slatted timber screen, with walnut shelving, white dome pendants and a wall of glazing onto trees.",
      },
      {
        src: openPlanLivingLounge,
        alt: "The sitting area: a white sofa with green and grey cushions, a green velvet armchair and a low walnut coffee table, in front of a timber-panelled media wall and a glass-fronted cabinet.",
      },
      {
        src: openPlanLivingDining,
        alt: "Brown leather dining chairs with woven backs round a table laid with glasses and flowers, on a pale rug, with a framed print of a Gothic church front beyond.",
      },
      {
        src: openPlanLivingKitchen,
        alt: "A taupe kitchen with fluted wall units, a marble-topped island with a waterfall end and two green upholstered bar stools, under white dome pendants and a lit ceiling coffer.",
      },
      {
        src: openPlanLivingKitchenUnits,
        alt: "The kitchen’s tall units: two black built-in ovens and a black fridge-freezer beside taupe cabinets, a marble splashback and a glass-fronted plate rack.",
      },
    ],
    summary:
      "An open-plan home, visualised in photoreal 3D. A slatted timber screen divides living from dining without closing either off, and a taupe kitchen with fluted units and a marble island carries the same calm palette.",
    scope: ["Interior design", "Photoreal 3D visualisation", "Living & dining", "Kitchen design"],
  },
  {
    slug: "the-apartment",
    title: "The Apartment",
    status: "visualisation",
    sector: "Residential",
    services: ["interior-design", "3d-design"],
    gallery: [
      {
        src: apartment,
        alt: "A living room with curved bouclé sofas, a round caramel armchair and stone coffee tables, under gold ring pendants, with timber wall panelling and a potted tree.",
      },
      {
        src: apartmentMainBedroom,
        alt: "The main bedroom: an upholstered bed with two velvet ottomans at its foot, a large patterned artwork above the headboard, fluted wall panels and mushroom table lamps.",
      },
      {
        src: apartmentMainBedroomDetail,
        alt: "Close to the bed: white bedding and a quilted throw, a mushroom lamp on a round side table and the patterned artwork above.",
      },
      {
        src: apartmentTwinBedroom,
        alt: "A twin bedroom: two upholstered beds with checked throws under a globe chandelier, fluted panels and a sage green wall, with toys on the rug.",
      },
      {
        src: apartmentTwinBedroomDressing,
        alt: "The twin bedroom’s other side: a rounded mirror over a floating dressing shelf on the sage green wall, the globe chandelier and a bed with a checked throw.",
      },
      {
        src: apartmentDining,
        alt: "A dining room with an oval table and bouclé chairs on a soft rug, under gold ring pendants, with timber wall panelling, a low sideboard and round mirrors.",
      },
    ],
    summary:
      "An apartment in warm neutrals, visualised in photoreal 3D. Gold ring pendants hang over curved bouclé seating and the dining table; the bedrooms add soft upholstered beds, fluted panels and, in the twin room, sage green.",
    scope: ["Interior design", "Photoreal 3D visualisation", "Living & dining", "Main bedroom", "Twin bedroom"],
  },
  {
    slug: "terrace-garden",
    title: "Terrace Garden",
    status: "visualisation",
    sector: "Residential",
    wide: true,
    services: ["3d-design"],
    gallery: [
      {
        src: terraceGarden,
        alt: "A covered garden terrace at dusk: sofas, potted olive trees and a crystal chandelier under a timber-lined canopy on white columns, with a lit edge along the lawn and an outdoor lounge beyond.",
      },
      {
        src: terraceGardenLounge,
        alt: "A sunken lounge with grey cushioned seating round a fire pit, its steps lit from beneath, under a white louvred pergola, looking across the lawn to the house.",
      },
      {
        src: terraceGardenKitchen,
        alt: "An outdoor kitchen with a steel barbecue on a stone counter lit from below, and a timber dining table with grey upholstered chairs in front of it.",
      },
      {
        src: terraceGardenPlanting,
        alt: "A paved path between raised stone planters, with a cascade falling into a pool in front, tall columnar hedges and dark slatted timber screens with wall lights.",
      },
      {
        src: terraceGardenWaterWall,
        alt: "A water wall: a sheet of water falling inside a pale stone frame into a narrow pool, on large grey paving slabs beside a hedge.",
      },
      {
        src: terraceGardenDining,
        alt: "A round marble table with white curved chairs beside a cushioned bench, in front of lush planting, a slatted timber wall and a low water feature.",
      },
      {
        src: terraceGardenSteps,
        alt: "Lit marble steps with a glass balustrade rising beside a whitewashed brick wall topped with trailing plants, with potted palms, wall lights and a curved lounge chair below.",
      },
      {
        src: terraceGardenFountain,
        alt: "Water falling from a row of spouts into a dark pool beside a raised planter and lit steps, in front of a slatted timber gate and a tall clipped hedge.",
      },
    ],
    summary:
      "A garden made for living outdoors, visualised in photoreal 3D. A covered terrace opens onto the lawn, a sunken lounge circles a fire pit, and water runs through it all: spouts, a cascade and a water wall between tall hedges and timber screens.",
    scope: ["Landscape design", "Photoreal 3D visualisation", "Outdoor living & dining", "Planting & paving", "Water features"],
  },
  {
    slug: "the-majlis",
    title: "The Majlis",
    status: "visualisation",
    sector: "Residential",
    services: ["interior-design", "3d-design"],
    gallery: [
      {
        src: majlis,
        alt: "A majlis with rows of cream armchairs with blue backs, low brass-edged tables, a tiered glass chandelier and abstract paintings between full-height curtains.",
      },
      {
        src: majlisAbove,
        alt: "Looking down on the majlis: long cream sofas with blue cushions round a pale rug, with planters along the windows.",
      },
      {
        src: majlisFormalLounge,
        alt: "The formal lounge: a long cream sofa with round cushions beneath a tiered glass chandelier, against fluted panels between timber walls.",
      },
    ],
    summary:
      "A majlis for receiving guests, visualised in photoreal 3D. Long cream sofas and blue-backed armchairs sit under tiered glass chandeliers, against fluted panels, timber walls and planting along the windows.",
    scope: ["Interior design", "Photoreal 3D visualisation", "Formal lounge", "Seating layout"],
  },
  {
    slug: "the-main-suite",
    title: "The Main Suite",
    status: "visualisation",
    sector: "Residential",
    services: ["interior-design", "3d-design"],
    gallery: [
      {
        src: mainSuite,
        alt: "A main suite bedroom: a grey upholstered bed beneath a tall sculpted plaster panel, slender pendant lights either side, fluted timber walls and floor-length curtains.",
      },
      {
        src: mainSuiteDressing,
        alt: "The dressing area: a wall-mounted TV over a floating unit, a round black-framed mirror, a pouffe and a tall plant beside a door and fluted panels.",
      },
      {
        src: mainSuiteWardrobe,
        alt: "A walk-in wardrobe framed in black glass, with lit shelves and hanging clothes, under a ceiling outlined in lines of light.",
      },
    ],
    summary:
      "A main suite in stone, timber and low light, visualised in photoreal 3D. A sculpted plaster panel rises behind the bed, and the dressing area leads to a walk-in wardrobe framed in black glass.",
    scope: ["Interior design", "Photoreal 3D visualisation", "Bedroom", "Dressing area & wardrobe"],
  },
  {
    slug: "bathrooms",
    title: "Bathrooms",
    status: "visualisation",
    sector: "Residential",
    services: ["interior-design", "3d-design"],
    gallery: [
      {
        src: bathrooms,
        alt: "A guest bathroom in white marble: a bold black-veined feature wall behind fluted glass, an arched lit mirror, a floating marble vanity with rolled towels and a pendant light.",
      },
      {
        src: bathroomsDoubleVanity,
        alt: "A grey marble bathroom with a double vanity and black taps under a lit mirror, rolled towels on the shelf below and a wall-hung WC.",
      },
      {
        src: bathroomsShower,
        alt: "The same bathroom’s corner shower in black-framed glass with a rainfall head, beside a timber door, a window with blinds and the WC.",
      },
      {
        src: bathroomsWalkInShower,
        alt: "A pale onyx-effect bathroom: a floating basin over stacked towels, a backlit mirror, lit niches and a walk-in shower behind a black-framed glass screen.",
      },
      {
        src: bathroomsWalkInShowerSide,
        alt: "The walk-in shower from the side: the glass screen, a rainfall head and a towel rail, beside the floating basin and a lit niche.",
      },
    ],
    summary:
      "Three bathrooms, visualised in photoreal 3D: a guest bathroom with a bold veined feature wall and an arched mirror, a grey marble room with a double vanity, and a pale onyx-effect room with a walk-in shower.",
    scope: ["Bathroom design", "Photoreal 3D visualisation", "Guest bathroom", "Double vanity & shower", "Walk-in shower"],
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
