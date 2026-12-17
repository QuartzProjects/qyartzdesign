import type { MetadataRoute } from "next";

import { isProductionDeployment, siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Only the live site is indexed. Previews and local builds turn every crawler away
  // (the pages also carry a noindex tag and header; see layout.tsx and next.config.ts).
  if (!isProductionDeployment()) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/enquire/thank-you"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
