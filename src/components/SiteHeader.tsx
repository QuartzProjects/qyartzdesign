"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import logoLockup from "@/assets/logo-lockup.png";
import { services } from "@/lib/services";
import { SERVICES_MENU, navLeft, navRight, site, type NavItem } from "@/lib/site";

function isCurrent(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Keeps a piece of state in step with the route: it resets when the path changes. */
function useResetOnRouteChange(pathname: string, reset: () => void) {
  const [seen, setSeen] = useState(pathname);
  if (seen !== pathname) {
    setSeen(pathname);
    reset();
  }
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  return (
    <Link
      href={item.href}
      className={`nav-link${item.href === "/enquire" ? " nav-link--accent" : ""}`}
      aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
    >
      {item.label}
    </Link>
  );
}

/**
 * "Services" opens a short menu of the three service pages. It is a native
 * <details> disclosure, so it works before (and without) JavaScript; once
 * hydrated it also closes on Escape, an outside click or focus leaving it.
 */
function ServicesMenu({ pathname }: { pathname: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  useResetOnRouteChange(pathname, () => setOpen(false));

  useEffect(() => {
    if (!open) return;
    const details = ref.current;
    const outside = (target: EventTarget | null) => !(target instanceof Node && details?.contains(target));
    const onPointer = (event: PointerEvent) => outside(event.target) && setOpen(false);
    const onFocus = (event: FocusEvent) => outside(event.target) && setOpen(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      details?.querySelector("summary")?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = services.some((s) => isCurrent(pathname, s.href));
  return (
    // The summary's click (mouse, Enter or Space) drives the state directly. Leaving it to the
    // native toggle event races: that event fires late and is merged when the menu is closed
    // and reopened quickly, which left it open with the outside-click handler detached.
    // onToggle still picks up opens the browser makes itself, such as find-in-page.
    <details
      ref={ref}
      className="nav-services"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary
        className={`nav-link nav-services__toggle${current ? " is-current" : ""}`}
        onClick={(event) => {
          event.preventDefault();
          setOpen((wasOpen) => !wasOpen);
        }}
      >
        Services
        <span className="nav-services__caret" aria-hidden="true" />
      </summary>
      <div className="nav-services__panel">
        <ul>
          {services.map((service) => (
            <li key={service.key}>
              <Link
                href={service.href}
                className="nav-services__link"
                aria-current={isCurrent(pathname, service.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="service__numeral" aria-hidden="true">
                  {service.numeral}
                </span>
                <span className="nav-services__title">{service.title}</span>
                <span className="nav-services__summary">{service.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback((returnFocus = true) => {
    // Release the scroll lock straight away so an in-page link (/#services) can
    // scroll as soon as the menu closes.
    document.documentElement.classList.remove("menu-open");
    setOpen(false);
    if (returnFocus) requestAnimationFrame(() => toggleRef.current?.focus());
  }, []);

  // Close the menu whenever the route changes (e.g. browser back button).
  useResetOnRouteChange(pathname, () => setOpen(false));

  useEffect(() => {
    const root = document.documentElement;
    if (!open) {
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

    // If the window is widened past the mobile breakpoint, the menu no longer
    // applies, so drop it rather than leave the page scroll-locked.
    const desktop = window.matchMedia("(min-width: 900px)");
    const onResize = () => desktop.matches && close(false);

    document.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onResize);
      root.classList.remove("menu-open");
    };
  }, [open, close]);

  const onMenuLink = () => close(false);
  const menuLinks = [...navLeft, ...navRight].filter((item): item is NavItem => item !== SERVICES_MENU);

  return (
    <header className="site-header">
      <nav className="site-header__inner wrap-wide" aria-label="Main">
        <ul className="nav-list nav-list--left">
          {navLeft.map((item) =>
            item === SERVICES_MENU ? (
              <li key={item}>
                <ServicesMenu pathname={pathname} />
              </li>
            ) : (
              <li key={item.href}>
                <NavLink item={item} pathname={pathname} />
              </li>
            ),
          )}
        </ul>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(true)}
        >
          <span className="menu-toggle__icon" aria-hidden="true" />
          <span className="menu-toggle__label">Menu</span>
        </button>

        <Link href="/" className="brand" aria-label={`${site.name}, home`}>
          <Image src={logoLockup} alt="" width={81} height={73} loading="eager" sizes="81px" quality={85} />
        </Link>

        <ul className="nav-list nav-list--right">
          {navRight.map((item) => (
            <li key={item.href}>
              <NavLink item={item} pathname={pathname} />
            </li>
          ))}
        </ul>

        <Link
          href="/enquire"
          className="nav-link nav-link--accent header-enquire-compact"
          aria-current={isCurrent(pathname, "/enquire") ? "page" : undefined}
        >
          Enquire
        </Link>
      </nav>

      <div
        id="mobile-menu"
        ref={panelRef}
        className="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        hidden={!open}
      >
        <div className="mobile-menu__bar wrap-wide">
          <button type="button" className="menu-toggle menu-toggle--close" onClick={() => close()} data-autofocus>
            <span className="menu-toggle__icon menu-toggle__icon--close" aria-hidden="true" />
            <span className="menu-toggle__label">Close</span>
          </button>
          <Link href="/" className="brand" aria-label={`${site.name}, home`} onClick={onMenuLink}>
            <Image src={logoLockup} alt="" width={81} height={73} sizes="81px" quality={85} />
          </Link>
          <span aria-hidden="true" />
        </div>
        <ul className="mobile-menu__list">
          <li className="mobile-menu__group" style={{ "--i": 0 } as React.CSSProperties}>
            <span className="eyebrow" id="mobile-menu-services">
              Services
            </span>
            <ul className="mobile-menu__sublist" aria-labelledby="mobile-menu-services">
              {services.map((service) => (
                <li key={service.key}>
                  <Link
                    href={service.href}
                    className="mobile-menu__sublink"
                    aria-current={isCurrent(pathname, service.href) ? "page" : undefined}
                    onClick={onMenuLink}
                  >
                    <span className="service__numeral" aria-hidden="true">
                      {service.numeral}
                    </span>
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </li>
          {menuLinks.map((item, i) => (
            <li key={item.href} style={{ "--i": i + 1 } as React.CSSProperties}>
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
        <div className="mobile-menu__contact">
          <a href={site.phone.href}>{site.phone.display}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <span>{site.area}</span>
        </div>
      </div>
    </header>
  );
}
