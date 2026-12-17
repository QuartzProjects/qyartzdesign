import Link from "next/link";

import { JsonLd } from "@/components/JsonLd";
import { siteUrl } from "@/lib/site";

export type Crumb = { name: string; href: string };

/**
 * Where this page sits: Home › … › this page, for people (a small trail above the page
 * heading) and for search engines (BreadcrumbList). Pass the trail after Home, ending
 * with the current page.
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const items: Crumb[] = [{ name: "Home", href: "/" }, ...trail];
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      item: crumb.href === "/" ? `${base}/` : `${base}${crumb.href}`,
    })),
  };

  return (
    <nav className="breadcrumbs wrap" aria-label="Breadcrumb">
      <JsonLd data={jsonLd} />
      <ol>
        {items.map((crumb, i) =>
          i < items.length - 1 ? (
            <li key={crumb.href}>
              <Link href={crumb.href}>{crumb.name}</Link>
            </li>
          ) : (
            <li key={crumb.href}>
              <span aria-current="page">{crumb.name}</span>
            </li>
          ),
        )}
      </ol>
    </nav>
  );
}
