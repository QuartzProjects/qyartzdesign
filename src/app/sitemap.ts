import type { MetadataRoute } from "next";

import { getPosts } from "@/lib/journal";
import { projects } from "@/lib/projects";
import { services } from "@/lib/services";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
  // Drafts are noindex, so they stay out of the sitemap even where they are shown.
  const journal = (await getPosts())
    .filter((post) => !post.draft)
    .map((post) => ({
      url: `${base}/journal/${post.slug}`,
      lastModified: post.updated ?? post.date,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    }));
  return [...pages, ...work, ...journal];
}
