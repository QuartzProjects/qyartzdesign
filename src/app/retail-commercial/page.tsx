import { ServicePageFor, serviceMetadata } from "@/components/ServicePage";

export const metadata = serviceMetadata("retail-commercial");

export default function Page() {
  return <ServicePageFor serviceKey="retail-commercial" />;
}
