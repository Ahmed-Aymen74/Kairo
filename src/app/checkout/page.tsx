import { listShippingZones } from "@/lib/db/repository";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const zones = await listShippingZones();
  return <CheckoutClient shippingZones={zones} />;
}
