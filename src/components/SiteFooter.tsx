import Link from "next/link";

import { site } from "@/lib/site";

export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <p>
        © {year} {site.name} · <Link href="/">{site.domain}</Link>
      </p>
    </footer>
  );
}
