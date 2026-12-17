import { ServicePageFor, serviceMetadata } from "@/components/ServicePage";

export const metadata = serviceMetadata("interior-design");

export default function Page() {
  return <ServicePageFor serviceKey="interior-design" />;
}
