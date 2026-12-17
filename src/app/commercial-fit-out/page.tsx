import { ServicePageFor, serviceMetadata } from "@/components/ServicePage";

export const metadata = serviceMetadata("commercial-fit-out");

export default function Page() {
  return <ServicePageFor serviceKey="commercial-fit-out" />;
}
