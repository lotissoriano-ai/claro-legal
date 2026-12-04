import { redirect } from "next/navigation";
import { loadAccess } from "@/lib/access";
import { isPublicAppPath } from "@/lib/publicPaths";
import { switchLocaleInPath } from "@/lib/locale";
import { requestPathname } from "@/lib/requestPath";
import { readInitialLocale } from "@/lib/initialLocale";
import { localeRedirectTarget, redirectPathForLocale } from "@/lib/localeAlign";

export const dynamic = "force-dynamic";

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const path = await requestPathname();
  if (locale !== "en" && locale !== "es") {
    redirect(switchLocaleInPath(path || "/en", "en"));
  }

  const isLocaleHub = path === "/en" || path === "/es";
  const needsSession = Boolean(path) && !isPublicAppPath(path);

  if (needsSession) {
    const result = await loadAccess();
    if (!result.ok) {
      if (!isLocaleHub) {
        redirect("/");
      }
    } else {
      const initialLocale = await readInitialLocale();
      const align = localeRedirectTarget({
        path,
        pathLocale: locale,
        userLocale: result.access.user.locale,
        initialLocale,
      });
      if (align) {
        redirect(redirectPathForLocale(path, align));
      }

      if (!isLocaleHub) {
        const allowed = path.includes("/admin")
          ? result.access.portals.admin
          : path.includes("/firm")
            ? result.access.portals.firm
            : result.access.portals.client;
        if (!allowed) {
          redirect(`/${locale}`);
        }
      }
    }
  }

  return <div data-locale={locale}>{children}</div>;
}