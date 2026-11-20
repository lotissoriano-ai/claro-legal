import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentPathAsync } from "@propelauth/nextjs/server/app-router";
import { loadAccess } from "@/lib/access";
import { isPublicAppPath } from "@/lib/publicPaths";

async function requestPath(): Promise<string> {
  const fromAuth = await getCurrentPathAsync();
  if (fromAuth) {
    return fromAuth;
  }
  const headerList = await headers();
  const raw = headerList.get("x-middleware-request-url");
  if (!raw) {
    return "";
  }
  try {
    return new URL(raw).pathname;
  } catch {
    return raw.startsWith("/") ? raw : "";
  }
}

type LocaleLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  const path = await requestPath();
  if (path && !isPublicAppPath(path)) {
    const result = await loadAccess();
    if (!result.ok) {
      redirect("/");
    }
    const allowed = path.includes("/admin")
    ? result.access.portals.admin
    : path.includes("/firm")
      ? result.access.portals.firm
      : result.access.portals.client;
    if (!allowed) {
      redirect("/");
    }
  }
  return <div data-locale={locale}>{children}</div>;
}
