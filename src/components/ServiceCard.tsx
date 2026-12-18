import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

import { statusLabels } from "@/lib/projects";
import { coverSizes, type Box } from "@/lib/sizes";

/** Four across from the desktop layout, two on tablets; one, and landscape, on phones. */
const boxes: Box[] = [
  { query: "(min-width: 1440px)", width: 302, unit: "px", ratio: 4 / 5 },
  { query: "(min-width: 900px)", width: 22, unit: "vw", ratio: 4 / 5 },
  { query: "(min-width: 600px)", width: 44, unit: "vw", ratio: 4 / 5 },
  { query: "", width: 90, unit: "vw", ratio: 4 / 3 },
];

/**
 * A service on the home page: picture, numeral, title, one line, and an arrow. The one
 * link covers the whole card (.card/.stretched in controls.css).
 */
export function ServiceCard({
  href,
  numeral,
  title,
  summary,
  image,
}: {
  href: string;
  numeral: string;
  title: string;
  summary: string;
  image: { src: StaticImageData; alt: string; position?: string; render?: boolean };
}) {
  return (
    <li className="service-card card" data-cursor="Explore">
      <div className="service-card__frame">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          placeholder="blur"
          sizes={coverSizes(boxes, image.src)}
          style={image.position ? { objectPosition: image.position } : undefined}
        />
        {image.render && <span className="tag">{statusLabels.visualisation}</span>}
      </div>
      <p className="numeral service-card__numeral" aria-hidden="true">
        {numeral}
      </p>
      <h3 className="service-card__title t-h3">
        <Link className="stretched" href={href}>
          {title}
        </Link>
      </h3>
      <p className="service-card__summary">{summary}</p>
      <span className="service-card__arrow" aria-hidden="true">
        →
      </span>
    </li>
  );
}
