import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ConsultationBand } from "@/components/ConsultationBand";
import { WorkGrid } from "@/components/WorkGrid";
import { pageMetadata } from "@/lib/metadata";
import { cover, getProject, projects, type ProjectImage } from "@/lib/projects";
import { services } from "@/lib/services";
import { site } from "@/lib/site";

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

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.indexOf(project);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const image = cover(project);
  const more = project.gallery.slice(1);
  const portrait = (picture: ProjectImage) => picture.src.height > picture.src.width;
  const projectServices = services.filter((s) => project.services.includes(s.key));
  const others = projects.filter((p) => p.slug !== project.slug).slice(0, 3);

  return (
    <>
      {/* Every picture here opens the lightbox at that picture (see Lightbox.tsx);
          without JavaScript the links open the full-size image. */}
      <Breadcrumbs
        trail={[
          { name: "Work", href: "/work" },
          { name: project.title, href: `/work/${project.slug}` },
        ]}
      />
      <article aria-labelledby="project-heading" data-project-page={project.slug} data-lightbox-group="">
        <header className="page-intro wrap">
          <span className="eyebrow">
            <Link href="/work">Portfolio</Link>
            <span aria-hidden="true"> · </span>
            {project.sector}
          </span>
          <h1 id="project-heading" className="page-title">
            {project.title}
          </h1>
        </header>

        <div className={`project-media wrap-wide${portrait(image) ? " project-media--portrait" : ""}`}>
          <a
            className="project-media__link"
            href={image.src.src}
            aria-haspopup="dialog"
            data-lightbox={project.slug}
            data-lightbox-image={0}
          >
            <span className="project-media__frame" data-lightbox-media="">
              <Image
                src={image.src}
                alt={image.alt}
                loading="eager"
                fetchPriority="high"
                placeholder="blur"
                quality={85}
                sizes={portrait(image) ? "(min-width: 900px) 760px, 90vw" : "(min-width: 1440px) 1376px, 92vw"}
              />
            </span>
            <span className="project-media__hint">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M9.5 1.5h5v5M14.5 1.5 9 7M6.5 14.5h-5v-5M1.5 14.5 7 9" />
              </svg>
              {project.gallery.length > 1 ? `View all ${project.gallery.length} images` : "View larger"}
            </span>
          </a>
        </div>

        {more.length > 0 && (
          <ul className={`project-gallery${more.length === 1 ? " project-gallery--single" : ""}`}>
            {more.map((picture, i) => (
              <li key={picture.src.src}>
                <a
                  className="project-gallery__link"
                  href={picture.src.src}
                  aria-haspopup="dialog"
                  data-lightbox={project.slug}
                  data-lightbox-image={i + 1}
                >
                  <span className="project-gallery__frame" data-lightbox-media="">
                    <Image
                      src={picture.src}
                      alt={picture.alt}
                      placeholder="blur"
                      sizes={more.length === 1 ? "(min-width: 900px) 760px, 90vw" : "(min-width: 1040px) 512px, (min-width: 600px) 45vw, 90vw"}
                    />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="project-body wrap">
          <div className="prose">
            <p>{project.summary}</p>
          </div>
          <dl className="facts">
            <div>
              <dt>Sector</dt>
              <dd>{project.sector}</dd>
            </div>
            <div>
              <dt>{projectServices.length > 1 ? "Services" : "Service"}</dt>
              <dd>
                <ul className="facts__links">
                  {projectServices.map((s) => (
                    <li key={s.key}>
                      <Link href={s.href}>{s.title}</Link>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Scope</dt>
              <dd>
                <ul>
                  {project.scope.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt>Area</dt>
              <dd>{site.area}</dd>
            </div>
          </dl>
        </div>

        <nav className="project-pager wrap" aria-label="More projects">
          <Link className="pager-link" href={`/work/${prev.slug}`} rel="prev">
            <span className="eyebrow">← Previous</span>
            <span className="pager-link__title">{prev.title}</span>
          </Link>
          <Link className="pager-link pager-link--next" href={`/work/${next.slug}`} rel="next">
            <span className="eyebrow">Next →</span>
            <span className="pager-link__title">{next.title}</span>
          </Link>
        </nav>
      </article>

      <section className="more-work wrap" aria-labelledby="more-heading">
        <h2 id="more-heading" className="section-heading">
          More work
        </h2>
        <WorkGrid items={others} columns={3} />
      </section>

      <ConsultationBand
        heading="Planning something similar?"
        action="Start a conversation"
        href={`/enquire?type=${project.services[0]}`}
      />
    </>
  );
}
