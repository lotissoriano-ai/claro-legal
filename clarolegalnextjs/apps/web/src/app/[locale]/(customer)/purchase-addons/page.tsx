import { redirect } from "next/navigation";
import { customerPurchaseAddonPricingUrl } from "@/lib/pricingUrl";

/** Old in-portal page removed — send bookmarks to the public pricing site. */
export default function PurchaseAddonsRedirectPage() {
  redirect(customerPurchaseAddonPricingUrl());
}