/**
 * Site-wide content and contact details. Everything a non-developer is likely to
 * want to change lives in this one file.
 *
 * Contact details are written here and nowhere else: the header, the menus, the footer,
 * the consultation band, the phone action bar, the enquiry page and form, the service
 * pages and the details given to search engines (layout.tsx) all read them from `site`.
 */

/** The studio's number in international format; the link and search engines use this. */
const phone = "+44 20 8036 1217";

/**
 * The studio's public profiles, in the order the footer lists them.
 * TODO(client): add the profiles (Instagram, LinkedIn, Houzz, Google Business Profile…) as
 * full URLs. The footer lists them and search engines use them to connect the profiles to
 * this website (`sameAs`).
 */
const socials: { label: string; href: string }[] = [];

export const site = {
  name: "Quartz Projects",
  domain: "designbyquartz.com",
  tagline: "Interiors with a golden thread.",
  description:
    "Residential, retail and commercial interior design, with photoreal 3D at every stage. London & the South East.",
  // `display` is how the number is printed on the site (grouped as in the design).
  phone: { display: "0208 036 1217", international: phone, href: `tel:${phone.replace(/[^+\d]/g, "")}` },
  // The design shows "[NEW EMAIL]@designbyquartz.com": the address was still to be
  // chosen. Change it here and it updates everywhere, including the enquiry form.
  email: "hello@designbyquartz.com",
  area: "London & the South East",
  /** Where the studio works, on one line (the hero caption and the footer). */
  reach: "London · The South East · Across the UK",
  /** How soon the studio replies to an enquiry. TODO(client): confirm. */
  replyPromise: "within one working day",
  /** The line in the footer. TODO(client): confirm the wording of the Quartz London relationship. */
  relationship: "A Quartz London company",
  /** The studio's address, as search engines show it. Empty fields are left out. */
  address: {
    // TODO(client): add the street address and postcode (the registered address on quartzlondon.com).
    streetAddress: "",
    postalCode: "",
    addressLocality: "London",
    addressCountry: "GB",
  },
  socials,
  sameAs: socials.map((s) => s.href),
} as const;

/** The studio's postal address on one line, or null until the street address is filled in. */
export function postalAddress(): string | null {
  const { streetAddress, addressLocality, postalCode } = site.address;
  if (!streetAddress) return null;
  return [streetAddress, [addressLocality, postalCode].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}

/** The live site's address, used for canonical links, the sitemap, robots.txt and social cards. */
export const DEFAULT_SITE_URL = "https://designbyquartz.com";

/**
 * NEXT_PUBLIC_SITE_URL if set (for a staging domain, say), otherwise the live domain.
 * Deliberately never the deployment's own *.vercel.app address: previews point search
 * engines and share cards at the real site.
 */
export function siteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!configured) return DEFAULT_SITE_URL;
  let url: URL;
  try {
    url = new URL(configured);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL must be a full address such as ${DEFAULT_SITE_URL}, not "${configured}"`);
  }
  return `${url.origin}${url.pathname.replace(/\/$/, "")}`;
}

/**
 * True only on the live site: Vercel's production deployment, or a host that sets
 * DEPLOY_ENV=production. Previews and local builds are not production.
 */
export function isProductionDeployment(): boolean {
  return (process.env.VERCEL_ENV ?? process.env.DEPLOY_ENV) === "production";
}

export type NavItem = { label: string; href: string };

/**
 * The header: "Services" (a menu of every offered service), then these links; the phone
 * number and the consultation button sit on the right. The phone menu uses the same list.
 */
export const navLinks: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "Studio", href: "/studio" },
];

/** The site's main call to action, wherever it appears. */
export const consultation: NavItem = { label: "Book a consultation", href: "/enquire" };
