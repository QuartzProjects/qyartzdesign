import type { Metadata } from "next";
import Link from "next/link";

import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Journal",
  description: `Notes from ${site.name} on materials, light and the projects on our desks.`,
  alternates: { canonical: "/journal" },
};

export default function JournalPage() {
  return (
    <section className="page-intro wrap" aria-labelledby="journal-heading">
      <span className="eyebrow">Journal</span>
      <h1 id="journal-heading" className="page-title">
        Notes on <em>materials</em>, light and craft.
      </h1>
      <p className="page-lede">
        Stories from the studio: projects in progress, the materials we keep returning to, and what we
        learn along the way.
      </p>

      <div className="journal-empty" data-reveal>
        <h2>The first entries are on their way.</h2>
        <p>In the meantime, take a look at our recent work or tell us about your own project.</p>
        <Link className="button button--outline" href="/#work">
          See selected work
        </Link>
        <p>
          <Link className="text-link" href="/enquire">
            Begin your project
          </Link>
        </p>
      </div>
    </section>
  );
}
