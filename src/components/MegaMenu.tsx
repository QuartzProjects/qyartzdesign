"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { consultation } from "@/lib/site";

/** What the header needs to know about a service (passed down from the server, not imported). */
export type MenuService = {
  key: string;
  href: string;
  numeral: string;
  title: string;
  summary: string;
  group: "design" | "build";
};

export type MenuGroup = { key: "design" | "build"; label: string };

export type MenuFeature = { src: StaticImageData; alt: string };

/** How long the pointer rests on "Services" before the menu opens, and how long it may wander off. */
const OPEN_DELAY = 150;
const CLOSE_DELAY = 220;

export function isCurrent(pathname: string, href: string) {
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * "Services" in the header: a full-width panel listing the Design and Build services,
 * with a way in for anyone unsure where to start.
 *
 * It is a native <details> disclosure (not role="menu"), so it opens without JavaScript.
 * Once hydrated it also opens on hover after a short pause (mouse and trackpad only),
 * and closes on Escape (focus returns to "Services"), an outside click, or focus leaving it.
 */
export function MegaMenu({
  pathname,
  services,
  groups,
  feature,
  open,
  onOpenChange,
}: {
  pathname: string;
  services: MenuService[];
  groups: MenuGroup[];
  feature: MenuFeature;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [hoverable, setHoverable] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setHoverable(query.matches);
    update();
    query.addEventListener("change", update);
    return () => {
      query.removeEventListener("change", update);
      window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const details = ref.current;
    const outside = (target: EventTarget | null) => !(target instanceof Node && details?.contains(target));
    const onPointer = (event: PointerEvent) => outside(event.target) && onOpenChange(false);
    const onFocus = (event: FocusEvent) => outside(event.target) && onOpenChange(false);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onOpenChange(false);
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
  }, [open, onOpenChange]);

  const later = (next: boolean, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => onOpenChange(next), delay);
  };
  const hover = hoverable
    ? {
        onPointerEnter: (event: React.PointerEvent) => event.pointerType === "mouse" && later(true, OPEN_DELAY),
        onPointerLeave: (event: React.PointerEvent) => event.pointerType === "mouse" && later(false, CLOSE_DELAY),
      }
    : {};

  const current = services.some((s) => isCurrent(pathname, s.href));
  const close = () => onOpenChange(false);

  return (
    // The summary's click (mouse, Enter or Space) drives the state directly. Leaving it to the
    // native toggle event races: that event fires late and is merged when the menu is closed
    // and reopened quickly. onToggle still picks up opens the browser makes itself (find-in-page).
    <details
      ref={ref}
      className="nav-services"
      open={open}
      onToggle={(event) => onOpenChange(event.currentTarget.open)}
      {...hover}
    >
      <summary
        className={`nav-link nav-services__toggle${current ? " is-current" : ""}`}
        aria-controls="services-menu"
        onClick={(event) => {
          event.preventDefault();
          window.clearTimeout(timer.current);
          onOpenChange(!open);
        }}
      >
        Services
        <span className="nav-services__caret" aria-hidden="true" />
      </summary>
      <div id="services-menu" className="mega">
        <div className="mega__inner wrap-wide">
          {groups.map((group) => (
            <section key={group.key} className="mega__group" aria-labelledby={`mega-${group.key}`}>
              <p id={`mega-${group.key}`} className="eyebrow mega__heading">
                {group.label}
              </p>
              <ul className="mega__list">
                {services
                  .filter((s) => s.group === group.key)
                  .map((service) => (
                    <li key={service.key}>
                      <Link
                        href={service.href}
                        className="mega__link"
                        aria-current={isCurrent(pathname, service.href) ? "page" : undefined}
                        onClick={close}
                      >
                        <span className="numeral" aria-hidden="true">
                          {service.numeral}
                        </span>
                        <span className="mega__title">{service.title}</span>
                        <span className="mega__summary">{service.summary}</span>
                      </Link>
                    </li>
                  ))}
              </ul>
              {group.key === "build" && (
                // TODO: point at /services once the services page exists (phase 2).
                <Link href="/#services" className="text-link mega__all" onClick={close}>
                  All services <span className="text-link__arrow" aria-hidden="true">→</span>
                </Link>
              )}
            </section>
          ))}
          <aside className="mega__feature" aria-labelledby="mega-feature">
            <div className="mega__feature-media">
              <Image src={feature.src} alt={feature.alt} fill sizes="(min-width: 1440px) 400px, 28vw" quality={75} />
            </div>
            <p id="mega-feature" className="mega__feature-title">
              Not sure where to start?
            </p>
            <p className="mega__feature-text">
              Tell us about the space and we&apos;ll suggest the right mix of design, 3D and build.
            </p>
            <Link href={consultation.href} className="text-link" onClick={close}>
              {consultation.label} <span className="text-link__arrow" aria-hidden="true">→</span>
            </Link>
          </aside>
        </div>
      </div>
    </details>
  );
}
