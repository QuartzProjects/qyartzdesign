"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

import { WorkGrid } from "@/components/WorkGrid";
import { projects } from "@/lib/projects";
import type { ServiceKey } from "@/lib/services";

export type WorkFilter = { key: ServiceKey; label: string };

/*
 * The filter lives in the address (?filter=interior-design), so a filtered
 * view can be shared and survives Back. It is read from the URL directly
 * rather than through useSearchParams, which would stop the page being
 * prerendered.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

const readFilter = () => new URLSearchParams(window.location.search).get("filter");
const noFilter = () => null;

export function WorkIndex({ filters }: { filters: WorkFilter[] }) {
  const requested = useSyncExternalStore(subscribe, readFilter, noFilter);
  const filter = filters.find((f) => f.key === requested) ?? null;
  const gridRef = useRef<HTMLDivElement>(null);
  const [announcement, setAnnouncement] = useState("");

  const choose = (next: WorkFilter | null) => {
    if (next?.key === filter?.key) return;
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("filter", next.key);
    else url.searchParams.delete("filter");
    const shown = next ? projects.filter((p) => p.services.includes(next.key)).length : projects.length;

    const apply = () => {
      window.history.replaceState(null, "", url);
      for (const listener of listeners) listener();
      setAnnouncement(`Showing ${shown} ${shown === 1 ? "project" : "projects"}${next ? `: ${next.label}` : ""}.`);
    };

    // The tiles glide to their new places (each has its own view-transition
    // name while filtering; see .work-grid[data-filtering] in globals.css).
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

  const options: (WorkFilter | null)[] = [null, ...filters];

  return (
    <>
      <div className="work-filter" role="group" aria-label="Filter projects by service">
        {options.map((option) => {
          const count = option ? projects.filter((p) => p.services.includes(option.key)).length : projects.length;
          const active = option?.key === filter?.key;
          return (
            <button
              key={option?.key ?? "all"}
              type="button"
              className="work-filter__button"
              aria-pressed={active}
              onClick={() => choose(option)}
            >
              {option?.label ?? "All"}
              <span className="work-filter__count" aria-hidden="true">
                {String(count).padStart(2, "0")}
              </span>
              <span className="visually-hidden">{`, ${count} ${count === 1 ? "project" : "projects"}`}</span>
            </button>
          );
        })}
      </div>
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
      <div ref={gridRef}>
        <WorkGrid items={projects} columns={3} showLabel filter={filter?.key ?? null} preloadFirst />
      </div>
    </>
  );
}
