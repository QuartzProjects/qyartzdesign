import Link from "next/link";

import { site } from "@/lib/site";

// Pages are prerendered, so the year is fixed at build time (each deploy).
const year = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        © {year} {site.name} · <Link href="/">{site.domain}</Link>
      </p>
    </footer>
  );
}
