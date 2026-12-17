import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/Breadcrumbs";

/**
 * A plain page of text (Privacy, Accessibility): breadcrumbs, the centred page intro, then
 * the text in a reading column, with the date it was last revised.
 */
export function TextPage({
  path,
  name,
  eyebrow,
  title,
  lede,
  updated,
  children,
}: {
  path: string;
  name: string;
  eyebrow: string;
  title: ReactNode;
  lede: string;
  /** When the text was last revised, e.g. "December 2026". */
  updated: string;
  children: ReactNode;
}) {
  return (
    <>
      <Breadcrumbs trail={[{ name, href: path }]} />
      <header className="page-intro wrap">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-lede">{lede}</p>
      </header>
      <article className="text-page wrap">
        {children}
        <p className="text-page__updated">Last updated {updated}.</p>
      </article>
    </>
  );
}
