/*
 * The portfolio's filters (/work?filter=…). Kept free of runtime imports so that
 * next.config.ts can read the keys for its rewrites.
 */
import type { Project } from "./projects";

export type WorkFilterKey = "residential" | "retail" | "hospitality" | "workplace" | "3d-visualisation";

export const workFilters: { key: WorkFilterKey; label: string; matches: (project: Project) => boolean }[] = [
  { key: "residential", label: "Residential", matches: (p) => p.sector === "Residential" },
  { key: "retail", label: "Retail", matches: (p) => p.sector === "Retail" },
  { key: "hospitality", label: "Hospitality", matches: (p) => p.sector === "Hospitality" },
  { key: "workplace", label: "Workplace", matches: (p) => p.sector === "Workplace" },
  { key: "3d-visualisation", label: "3D visualisation", matches: (p) => p.status === "visualisation" },
];

export const workFilterKeys = workFilters.map((f) => f.key);

/**
 * Filters from before the redesign were service keys (?filter=3d-design). Old links still
 * open the nearest view; a service with no matching view opens them all.
 */
export const legacyFilters: Record<string, WorkFilterKey | null> = {
  "interior-design": "residential",
  "retail-commercial": "retail",
  "3d-design": "3d-visualisation",
  "ffe-specification": null,
  "residential-build": "residential",
  "commercial-fit-out": "retail",
};

/** A ?filter= value as one of today's filters, or null for all projects. */
export function resolveFilter(value: string | null | undefined): WorkFilterKey | null {
  if (!value) return null;
  if ((workFilterKeys as string[]).includes(value)) return value as WorkFilterKey;
  return legacyFilters[value] ?? null;
}

export function getWorkFilter(key: WorkFilterKey | null) {
  return key ? (workFilters.find((f) => f.key === key) ?? null) : null;
}

/** The portfolio view for a service page's "All projects" link. */
export function workHref(serviceKey: string): string {
  const key = resolveFilter(serviceKey);
  return key ? `/work?filter=${key}` : "/work";
}
