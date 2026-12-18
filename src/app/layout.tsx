import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";

import logo from "@/assets/logo-lockup.png";
import menuFeature from "@/assets/work/hostel-coffee-bar-stair.jpg";
import { JsonLd } from "@/components/JsonLd";
import { Lightbox } from "@/components/Lightbox";
import { MobileActionBar } from "@/components/MobileActionBar";
import { PointerEffects } from "@/components/PointerEffects";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { offeredServices, serviceGroups, services } from "@/lib/services";
import { isProductionDeployment, site, siteUrl } from "@/lib/site";

import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${site.name} · Interior design, London & the South East`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  // Each page sets its own canonical; pages without one (404s) get none.
  // Only the live site is indexed: previews and local builds ask search engines to stay away.
  // (Indexing is the default, so production adds no tag and can't contradict a page's own noindex.)
  ...(isProductionDeployment() ? {} : { robots: { index: false, follow: false } }),
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_GB",
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} · ${site.tagline}`,
    description: site.description,
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#1e1912",
  colorScheme: "dark",
};

const base = siteUrl();
const address = Object.fromEntries(Object.entries(site.address).filter(([, value]) => value));

/** Who the site belongs to, for search engines. Details come from src/lib/site.ts. */
const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": `${base}/#business`,
  name: site.name,
  url: `${base}/`,
  logo: { "@type": "ImageObject", url: `${base}${logo.src}`, width: logo.width, height: logo.height },
  image: `${base}/opengraph-image.jpg`,
  description: site.description,
  slogan: site.tagline,
  telephone: site.phone.international,
  email: site.email,
  address: { "@type": "PostalAddress", ...address },
  areaServed: [
    { "@type": "City", name: "London" },
    { "@type": "AdministrativeArea", name: "South East England" },
  ],
  knowsAbout: offeredServices().map((s) => s.seo.serviceType),
  makesOffer: offeredServices().map((s) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", "@id": `${base}${s.href}#service`, name: s.title, url: `${base}${s.href}` },
  })),
  ...(site.sameAs.length > 0 ? { sameAs: site.sameAs } : {}),
};

/** What the header's menus list: plain data, so the services' page copy stays out of the browser bundle. */
const menuServices = offeredServices().map(({ key, href, numeral, title, summary, group }) => ({
  key,
  href,
  numeral,
  title,
  summary,
  group,
}));
const menuGroups = serviceGroups.map(({ key, label }) => ({ key, label }));
// TODO(assets): swap for a picture chosen for the menu once the new renders arrive.
// The picture is decoration beside the link's own words, so it has no alt text.
const menuFeatureImage = { src: menuFeature, alt: "" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks the page as scripted before first paint, so controls that need
            JavaScript can be hidden from visitors who don't have it. */}
        <script
          dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }}
        />
        <JsonLd data={businessJsonLd} />
      </head>
      <body id="top">
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <SiteHeader services={menuServices} groups={menuGroups} feature={menuFeatureImage} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
        <MobileActionBar />
        <Lightbox services={services.map(({ key, href, title }) => ({ key, href, title }))} />
        <PointerEffects />
      </body>
    </html>
  );
}
