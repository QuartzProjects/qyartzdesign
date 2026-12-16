import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { WorkGrid } from "@/components/WorkGrid";
import { cover, getProject, projects } from "@/lib/projects";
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
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.title} · ${site.name}`,
      description: project.summary,
      images: [{ url: image.src.src, width: image.src.width, height: image.src.height, alt: image.alt }],
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.indexOf(project);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const image = cover(project);
  const projectServices = services.filter((s) => project.services.includes(s.key));
  const others = projects.filter((p) => p.slug !== project.slug).slice(0, 3);

  return (
    <>
      <article aria-labelledby="project-heading">
        <header className="page-intro wrap">
          <span className="eyebrow">
            <Link href="/#work">Selected work</Link>
            <span aria-hidden="true"> · </span>
            {project.sector}
          </span>
          <h1 id="project-heading" className="page-title">
            {project.title}
          </h1>
        </header>

        <div
          className={`project-media wrap-wide${image.src.height > image.src.width ? " project-media--portrait" : ""}`}
        >
          <Image
            src={image.src}
            alt={image.alt}
            loading="eager"
            fetchPriority="high"
            placeholder="blur"
            quality={85}
            sizes={
              image.src.height > image.src.width ? "(min-width: 900px) 760px, 90vw" : "(min-width: 1440px) 1296px, 90vw"
            }
          />
        </div>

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
                <ul>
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

      <CtaBand
        heading="Planning something similar?"
        action="Start a conversation"
        href={`/enquire?type=${project.services[0]}`}
      />
    </>
  );
}
