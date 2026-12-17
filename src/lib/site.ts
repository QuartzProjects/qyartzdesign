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

/**
 * True only on the live site: Vercel's production deployment, or a host that sets
 * DEPLOY_ENV=production. Previews and local builds are not production.
 */
export function isProductionDeployment(): boolean {
  return (process.env.VERCEL_ENV ?? process.env.DEPLOY_ENV) === "production";
}

export type NavItem = { label: string; href: string };

/** "Services" opens a menu of the service pages (see SiteHeader). */
export const SERVICES_MENU = "services";

export const navLeft: (NavItem | typeof SERVICES_MENU)[] = [
  SERVICES_MENU,
  { label: "Work", href: "/work" },
  { label: "Studio", href: "/studio" },
];

export const navRight: NavItem[] = [
  { label: "Journal", href: "/journal" },
  { label: "Enquire", href: "/enquire" },
];
