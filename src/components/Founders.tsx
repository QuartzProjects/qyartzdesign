import Image from "next/image";

import { SectionHead } from "@/components/SectionHead";
import { founderMonograms, founders, type Founder } from "@/lib/content";

/**
 * The founders, on the Studio page. Nothing renders until a bio is written, and a founder
 * without one is left out. A portrait is shown at 4:5 when there is one; otherwise the
 * initial in a frame, but only if the studio has approved that (content.ts).
 */
export function Founders({ people = founders, monograms = founderMonograms }: { people?: Founder[]; monograms?: boolean }) {
  const shown = people.filter((person) => person.bio.trim());
  if (shown.length === 0) return null;
  return (
    <section className="founders section wrap" aria-labelledby="founders-heading">
      <SectionHead id="founders-heading" eyebrow="The founders" heading="The people behind the *studio*." />
      <ul className={`founders__list founders__list--${Math.min(shown.length, 3)}`}>
        {shown.map((person) => (
          <li key={person.name} className="founder">
            {person.portrait ? (
              <div className="founder__portrait">
                <Image
                  src={person.portrait}
                  alt={`${person.name}, ${person.role}`}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1440px) 411px, (min-width: 900px) 29vw, (min-width: 600px) 45vw, 90vw"
                />
              </div>
            ) : (
              monograms && (
                <div className="founder__portrait founder__monogram" aria-hidden="true">
                  {person.name.charAt(0)}
                </div>
              )
            )}
            <h3 className="founder__name">{person.name}</h3>
            <p className="founder__role">{person.role}</p>
            <p className="founder__bio">{person.bio}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
