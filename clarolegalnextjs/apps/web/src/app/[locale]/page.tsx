import { redirect } from "next/navigation";
import { loadAccess } from "@/lib/access";

/** Locale hub: sends signed-in users to the right portal (client / firm / admin). */
export default async function LocaleHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const result = await loadAccess();
  if (!result.ok) {
    redirect("/");
  }
  const { portals } = result.access;
  if (portals.admin) {
    redirect(`/${locale}/admin/dashboard`);
  }
  if (portals.firm) {
    redirect(`/${locale}/firm/dashboard`);
  }
  if (portals.client) {
    redirect(`/${locale}/dashboard`);
  }
  redirect("/");
}