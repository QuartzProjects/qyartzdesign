import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties, ReactNode } from "react";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConsultationBand } from "@/components/ConsultationBand";
import { JsonLd } from "@/components/JsonLd";
import { pageMetadata } from "@/lib/metadata";
import { cover, getProject, projectMeta, projects, statusLabels, type Project, type ProjectImage } from "@/lib/projects";
import { services } from "@/lib/services";
import { siteUrl } from "@/lib/site";
import { coverSizes, type Box } from "@/lib/sizes";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  const image = cover(project);
  return pageMetadata({
    title: project.title,
    description: project.summary,
    path: `/work/${project.slug}`,
    images: [{ url: image.src.src, width: image.src.width, height: image.src.height, alt: image.alt }],
  });
}

const isPortrait = (picture: ProjectImage) => picture.src.height > picture.src.width;
const isPanorama = (picture: ProjectImage) => picture.src.width / picture.src.height > 1.6;
const ratioOf = (picture: ProjectImage) => picture.src.width / picture.src.height;

/*
 * The hero: 1376×680 on the desktop layout, 4:3 on tablets, 4:5 on phones. A landscape cover
 * fills it. A portrait one is shown whole on the desktop layout, at the frame's height, over
 * a wash of its own colours: cropping it to 2:1 would lose most of it and blow it up.
 */
const HERO_RATIO = 1376 / 680;

function heroBoxes(picture: ProjectImage): Box[] {
  const portrait = isPortrait(picture);
  const ratio = ratioOf(picture);
  return [
    portrait
      ? { query: "(min-width: 1440px)", width: Math.round(680 * ratio), unit: "px", ratio }
      : { query: "(min-width: 1440px)", width: 1376, unit: "px", ratio: HERO_RATIO },
    portrait
      ? { query: "(min-width: 900px)", width: Math.round((92 / HERO_RATIO) * ratio), unit: "vw", ratio }
      : { query: "(min-width: 900px)", width: 92, unit: "vw", ratio: HERO_RATIO },
    { query: "(min-width: 600px)", width: 92, unit: "vw", ratio: 4 / 3 },
    { query: "", width: 90, unit: "vw", ratio: 4 / 5 },
  ];
}

/*
 * The gallery: the pictures after the cover, over twelve columns. They go in pairs, a large
 * square crop beside a smaller 4:5 one, mirrored on each row; one left over gets a row of
 * its own (16:9 across the frame if landscape, 4:5 over the middle six columns if not).
 * A panorama (wider than 16:10) always gets its own row, so its sides are never cropped
 * away; the pictures between panoramas pair up as above.
 */
type Slot = "large" | "small" | "solo";

const slotRatio = (slot: Slot, picture: ProjectImage) =>
  slot === "large" ? 1 : slot === "small" ? 4 / 5 : isPortrait(picture) ? 4 / 5 : 16 / 9;

function galleryBoxes(slot: Slot, picture: ProjectImage): Box[] {
  const ratio = slotRatio(slot, picture);
  const wide = slot === "solo" && !isPortrait(picture);
  const [px, vw] = slot === "large" ? [793, 54] : slot === "small" ? [559, 38] : wide ? [1376, 92] : [676, 46];
  return [
    { query: "(min-width: 1440px)", width: px, unit: "px", ratio },
    { query: "(min-width: 900px)", width: vw, unit: "vw", ratio },
    { query: "(min-width: 600px)", width: slot === "solo" ? 92 : 45, unit: "vw", ratio: slot === "solo" ? ratio : 4 / 5 },
    { query: "", width: 90, unit: "vw", ratio: isPortrait(picture) ? 4 / 5 : isPanorama(picture) ? 16 / 9 : 4 / 3 },
  ];
}

function gallerySlots(pictures: ProjectImage[]): Slot[] {
  const slots: Slot[] = [];
  // Pairs alternate which side the large picture is on; rows of one picture don't count.
  let row = 0;
  let run: number[] = [];
  const flush = () => {
    run.forEach((index, k) => {
      if (k === run.length - 1 && run.length % 2 === 1) {
        slots[index] = "solo";
        return;
      }
      const first = k % 2 === 0;
      slots[index] = first === (row % 2 === 0) ? "large" : "small";
      if (!first) row++;
    });
    run = [];
  };
  pictures.forEach((picture, index) => {
    if (isPanorama(picture)) {
      flush();
      slots[index] = "solo";
    } else {
      run.push(index);
    }
  });
  flush();
  return slots;
}

/** A case-study narrative block, shown only once the studio has written it. */
function Story({ id, label, text }: { id: string; label: string; text?: string }) {
  if (!text?.trim()) return null;
  return (
    <section className="case-story wrap" aria-labelledby={id}>
      <h2 id={id} className="case-story__label">
        {label}
      </h2>
      <div className="case-story__text">
        {text
          .split(/\n\s*\n/)
          .map((para) => para.trim())
          .filter(Boolean)
          .map((para) => (
            <p key={para.slice(0, 40)}>{para}</p>
          ))}
      </div>
    </section>
  );
}

function creativeWork(project: Project) {
  const base = siteUrl();
  const url = `${base}/work/${project.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${url}#work`,
    name: project.title,
    description: project.summary,
    url,
    genre: `${project.sector} interior`,
    creativeWorkStatus: statusLabels[project.status],
    keywords: project.scope.join(", "),
    image: project.gallery.map((picture) => ({
      "@type": "ImageObject",
      contentUrl: `${base}${picture.src.src}`,
      width: picture.src.width,
      height: picture.src.height,
      caption: picture.alt,
    })),
    creator: { "@id": `${base}/#business` },
    ...(project.location && { locationCreated: { "@type": "Place", name: project.location } }),
    ...(project.year && { dateCreated: project.year }),
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length]!;
  const hero = cover(project);
  const heroPortrait = isPortrait(hero);
  const rest = project.gallery.slice(1);
  const slots = gallerySlots(rest);
  const projectServices = services.filter((s) => project.services.includes(s.key));
  const nextCover = cover(next);

  const facts: { term: string; detail: ReactNode; wide?: boolean }[] = [
    { term: "Sector", detail: project.sector },
    ...(project.location ? [{ term: "Location", detail: project.location }] : []),
    ...(project.year ? [{ term: "Year", detail: project.year }] : []),
    {
      term: projectServices.length > 1 ? "Services" : "Service",
      detail: (
        <ul className="case-facts__links">
          {projectServices.map((s) => (
            <li key={s.key}>
              <Link href={s.href}>{s.title}</Link>
            </li>
          ))}
        </ul>
      ),
    },
    { term: "Status", detail: statusLabels[project.status] },
    {
      term: "Scope",
      wide: true,
      detail: (
        <ul className="case-facts__list">
          {project.scope.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ),
    },
  ];

  return (
    <>
      <JsonLd data={creativeWork(project)} />
      {/* Every picture here opens the lightbox at that picture (see Lightbox.tsx);
          without JavaScript the links open the full-size image. */}
      <article className="case" aria-labelledby="project-heading" data-project-page={project.slug} data-lightbox-group="">
        <div className={`case-hero wrap-wide${heroPortrait ? " case-hero--portrait" : ""}`}>
          <a
            className="case-hero__link"
            data-cursor="Open"
            href={hero.src.src}
            aria-haspopup="dialog"
            data-lightbox={project.slug}
            data-lightbox-image={0}
          >
            {heroPortrait && hero.src.blurDataURL && (
              <span
                className="case-hero__ambient"
                aria-hidden="true"
                style={{ backgroundImage: `url("${hero.src.blurDataURL}")` }}
              />
            )}
            <span
              className="case-hero__media"
              data-lightbox-media=""
              style={{ "--ratio": ratioOf(hero) } as CSSProperties}
            >
              <Image
                src={hero.src}
                alt={hero.alt}
                fill
                preload
                fetchPriority="high"
                placeholder="blur"
                quality={85}
                sizes={coverSizes(heroBoxes(hero), hero.src)}
              />
            </span>
            <span className="case-hero__hint">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M9.5 1.5h5v5M14.5 1.5 9 7M6.5 14.5h-5v-5M1.5 14.5 7 9" />
              </svg>
              {project.gallery.length > 1 ? `View all ${project.gallery.length} images` : "View larger"}
            </span>
          </a>
          {project.status === "visualisation" && <span className="tag">{statusLabels.visualisation}</span>}
        </div>

        <Breadcrumbs
          trail={[
            { name: "Work", href: "/work" },
            { name: project.title, href: `/work/${project.slug}` },
          ]}
        />

        <header className="case-head wrap">
          <p className="eyebrow">
            {project.sector} · {statusLabels[project.status]}
          </p>
          <h1 id="project-heading" className="page-title">
            {project.title}
          </h1>
          <p className="lede case-head__lede">{project.summary}</p>
        </header>

        <div className="case-facts wrap">
          <dl>
            {facts.map((fact) => (
              <div key={fact.term} className={fact.wide ? "case-facts__wide" : undefined}>
                <dt>{fact.term}</dt>
                <dd>{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <Story id="brief-heading" label="The brief" text={project.brief} />
        <Story id="approach-heading" label="Our approach" text={project.approach} />

        {rest.length > 0 && (
          <ul className="case-gallery wrap-wide" aria-label="More pictures of this project">
            {rest.map((picture, i) => {
              const slot = slots[i]!;
              const portraitClass = isPortrait(picture) ? " is-portrait" : isPanorama(picture) ? " is-panorama" : "";
              return (
                <li key={picture.src.src} className={`case-gallery__item case-gallery__item--${slot}${portraitClass}`}>
                  <a
                    className="case-gallery__link"
                    data-cursor="Open"
                    href={picture.src.src}
                    aria-haspopup="dialog"
                    data-lightbox={project.slug}
                    data-lightbox-image={i + 1}
                  >
                    <span className="case-gallery__frame" data-lightbox-media="">
                      <Image
                        src={picture.src}
                        alt={picture.alt}
                        fill
                        placeholder="blur"
                        sizes={coverSizes(galleryBoxes(slot, picture), picture.src)}
                      />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <Story id="outcome-heading" label="The outcome" text={project.outcome} />
      </article>

      <nav className="next-project wrap" aria-label="Next project">
        <Link className="next-project__link" href={`/work/${next.slug}`} rel="next" data-cursor="Next">
          <span className="next-project__media">
            <Image
              src={nextCover.src}
              alt=""
              fill
              placeholder="blur"
              sizes={coverSizes(
                [
                  { query: "(min-width: 1440px)", width: 737, unit: "px", ratio: 16 / 10 },
                  { query: "(min-width: 900px)", width: 51, unit: "vw", ratio: 16 / 10 },
                  { query: "", width: 90, unit: "vw", ratio: 4 / 3 },
                ],
                nextCover.src,
              )}
            />
          </span>
          <span className="next-project__text">
            <span className="eyebrow">Next project</span>
            <span className="next-project__title">
              {next.title}
              {"\u00a0"}
              <span className="next-project__arrow" aria-hidden="true">
                →
              </span>
            </span>
            <span className="next-project__meta">{projectMeta(next)}</span>
          </span>
        </Link>
      </nav>

      <ConsultationBand
        heading="Planning something *similar*?"
        action="Start a similar project"
        href={`/enquire?type=${project.services[0]}&ref=${encodeURIComponent(project.slug)}`}
      />
    </>
  );
}
