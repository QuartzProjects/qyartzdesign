import Image from "next/image";
import Link from "next/link";

import logoMark from "@/assets/logo-mark.png";
import { site } from "@/lib/site";

export function CtaBand({
  heading = "Let's design something remarkable.",
  action = "Request a consultation",
  href = "/enquire",
}: {
  heading?: string;
  action?: string;
  href?: string;
}) {
  return (
    <section className="cta-band" aria-labelledby="cta-heading">
      <div className="cta-band__inner wrap" data-reveal>
        <Image className="cta-band__mark" src={logoMark} alt="" width={73} height={76} sizes="73px" quality={85} />
        <h2 id="cta-heading" className="cta-band__heading">
          {heading}
        </h2>
        <p className="cta-band__contact">
          <a href={site.phone.href}>{site.phone.display}</a>
          <span aria-hidden="true"> · </span>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span aria-hidden="true"> · </span>
          <span>{site.area}</span>
        </p>
        <Link className="button button--solid" href={href}>
          {action}
        </Link>
      </div>
    </section>
  );
}
