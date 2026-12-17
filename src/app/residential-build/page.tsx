import { ServicePageFor, serviceMetadata } from "@/components/ServicePage";

export const metadata = serviceMetadata("residential-build");

export default function Page() {
  return <ServicePageFor serviceKey="residential-build" />;
}
