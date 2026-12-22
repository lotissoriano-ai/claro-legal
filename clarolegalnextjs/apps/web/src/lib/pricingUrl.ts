const DEFAULT_PRICING_URL = "https://clarolegalservices.com/pricing/";

export function claroPricingUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_CLARO_PRICING_URL?.trim();
  return fromEnv || DEFAULT_PRICING_URL;
}