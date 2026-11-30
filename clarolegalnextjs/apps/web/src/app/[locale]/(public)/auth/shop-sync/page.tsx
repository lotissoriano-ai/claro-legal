import { redirect } from "next/navigation";
import { getUser } from "@propelauth/nextjs/server/app-router";
import { syncShopAfterLogin, wooShopSyncUrl } from "@/lib/ssoCheck";
import { defaultDashboardPath, signInRedirectUrl } from "@/lib/signIn";

/** One hop through Woo so claro-legal-sso can attach after a Claro login. */
export default async function ShopSyncPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ return_to_path?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const returnTo =
    query.return_to_path?.startsWith("/") && !query.return_to_path.startsWith("//")
      ? query.return_to_path
      : defaultDashboardPath(locale);

  const user = await getUser();
  if (!user) {
    redirect(signInRedirectUrl(returnTo));
  }

  if (!syncShopAfterLogin()) {
    redirect(returnTo);
  }

  redirect(wooShopSyncUrl(returnTo));
}