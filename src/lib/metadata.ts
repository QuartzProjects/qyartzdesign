import type { Metadata } from "next";

import { site } from "./site";

type OgImage = { url: string; width: number; height: number; alt: string };

/** The site-wide social card in src/app (opengraph-image.jpg and twitter-image.jpg). */
const defaultImages: OgImage[] = [
  {
    url: "/opengraph-image.jpg",
    width: 1200,
    height: 630,
    alt: "Quartz Projects — interior design, retail & commercial fit-out and photoreal 3D",
  },
];

/**
 * Page metadata with matching Open Graph and Twitter tags. Next.js replaces a
 * parent's `openGraph` object rather than merging it, so every page that sets
 * one goes through here to keep the site name, locale, card type and image.
 */
export function pageMetadata({
  title,
  absoluteTitle = false,
  description,
  path,
  images = defaultImages,
  type = "website",
  publishedTime,
  modifiedTime,
  noIndex = false,
}: {
  title: string;
  /** Use the title as written, without " · Quartz Projects" after it (the home page). */
  absoluteTitle?: boolean;
  description: string;
  path: string;
  images?: OgImage[];
  type?: "website" | "article";
  /** Articles only: ISO dates for article:published_time and article:modified_time. */
  publishedTime?: string;
  modifiedTime?: string;
  noIndex?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${site.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      ...(type === "article" ? { type, publishedTime, modifiedTime } : { type }),
      siteName: site.name,
      locale: "en_GB",
      url: path,
      title: fullTitle,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: images.map((i) => i.url),
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
