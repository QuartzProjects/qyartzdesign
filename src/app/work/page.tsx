import type { Metadata } from "next";

import { workDescription, WorkPageView } from "@/components/WorkPageView";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Portfolio: Interior, Retail & 3D Design Projects",
  description: `${workDescription} Filter by sector.`,
  path: "/work",
});

export default function WorkPage() {
  return <WorkPageView filter={null} />;
}
