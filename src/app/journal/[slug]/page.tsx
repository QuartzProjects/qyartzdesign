import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { formatDate, getPost, getPosts, loadPostContent } from "@/lib/journal";
import { pageMetadata } from "@/lib/metadata";
import { site, siteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPosts()).map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/journal/${post.slug}`,
    images: [{ url: post.cover.src, width: post.cover.width, height: post.cover.height, alt: post.coverAlt }],
    type: "article",
    publishedTime: post.date,
    modifiedTime: post.updated ?? post.date,
    // Drafts only appear on previews; keep them out of search even there.
    noIndex: post.draft,
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const Content = await loadPostContent(post.slug);
  const posts = await getPosts();
  const index = posts.indexOf(post);
  const newer = posts[index - 1];
  const older = posts[index + 1];

  const base = siteUrl();
  const url = `${base}/journal/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.excerpt,
        image: [`${base}${post.cover.src}`],
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        author: { "@type": "Organization", name: site.name, url: base },
        publisher: { "@id": `${base}/#business` },
        mainEntityOfPage: url,
        url,
        wordCount: post.words,
        timeRequired: `PT${post.readingMinutes}M`,
        inLanguage: "en-GB",
        isPartOf: { "@type": "Blog", "@id": `${base}/journal#blog`, name: `${site.name} Journal`, url: `${base}/journal` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          { "@type": "ListItem", position: 2, name: "Journal", item: `${base}/journal` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="post" aria-labelledby="post-heading">
        <header className="page-intro wrap">
          <span className="eyebrow">
            <Link href="/journal">Journal</Link>
            {post.draft && (
              <>
                <span aria-hidden="true"> · </span>Draft
              </>
            )}
          </span>
          <h1 id="post-heading" className="page-title post__title">
            {post.title}
          </h1>
          <p className="post__meta">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden="true"> · </span>
            {post.readingMinutes} min read
          </p>
        </header>

        {post.draft && (
          <p className="post__draft wrap" role="note">
            <strong>Draft for review.</strong> Only previews show this article. It goes on the live site once
            it is approved and published.
          </p>
        )}

        <figure className="post__cover wrap-wide">
          <Image
            src={post.cover}
            alt={post.coverAlt}
            fill
            preload
            fetchPriority="high"
            placeholder="blur"
            quality={85}
            sizes="(min-width: 1440px) 1296px, 90vw"
            style={{ objectPosition: post.coverPosition }}
          />
        </figure>

        <div className="post__body prose">
          <p className="post__lede">{post.excerpt}</p>
          <Content />
        </div>

        {(older || newer) && (
          <nav className="project-pager post__pager" aria-label="More from the journal">
            {older && (
              <Link className="pager-link" href={`/journal/${older.slug}`} rel="prev">
                <span className="eyebrow">← Older</span>
                <span className="pager-link__title">{older.title}</span>
              </Link>
            )}
            {newer && (
              <Link className="pager-link pager-link--next" href={`/journal/${newer.slug}`} rel="next">
                <span className="eyebrow">Newer →</span>
                <span className="pager-link__title">{newer.title}</span>
              </Link>
            )}
          </nav>
        )}
      </article>

      <CtaBand
        heading="Have a project in mind?"
        action="Start a conversation"
        href={post.service ? `/enquire?type=${post.service}` : "/enquire"}
      />
    </>
  );
}
