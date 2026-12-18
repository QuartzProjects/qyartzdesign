import Image from "next/image";
import Link from "next/link";

import logoLockup from "@/assets/logo-lockup.png";
import { CopyEmail } from "@/components/CopyEmail";
import { getPublishedPosts } from "@/lib/journal";
import { offeredServices } from "@/lib/services";
import { consultation, site } from "@/lib/site";

// Pages are prerendered, so the year is fixed at build time (each deploy).
const year = new Date().getFullYear();

/**
 * The footer: the studio, its services, the studio's pages and how to get in touch, then
 * the copyright line. Without JavaScript the phone layout's "Menu" link leads here.
 */
export async function SiteFooter() {
  // The Journal gets a link once there is a published post to read.
  const hasJournal = (await getPublishedPosts()).length > 0;
  const studioLinks = [
    { label: "Work", href: "/work" },
    { label: "About the studio", href: "/studio" },
    { label: "How we work", href: "/studio#process" },
    ...(hasJournal ? [{ label: "Journal", href: "/journal" }] : []),
    { label: consultation.label, href: consultation.href },
  ];

  return (
    <footer id="site-footer" className="site-footer">
      <div className="site-footer__inner wrap">
        <div className="site-footer__brand">
          <Link href="/" className="site-footer__logo" aria-label={`${site.name}, home`}>
            <Image src={logoLockup} alt="" width={76} height={68} sizes="76px" quality={85} />
          </Link>
          <p className="site-footer__tagline">{site.tagline}</p>
          <p className="site-footer__reach">{site.reach}</p>
        </div>

        <nav className="site-footer__col" aria-labelledby="footer-services">
          <h2 id="footer-services" className="site-footer__heading">
            Services
          </h2>
          <ul>
            {offeredServices().map((service) => (
              <li key={service.key}>
                <Link href={service.href}>
                  <span className="line-draw">{service.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="site-footer__col" aria-labelledby="footer-studio">
          <h2 id="footer-studio" className="site-footer__heading">
            Studio
          </h2>
          <ul>
            {studioLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href}>
                  <span className="line-draw">{link.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__col">
          <h2 className="site-footer__heading">Contact</h2>
          <ul>
            <li>
              <a href={site.phone.href}>
                <span className="line-draw">{site.phone.display}</span>
              </a>
            </li>
            <li className="site-footer__email">
              <CopyEmail email={site.email} />
            </li>
            <li className="site-footer__area">{site.area}</li>
            {site.socials.map((social) => (
              <li key={social.href}>
                <a href={social.href} rel="me noopener" target="_blank">
                  <span className="line-draw">{social.label}</span>
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="site-footer__base wrap">
        <p className="site-footer__line">
          <span>
            © {year} {site.name}
          </span>
          <span>{site.relationship}</span>
        </p>
        <nav aria-label="Legal">
          <ul className="site-footer__legal">
            <li>
              <Link href="/privacy">
                <span className="line-draw">Privacy</span>
              </Link>
            </li>
            <li>
              <Link href="/accessibility">
                <span className="line-draw">Accessibility</span>
              </Link>
            </li>
          </ul>
        </nav>
        <a className="back-to-top" href="#top">
          <span className="line-draw">Back to top</span>
          <span className="back-to-top__arrow" aria-hidden="true">
            ↑
          </span>
        </a>
      </div>
    </footer>
  );
}
