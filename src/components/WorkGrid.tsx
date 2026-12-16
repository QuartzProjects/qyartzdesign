import Image from "next/image";
import Link from "next/link";

import type { Project } from "@/lib/site";

export function WorkGrid({
  items,
  headingLevel = 3,
  columns = 4,
}: {
  items: Project[];
  headingLevel?: 2 | 3;
  columns?: 3 | 4;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <ul className={`work-grid${columns === 3 ? " work-grid--3" : ""}`}>
      {items.map((project, i) => (
        <li key={project.slug} className="work-card" data-reveal style={{ "--i": i } as React.CSSProperties}>
          <Link href={`/work/${project.slug}`} className="work-card__link">
            <span className="work-card__media">
              <Image
                src={project.image}
                alt={project.alt}
                fill
                placeholder="blur"
                sizes={
                  columns === 3
                    ? "(min-width: 1360px) 416px, (min-width: 900px) 30vw, (min-width: 600px) 46vw, 90vw"
                    : "(min-width: 1360px) 308px, (min-width: 900px) 23vw, (min-width: 600px) 46vw, 90vw"
                }
              />
            </span>
            <Heading className="work-card__title">
              {project.title}
              <span className="work-card__arrow" aria-hidden="true">
                →
              </span>
            </Heading>
          </Link>
        </li>
      ))}
    </ul>
  );
}
