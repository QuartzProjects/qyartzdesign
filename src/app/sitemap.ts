import type { MetadataRoute } from "next";

import { projects } from "@/lib/projects";
import { services } from "@/lib/services";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["", ...services.map((s) => s.href), "/work", "/studio", "/journal", "/enquire"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
  const work = projects.map((p) => ({
    url: `${base}/work/${p.slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...pages, ...work];
}
