import { shellCopy } from "@/i18n/shell";
import { adminNav } from "@/components/admin/adminNav";
import { languageOf } from "@/lib/locale";
import { customerPurchaseAddonPricingUrl } from "@/lib/pricingUrl";
import type { NavItem } from "@/components/dashboard/DashboardShell";

export function customerNav(locale: string): NavItem[] {
  const lang = languageOf(locale);
  const t = shellCopy(lang);
  const pricingUrl = customerPurchaseAddonPricingUrl();
  return [
    { href: `/${locale}/dashboard`, label: t.nav.overview, icon: "◫" },
    { href: `/${locale}/matters`, label: t.nav.matters, icon: "§" },
    {
      href: pricingUrl,
      label: t.nav.purchaseAddon,
      icon: "＋",
      openInNewTab: true,
    },
    { href: `/${locale}/support/request`, label: t.nav.support, icon: "✉" },
    { href: `/${locale}/account/settings`, label: t.nav.settings, icon: "⚙" },
  ];
}

export function firmNav(locale: string): NavItem[] {
  const lang = languageOf(locale);
  const t = shellCopy(lang);
  return [
    { href: `/${locale}/firm/dashboard`, label: t.nav.overview, icon: "◫" },
    { href: `/${locale}/firm/matters`, label: t.nav.clients, icon: "§" },
    { href: `/${locale}/firm/account`, label: t.nav.settings, icon: "⚙" },
    { href: `/${locale}/support/request`, label: t.nav.support, icon: "✉" },
  ];
}

/** Admin / SuperAdmin sidebar — labels follow `adminPortalCopy`. */
export function adminNavigationNav(locale: string, permissions: readonly string[]): NavItem[] {
  return adminNav(locale, permissions);
}