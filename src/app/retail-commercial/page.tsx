import type { Metadata } from "next";

import { ServicePage } from "@/components/ServicePage";
import { pageMetadata } from "@/lib/metadata";
import { getService } from "@/lib/services";

const service = getService("retail-commercial")!;

export const metadata: Metadata = pageMetadata({
  title: service.seo.title,
  description: service.seo.description,
  path: service.href,
});

export default function Page() {
  return <ServicePage service={service} />;
}
