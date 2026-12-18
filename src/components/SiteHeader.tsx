"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import logoLockup from "@/assets/logo-lockup.png";
import logoMark from "@/assets/logo-mark.png";
import { MegaMenu, isCurrent, type MenuFeature, type MenuGroup, type MenuService } from "@/components/MegaMenu";
import { consultation, navLinks, site } from "@/lib/site";

/** Scrolled this far, the header shrinks; past HIDE_AFTER, scrolling down slides it away. */
const CONDENSE_AFTER = 80;
const HIDE_AFTER = 120;

/** Keeps a piece of state in step with the route: it resets when the path changes. */
function useResetOnRouteChange(pathname: string, reset: () => void) {
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    reset();
  }
}

function typingIn(element: Element | null) {
  return element instanceof HTMLElement && element.matches("input:not([type=checkbox], [type=radio]), textarea, select");
}

/**
 * The site header.
 *
 * Desktop: Services (mega menu), Work and Studio on the left, the logo in the middle,
 * the phone number and "Book a consultation" on the right. Phones: Menu, the logo, and
 * a full-screen menu (the Call / Book bar sits at the foot of the screen; MobileActionBar).
 *
 * The header's own height is reserved in the page, and the bar inside it is fixed: it
 * condenses after 80px of scrolling, slides away while scrolling down and returns on any
 * scroll up, without moving the page. It stays put while a menu is open, while focus is in
 * it, and while someone is typing in a form field.
 */
export function SiteHeader({
  services,
  groups,
  feature,
}: {
  services: MenuService[];
  groups: MenuGroup[];
  feature: MenuFeature;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const close = useCallback((returnFocus = true) => {
    // Release the scroll lock straight away so an in-page link can scroll as soon as the menu closes.
    document.documentElement.classList.remove("menu-open");
    setMenuOpen(false);
    if (returnFocus) requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  // Close both menus whenever the route changes (including the browser's Back button).
  useResetOnRouteChange(pathname, () => {
    setMenuOpen(false);
    setMegaOpen(false);
  });

  // Condense and hide on scroll: one passive listener, at most one update a frame.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      // Keyboard focus in the header holds it too (a mouse click on a link doesn't).
      const active = document.activeElement;
      const holding =
        busy.current || (header.contains(active) && active?.matches(":focus-visible")) || typingIn(active);
      let hidden = header.dataset.hidden === "true";
      if (y < lastY || y <= HIDE_AFTER || holding) hidden = false;
      else if (y > lastY) hidden = true;
      lastY = y;
      header.dataset.condensed = String(y > CONDENSE_AFTER);
      header.dataset.hidden = String(hidden);
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    // Tabbing back into a hidden header brings it back.
    const onFocus = () => {
      header.dataset.hidden = "false";
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", onFocus);
    return () => {
      window.removeEventListener("scroll", onScroll);
      header.removeEventListener("focusin", onFocus);
      cancelAnimationFrame(frame);
    };
  }, []);

  // An open menu holds the bar in place (and brings it back if it had slid away).
  useEffect(() => {
    busy.current = menuOpen || megaOpen;
    if (busy.current && headerRef.current) headerRef.current.dataset.hidden = "false";
  }, [menuOpen, megaOpen]);

  // The phone menu: a modal dialog with focus held inside it.
  useEffect(() => {
    const root = document.documentElement;
    if (!menuOpen) {
      root.classList.remove("menu-open");
      return;
    }
    root.classList.add("menu-open");
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("[data-autofocus]")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter(
        (el) => el.offsetParent !== null,
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    // Widened past the phone layout, the menu no longer applies: drop it and the scroll lock.
    const desktop = window.matchMedia("(min-width: 900px)");
    const onResize = () => desktop.matches && close(false);

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      root.classList.remove("menu-open");
    };
  }, [menuOpen, close]);

  const onMenuLink = () => close(false);
  // The phone menu's sections rise in one after another.
  const rise = (i: number) => ({ "--i": Math.min(i, 7) }) as CSSProperties;

  return (
    <header ref={headerRef} className="site-header" data-condensed="false" data-hidden="false">
      <div className="site-header__bar">
        <nav className="site-header__inner wrap-wide" aria-label="Main">
          <ul className="nav-list nav-list--left">
            <li>
              <MegaMenu
                pathname={pathname}
                services={services}
                groups={groups}
                feature={feature}
                open={megaOpen}
                onOpenChange={setMegaOpen}
              />
            </li>
            {navLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="nav-link"
                  aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <button
            ref={toggleRef}
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(true)}
          >
            <span className="menu-toggle__icon" aria-hidden="true" />
            <span className="menu-toggle__label">Menu</span>
          </button>
          {/* Without JavaScript the menu can't open, so "Menu" leads to the footer's links. */}
          <a className="menu-toggle menu-toggle--static" href="#site-footer">
            <span className="menu-toggle__icon" aria-hidden="true" />
            <span className="menu-toggle__label">Menu</span>
          </a>

          <Link href="/" className="brand" aria-label={`${site.name}, home`}>
            <Image
              className="brand__lockup"
              src={logoLockup}
              alt=""
              width={103}
              height={92}
              loading="eager"
              sizes="(min-width: 900px) 103px, 63px"
              quality={85}
            />
            <Image
              className="brand__mark"
              src={logoMark}
              alt=""
              width={39}
              height={40}
              loading="eager"
              sizes="39px"
              quality={85}
            />
          </Link>

          <div className="nav-list nav-list--right">
            <a className="nav-link nav-phone" href={site.phone.href}>
              <span className="visually-hidden">Call </span>
              {site.phone.display}
            </a>
            <Link
              href={consultation.href}
              className="button button--outline button--small"
              data-magnetic
              aria-current={isCurrent(pathname, consultation.href) ? "page" : undefined}
            >
              {consultation.label}
            </Link>
          </div>
        </nav>
      </div>

      <div
        id="mobile-menu"
        ref={panelRef}
        className="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!menuOpen}
      >
        <div className="mobile-menu__bar wrap-wide">
          <button type="button" className="menu-toggle" onClick={() => close()} data-autofocus>
            <span className="menu-toggle__icon menu-toggle__icon--close" aria-hidden="true" />
            <span className="menu-toggle__label">Close</span>
          </button>
          <Link href="/" className="brand" aria-label={`${site.name}, home`} onClick={onMenuLink}>
            <Image className="brand__lockup" src={logoLockup} alt="" width={63} height={56} sizes="63px" quality={85} />
          </Link>
          <span aria-hidden="true" />
        </div>

        <div className="mobile-menu__body wrap">
          {groups.map((group, i) => (
            <section key={group.key} className="mobile-menu__group" style={rise(i)} aria-labelledby={`menu-${group.key}`}>
              <p className="eyebrow" id={`menu-${group.key}`}>
                {group.label}
              </p>
              <ul className="mobile-menu__sublist" aria-labelledby={`menu-${group.key}`}>
                {services
                  .filter((s) => s.group === group.key)
                  .map((service) => (
                    <li key={service.key}>
                      <Link
                        href={service.href}
                        className="mobile-menu__sublink"
                        aria-current={isCurrent(pathname, service.href) ? "page" : undefined}
                        onClick={onMenuLink}
                      >
                        <span className="numeral" aria-hidden="true">
                          {service.numeral}
                        </span>
                        {service.title}
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}

          <ul className="mobile-menu__links" style={rise(groups.length)}>
            {navLinks.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="mobile-menu__link"
                  aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
                  onClick={onMenuLink}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mobile-menu__actions" style={rise(groups.length + 1)}>
            <Link href={consultation.href} className="button button--solid" onClick={onMenuLink}>
              {consultation.label}
            </Link>
            <a href={site.phone.href} className="button button--outline">
              Call {site.phone.display}
            </a>
            <p className="mobile-menu__area">{site.area}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
