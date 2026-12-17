import Image from "next/image";

import heroImage from "@/assets/hero-bar-dining.jpg";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConsultationBand } from "@/components/ConsultationBand";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Studio",
  description: `${site.name} is an interior design studio for homes, shops, hospitality and workplaces across ${site.area}, with photoreal 3D at every stage.`,
  path: "/studio",
});

const steps = [
  {
    numeral: "I",
    title: "Listen",
    text: "A first conversation and a visit to the space: how you use it, what it needs to do, and the budget and timings to work within.",
  },
  {
    numeral: "II",
    title: "Design",
    text: "Layout, light and materials worked out together, from the first plan to the smallest finish.",
  },
  {
    numeral: "III",
    title: "Visualise",
    text: "Photoreal 3D of the design at every stage, so every decision is made seeing the finished room, not imagining it.",
  },
  {
    numeral: "IV",
    title: "Deliver",
    text: "Drawings and specifications ready to price and build from, with the details kept true all the way to completion.",
  },
];

export default function StudioPage() {
  return (
    <>
      <Breadcrumbs trail={[{ name: "Studio", href: "/studio" }]} />
      <section className="page-intro wrap" aria-labelledby="studio-heading">
        <span className="eyebrow">The studio</span>
        <h1 id="studio-heading" className="page-title">
          Design you can see <em>before</em> it&apos;s built.
        </h1>
        <p className="page-lede">
          {site.name} is an interior design studio working across {site.area}, on homes, shops,
          hospitality and workplaces.
        </p>
      </section>

      <div className="studio-media wrap-wide">
        <Image
          src={heroImage}
          alt="A warmly lit bar and dining room with a curved stone bar, a pale banquette and brass wall lights."
          fill
          placeholder="blur"
          sizes="(min-width: 1440px) 1376px, 92vw"
          style={{ objectPosition: "50% 62%" }}
        />
      </div>

      <section className="split wrap" aria-labelledby="approach-heading">
        <h2 id="approach-heading" className="split__heading">
          A golden thread from first sketch to finished room.
        </h2>
        <div className="prose">
          <p>
            Every project starts with how a space will be used: how you live at home, how customers move
            through a shop, how a team works through the day. Layout comes first, then light, then the
            materials and details that make a room feel considered.
          </p>
          <p>
            Photoreal 3D runs through all of it. You see the design as it will be, at every stage, so you
            can decide with confidence, whether you are across the road or across the world.
          </p>
        </div>
      </section>

      <section id="process" className="process wrap" aria-labelledby="process-heading">
        <h2 id="process-heading" className="section-heading">
          How we work
        </h2>
        <ol className="process__list">
          {steps.map((step) => (
            <li key={step.title} className="service">
              <span className="service__numeral" aria-hidden="true">
                {step.numeral}
              </span>
              <h3 className="service__title">{step.title}</h3>
              <p className="service__summary">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <ConsultationBand />
    </>
  );
}
