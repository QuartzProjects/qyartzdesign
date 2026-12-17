/**
 * Builds the home page hero picture as static AVIF and WebP files before each build
 * (npm runs it as `prebuild` and `predev`).
 *
 * The hero is the home page's largest element, so its loading time is the page's LCP.
 * Served through next/image, the first visitor after a deploy waits while each size is
 * encoded on demand. Built here, it is a plain file the CDN serves straight away.
 * Settings match next/image at quality 85, so the picture looks the same.
 *
 * Writes public/media/hero/ (git-ignored). If sharp is unavailable the files are skipped
 * and the page falls back to next/image (see src/components/HeroPicture.tsx).
 */
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const SOURCE = "src/assets/hero-bar-dining.jpg";
const OUT_DIR = "public/media/hero";
const CANDIDATE_WIDTHS = [480, 640, 750, 828, 1080, 1296, 1600, 1920, 2592];
const MAX_WIDTH = 2592;
const AVIF = { quality: Math.round(85 * (50 / 80)), effort: 4 };
const WEBP = { quality: 85 };

let sharp;
try {
  sharp = (await import("sharp")).default;
} catch {
  console.warn("hero-images: sharp is not installed, so the hero will be served through next/image.");
  rmSync(OUT_DIR, { recursive: true, force: true });
  process.exit(0);
}

const input = readFileSync(SOURCE);
const { width, height } = await sharp(input).metadata();
const top = Math.min(width, MAX_WIDTH);
const widths = [...new Set([...CANDIDATE_WIDTHS.filter((w) => w < top), top])];
const version = createHash("sha256")
  .update(input)
  .update(JSON.stringify({ widths, AVIF, WEBP, sharp: sharp.versions }))
  .digest("hex")
  .slice(0, 10);

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });

const files = await Promise.all(
  widths.map(async (w) => {
    const resized = sharp(input).resize({ width: w, withoutEnlargement: true });
    const avif = `hero-${version}-${w}.avif`;
    const webp = `hero-${version}-${w}.webp`;
    await Promise.all([
      resized.clone().avif(AVIF).toFile(path.join(OUT_DIR, avif)),
      resized.clone().webp(WEBP).toFile(path.join(OUT_DIR, webp)),
    ]);
    return { width: w, avif: `/media/hero/${avif}`, webp: `/media/hero/${webp}` };
  }),
);

writeFileSync(path.join(OUT_DIR, "manifest.json"), `${JSON.stringify({ source: SOURCE, width, height, files }, null, 2)}\n`);
console.log(`hero-images: ${files.length} sizes (${widths.join(", ")}px) in ${OUT_DIR}`);
