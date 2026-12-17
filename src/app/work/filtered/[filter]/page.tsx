import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { workDescription, WorkPageView } from "@/components/WorkPageView";
import { pageMetadata } from "@/lib/metadata";
import { projects } from "@/lib/projects";
import { getWorkFilter, resolveFilter, workFilters } from "@/lib/work-filters";

/*
 * One prerendered page per filter. Visitors never see this address: next.config.ts serves
 * it for /work?filter=<key>, so the filter works without JavaScript and stays static.
 * Its canonical is /work.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return workFilters.filter((f) => projects.some(f.matches)).map((f) => ({ filter: f.key }));
}

type Props = { params: Promise<{ filter: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const filter = getWorkFilter(resolveFilter((await params).filter));
  return pageMetadata({
    title: `Portfolio: ${filter?.label ?? "All"} projects`,
    description: `${workDescription} ${filter?.label ?? "All"} projects.`,
    path: "/work",
  });
}

export default async function FilteredWorkPage({ params }: Props) {
  const key = resolveFilter((await params).filter);
  if (!key) notFound();
  return <WorkPageView filter={key} />;
}
