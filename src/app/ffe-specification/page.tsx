import { ServicePageFor, serviceMetadata } from "@/components/ServicePage";

export const metadata = serviceMetadata("ffe-specification");

export default function Page() {
  return <ServicePageFor serviceKey="ffe-specification" />;
}
