import Link from "next/link";

import { getPublishedPosts } from "@/lib/journal";
import { site } from "@/lib/site";

// Pages are prerendered, so the year is fixed at build time (each deploy).
const year = new Date().getFullYear();

export async function SiteFooter() {
  // The Journal gets a link once there is a published post to read.
  const hasJournal = (await getPublishedPosts()).length > 0;
  return (
    <footer id="site-footer" className="site-footer">
      <p>
        © {year} {site.name} · <Link href="/">{site.domain}</Link>
        {hasJournal && (
          <>
            {" · "}
            <Link href="/journal">Journal</Link>
          </>
        )}
      </p>
    </footer>
  );
}
