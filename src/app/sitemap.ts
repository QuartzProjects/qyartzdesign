import type { MetadataRoute } from "next";

import { getPublishedPosts } from "@/lib/journal";
import { projects } from "@/lib/projects";
import { offeredServices } from "@/lib/services";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const posts = await getPublishedPosts();
  // The Journal is listed only once a post has been published.
  const journalIndex = posts.length > 0 ? ["/journal"] : [];
  const pages = ["", "/services", ...offeredServices().map((s) => s.href), "/work", "/studio", ...journalIndex, "/enquire"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "monthly" as const,
    priority: path === "" ? 1 : 0.7,
  }));
  const work = projects.map((p) => ({
    url: `${base}/work/${p.slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  const legal = ["/privacy", "/accessibility"].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));
  // Drafts are noindex, so they stay out of the sitemap even where they are shown.
  const journal = posts.map((post) => ({
      url: `${base}/journal/${post.slug}`,
      lastModified: post.updated ?? post.date,
      changeFrequency: "yearly" as const,
      priority: 0.5,
    }));
  return [...pages, ...work, ...legal, ...journal];
}
