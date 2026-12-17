"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore, type MouseEvent } from "react";
import { flushSync } from "react-dom";

import { WorkGrid } from "@/components/WorkGrid";
import { projects } from "@/lib/projects";
import { getWorkFilter, resolveFilter, workFilters, type WorkFilterKey } from "@/lib/work-filters";

/*
 * The filter lives in the address (/work?filter=retail), so a view can be shared and
 * survives a reload. The chips are ordinary links: without JavaScript each loads its view
 * (next.config.ts serves the prerendered page for it). With JavaScript a click changes the
 * view in place. The address is read directly rather than through useSearchParams, which
 * would stop the page being prerendered.
 */
const listeners = new Set<() => void>();
const notify = () => {
  for (const listener of listeners) listener();
};

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
    if (listeners.size === 0) lastFilter = undefined;
  };
}

const rawFilter = () => new URLSearchParams(window.location.search).get("filter");

/*
 * While the lightbox is open the address is the project's (/work/boutique-fit-out), which
 * has no filter in it: keep the one last read on /work until the box closes. The same holds
 * for the first render after a link from another page, which comes before the router
 * changes the address; the layout effect below then reads it.
 */
let lastFilter: WorkFilterKey | null | undefined;
const readFilter = (initial: WorkFilterKey | null) => {
  if (window.location.pathname !== "/work") return lastFilter ?? initial;
  return (lastFilter = resolveFilter(rawFilter()));
};

/** Chips with no projects are left out. */
const chips = [
  { key: null, label: "All", count: projects.length },
  ...workFilters.map((f) => ({ key: f.key, label: f.label, count: projects.filter(f.matches).length })),
].filter((chip) => chip.count > 0);

const hrefFor = (key: WorkFilterKey | null) => (key ? `/work?filter=${key}` : "/work");

function countLabel(count: number, label: string | null) {
  return `${count} ${count === 1 ? "project" : "projects"}${label ? ` · ${label}` : ""}`;
}

export function WorkIndex({ initial }: { initial: WorkFilterKey | null }) {
  const key = useSyncExternalStore(subscribe, () => readFilter(initial), () => initial);
  const filter = getWorkFilter(key);
  const gridRef = useRef<HTMLDivElement>(null);
  const shown = filter ? projects.filter(filter.matches).length : projects.length;

  // Arriving by a link, the address changes after the first render: catch up before paint.
  useLayoutEffect(() => {
    if (readFilter(initial) !== key) notify();
  });

  // An old address (?filter=3d-design) is shown as today's (?filter=3d-visualisation).
  useEffect(() => {
    if (window.location.pathname !== "/work") return;
    const raw = rawFilter();
    const current = resolveFilter(raw);
    if (raw && raw !== current) {
      const url = new URL(window.location.href);
      if (current) url.searchParams.set("filter", current);
      else url.searchParams.delete("filter");
      window.history.replaceState(window.history.state, "", url);
    }
  });

  const choose = (event: MouseEvent<HTMLAnchorElement>, next: WorkFilterKey | null) => {
    // A new tab or window gets the link as it is.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (next === key) return;
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("filter", next);
    else url.searchParams.delete("filter");

    const apply = () => {
      window.history.replaceState(window.history.state, "", url);
      notify();
    };

    // The grid crossfades to the new set (see [data-filtering] in portfolio.css).
    const grid = gridRef.current;
    const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (grid && motionOk && typeof document.startViewTransition === "function") {
      grid.dataset.filtering = "";
      const vt = document.startViewTransition(() => flushSync(apply));
      // A second quick click skips this transition; its `ready` then rejects, which is fine.
      vt.ready.catch(() => undefined);
      void vt.finished.catch(() => undefined).finally(() => delete grid.dataset.filtering);
    } else {
      apply();
    }
  };

  return (
    <>
      <nav className="work-filters" aria-label="Filter projects">
        <ul className="work-filters__list">
          {chips.map((chip) => (
            <li key={chip.key ?? "all"}>
              <a
                className="chip"
                href={hrefFor(chip.key)}
                aria-current={chip.key === key ? "true" : undefined}
                onClick={(event) => choose(event, chip.key)}
              >
                {chip.label}
                <sup aria-hidden="true">{chip.count}</sup>
                <span className="visually-hidden">{`, ${chip.count} ${chip.count === 1 ? "project" : "projects"}`}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="work-count meta" aria-live="polite">
        {countLabel(shown, filter?.label ?? null)}
      </p>
      <div ref={gridRef} className="work-index__grid">
        <WorkGrid items={projects} columns={3} summary wide visible={filter?.matches} preloadFirst />
      </div>
    </>
  );
}
