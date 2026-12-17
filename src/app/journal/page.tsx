import Image from "next/image";
import Link from "next/link";

import { CtaBand } from "@/components/CtaBand";
import { formatDate, getPosts } from "@/lib/journal";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Journal",
  description: `Notes from ${site.name} on interior, retail and commercial design in London: materials, light, planning and the projects on our desks.`,
  path: "/journal",
});

export default async function JournalPage() {
  const posts = await getPosts();

  return (
    <>
      <section className="page-intro wrap" aria-labelledby="journal-heading">
        <span className="eyebrow">Journal</span>
        <h1 id="journal-heading" className="page-title">
          Notes on <em>materials</em>, light and craft.
        </h1>
        <p className="page-lede">
          Stories from the studio: projects in progress, the materials we keep returning to, and what we
          learn along the way.
        </p>
      </section>

      {posts.length > 0 ? (
        <section className="journal wrap" aria-label="Articles">
          <ol className="journal-list">
            {posts.map((post, i) => (
              <li key={post.slug} className={`post-card${i === 0 ? " post-card--lead" : ""}`}>
                <article className="post-card__inner" aria-labelledby={`post-${post.slug}`}>
                  <div className="post-card__media">
                    <Image
                      src={post.cover}
                      alt=""
                      fill
                      placeholder="blur"
                      sizes={
                        i === 0
                          ? "(min-width: 1360px) 740px, (min-width: 900px) 55vw, 90vw"
                          : "(min-width: 1360px) 632px, (min-width: 900px) 45vw, 90vw"
                      }
                      style={{ objectPosition: post.coverPosition }}
                      {...(i === 0 ? { preload: true, fetchPriority: "high" as const } : {})}
                    />
                  </div>
                  <div className="post-card__body">
                    <p className="post-card__meta">
                      <time dateTime={post.date}>{formatDate(post.date)}</time>
                      <span aria-hidden="true"> · </span>
                      {post.readingMinutes} min read
                      {post.draft && <span className="draft-badge">Draft</span>}
                    </p>
                    <h2 id={`post-${post.slug}`} className="post-card__title">
                      <Link className="post-card__link" href={`/journal/${post.slug}`}>
                        {post.title}
                      </Link>
                    </h2>
                    <p className="post-card__excerpt">{post.excerpt}</p>
                    <span className="post-card__more" aria-hidden="true">
                      Read the article
                    </span>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <div className="journal-empty wrap">
          <h2>The first entries are on their way.</h2>
          <p>In the meantime, take a look at our recent work or tell us about your own project.</p>
          <Link className="button button--outline" href="/work">
            See our work
          </Link>
          <p>
            <Link className="text-link" href="/enquire">
              Begin your project
            </Link>
          </p>
        </div>
      )}

      {posts.length > 0 && <CtaBand />}
    </>
  );
}
