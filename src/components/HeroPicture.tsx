import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import Image, { type StaticImageData } from "next/image";
import { preload } from "react-dom";

type Manifest = { width: number; height: number; files: { width: number; avif: string; webp: string }[] };

function builtHero(): Manifest | null {
  const file = path.join(process.cwd(), "public", "media", "hero", "manifest.json");
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as Manifest) : null;
}

/**
 * The home page hero: the page's largest element and so its LCP. It is preloaded at high
 * priority, painted as soon as it arrives (no placeholder, no fade), and served from the
 * static AVIF/WebP files scripts/hero-images.mjs builds, so it never waits on on-demand
 * image optimisation. Without those files it falls back to next/image.
 */
export function HeroPicture({ fallback, alt, sizes }: { fallback: StaticImageData; alt: string; sizes: string }) {
  const built = builtHero();
  if (!built) {
    return <Image src={fallback} alt={alt} fill preload fetchPriority="high" quality={85} sizes={sizes} />;
  }

  const srcSet = (format: "avif" | "webp") => built.files.map((f) => `${f[format]} ${f.width}w`).join(", ");
  const largest = built.files.at(-1)!;
  // React doesn't preload pictures by itself, since the browser picks the source. Browsers
  // that can't show AVIF skip this hint and fetch the WebP from <source> as usual.
  preload(largest.avif, { as: "image", type: "image/avif", imageSrcSet: srcSet("avif"), imageSizes: sizes, fetchPriority: "high" });

  return (
    <picture>
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      {/* oxlint-disable-next-line nextjs/no-img-element -- prebuilt files; next/image would re-optimise them on demand */}
      <img
        className="hero__img"
        src={largest.webp}
        alt={alt}
        width={built.width}
        height={built.height}
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />
    </picture>
  );
}
