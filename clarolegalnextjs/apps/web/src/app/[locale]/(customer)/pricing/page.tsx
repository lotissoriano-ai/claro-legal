import { redirect } from "next/navigation";
import { customerPurchaseAddonPricingUrl } from "@/lib/pricingUrl";

export default function PricingShortcutPage() {
  redirect(customerPurchaseAddonPricingUrl());
}