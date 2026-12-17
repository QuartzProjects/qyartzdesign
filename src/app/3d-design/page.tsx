import { ServicePageFor, serviceMetadata } from "@/components/ServicePage";

export const metadata = serviceMetadata("3d-design");

export default function Page() {
  return <ServicePageFor serviceKey="3d-design" />;
}
