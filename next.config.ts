import createMDX from "@next/mdx";
import type { NextConfig } from "next";

import { legacyFilters, workFilterKeys } from "./src/lib/work-filters";

const isPreview = process.env.VERCEL_ENV === "preview";

// Matches isProductionDeployment() in src/lib/site.ts: only the live site may be indexed.
const isProduction = (process.env.VERCEL_ENV ?? process.env.DEPLOY_ENV) === "production";

// Vercel's preview toolbar (comments, share) loads from vercel.live on preview
// deployments only, so it is allowed there and nowhere else.
const toolbar = isPreview ? " https://vercel.live" : "";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${toolbar}`,
  `style-src 'self' 'unsafe-inline'${toolbar}`,
  `img-src 'self' data: blob:${isPreview ? " https://vercel.live https://vercel.com" : ""}`,
  `font-src 'self'${isPreview ? " https://vercel.live https://assets.vercel.com" : ""}`,
  `connect-src 'self'${isPreview ? " https://vercel.live wss://ws-us3.pusher.com" : ""}`,
  `frame-src ${isPreview ? "https://vercel.live" : "'none'"}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' mailto:",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 85],
  },
  /*
   * The portfolio filter without JavaScript: /work?filter=retail is served the prerendered
   * page for that filter (src/app/work/filtered/[filter]), so every view stays static. Old
   * service-key filters (?filter=3d-design) are served the nearest view. Visiting the
   * internal address directly lands back on /work?filter=….
   *
   * Only page loads are rewritten. The client router's own requests (marked by the `rsc`
   * header) ask for the segments of /work, which the filtered page doesn't have: rewritten,
   * they 404 and a link to a filtered view clicked before /work was prefetched shows an
   * empty page. They go to /work itself, which reads the filter from the address.
   */
  async rewrites() {
    const pageLoadsOnly = [{ type: "header" as const, key: "rsc" }];
    return {
      beforeFiles: [
        {
          source: "/work",
          has: [{ type: "query", key: "filter", value: `(?<filter>${workFilterKeys.join("|")})` }],
          missing: pageLoadsOnly,
          destination: "/work/filtered/:filter",
        },
        ...Object.entries(legacyFilters).flatMap(([legacy, key]) =>
          key
            ? [
                {
                  source: "/work",
                  has: [{ type: "query" as const, key: "filter", value: legacy }],
                  missing: pageLoadsOnly,
                  destination: `/work/filtered/${key}`,
                },
              ]
            : [],
        ),
      ],
    };
  },
  async redirects() {
    return [{ source: "/work/filtered/:filter", destination: "/work?filter=:filter", permanent: true }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          // Covers images and files too, which can't carry a robots meta tag.
          ...(isProduction ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
        ],
      },
      {
        // The prebuilt hero files (scripts/hero-images.mjs) are named by a hash of their
        // contents, so a changed picture gets a new name and browsers can keep these for good.
        source: "/media/hero/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

// Journal posts (content/journal/*.mdx) compile to server components at build time:
// no MDX runtime reaches the browser. remark-frontmatter keeps the --- block out of
// the rendered post; src/lib/journal.ts reads it. Plugins are named by string so
// Turbopack can load them.
const withMDX = createMDX({
  options: { remarkPlugins: ["remark-frontmatter"] },
});

export default withMDX(nextConfig);
