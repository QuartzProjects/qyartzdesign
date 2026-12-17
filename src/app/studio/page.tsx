import Image from "next/image";

import heroImage from "@/assets/hero-bar-dining.jpg";
import { Accreditations } from "@/components/Accreditations";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConsultationBand } from "@/components/ConsultationBand";
import { CreamBand } from "@/components/CreamBand";
import { Founders } from "@/components/Founders";
import { JsonLd } from "@/components/JsonLd";
import { ProcessSteps } from "@/components/ProcessSteps";
import { SectionHead } from "@/components/SectionHead";
import { pageMetadata } from "@/lib/metadata";
import { studioValues } from "@/lib/content";
import { statusLabels } from "@/lib/projects";
import { site, siteUrl } from "@/lib/site";
import { coverSizes } from "@/lib/sizes";

const description = `${site.name} is an interior design and build studio for homes, shops, hospitality and workplaces across ${site.area}, with photoreal 3D at every stage.`;

export const metadata = pageMetadata({
  title: "About the studio",
  description,
  path: "/studio",
});

/** 4:5 on phones, 4:3 on tablets, 1376×600 on the desktop layout. */
const mediaSizes = coverSizes(
  [
    { query: "(min-width: 1440px)", width: 1376, unit: "px", ratio: 1376 / 600 },
    { query: "(min-width: 900px)", width: 92, unit: "vw", ratio: 1376 / 600 },
    { query: "(min-width: 600px)", width: 92, unit: "vw", ratio: 4 / 3 },
    { query: "", width: 90, unit: "vw", ratio: 4 / 5 },
  ],
  heroImage,
);

export default function StudioPage() {
  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": `${base}/studio#page`,
    url: `${base}/studio`,
    name: `About ${site.name}`,
    description,
    about: { "@id": `${base}/#business` },
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <Breadcrumbs trail={[{ name: "Studio", href: "/studio" }]} />

      <header className="page-head wrap">
        <p className="eyebrow">The studio</p>
        <h1 className="page-title">
          Design you can see <em>before</em> it&apos;s built.
        </h1>
        <p className="lede page-head__lede">
          One team designs the space with you, shows it to you in photoreal 3D at every stage, and builds it:
          homes, shops, hospitality and workplaces across {site.area}.
        </p>
      </header>

      <figure className="studio-media wrap-wide">
        <div className="studio-media__frame">
          <Image
            src={heroImage}
            alt="A warmly lit bar and dining room with a curved stone bar, a pale banquette and brass wall lights."
            fill
            preload
            fetchPriority="high"
            placeholder="blur"
            sizes={mediaSizes}
            style={{ objectPosition: "50% 62%" }}
          />
          <span className="tag">{statusLabels.visualisation}</span>
        </div>
      </figure>

      <section className="intro section wrap" aria-labelledby="story-heading">
        <h2 id="story-heading" className="eyebrow intro__eyebrow">
          Our story
        </h2>
        <div className="intro__body">
          {/* TODO(client): replace with the studio's own story, in its own words. */}
          <p className="statement">
            You should see a space before you commit to it, and the team that designs it should be the one that
            answers for how it&apos;s built.
          </p>
          <div className="prose studio-story__prose">
            <p>
              Every project starts with how a space will be used: how you live at home, how customers move through a
              shop, how a team works through the day. Layout comes first, then light, then the materials and details
              that make a room feel considered.
            </p>
            <p>
              Photoreal 3D runs through all of it. You see the design as it will be, at every stage, so you can decide
              with confidence, whether you are across the road or across the country.
            </p>
          </div>
        </div>
      </section>

      <CreamBand labelledBy="values-heading">
        <SectionHead id="values-heading" eyebrow="What we value" heading="Three things we *hold to*." />
        <ProcessSteps tone="paper" items={studioValues} ordered={false} />
      </CreamBand>

      <section id="process" className="section wrap" aria-labelledby="process-heading">
        <SectionHead
          id="process-heading"
          eyebrow="How we work"
          heading="Five stages, one golden *thread*."
          text="From the first conversation to handover, with the design in front of you at every step."
        />
        <ProcessSteps />
      </section>

      <Founders />
      <Accreditations />

      <ConsultationBand />
    </>
  );
}
