/** Marketing / Woo pricing — opened from client portal sidebar (new tab). */

const DEFAULT_PRICING_URL = "https://clarolegalservices.com/pricing/";

function trimUrl(value: string | undefined): string | null {
  const text = value?.trim();
  return text || null;
}

/** URL for **Purchase add-on** sidebar link and legacy `/purchase-addons` bookmarks. */
export function customerPurchaseAddonPricingUrl(): string {
  const wooCheckout = trimUrl(process.env.NEXT_PUBLIC_WOO_CHECKOUT_URL);
  if (wooCheckout) {
    return wooCheckout;
  }

  const wooShop = trimUrl(process.env.NEXT_PUBLIC_WOO_SHOP_URL);
  if (wooShop) {
    return `${wooShop.replace(/\/+$/, "")}/pricing/`;
  }

  const explicit = trimUrl(process.env.NEXT_PUBLIC_CLARO_PRICING_URL);
  if (explicit) {
    return explicit;
  }

  return DEFAULT_PRICING_URL;
}

/** @deprecated Use {@link customerPurchaseAddonPricingUrl}. */
export function purchaseAddonsCheckoutUrl(): string {
  return customerPurchaseAddonPricingUrl();
}

/** @deprecated Use {@link customerPurchaseAddonPricingUrl}. */
export function claroPricingUrl(): string {
  return customerPurchaseAddonPricingUrl();
}