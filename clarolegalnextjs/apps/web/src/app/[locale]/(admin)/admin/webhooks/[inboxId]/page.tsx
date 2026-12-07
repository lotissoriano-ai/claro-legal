import { redirect } from "next/navigation";
import { adminCanViewWebhooks, loadAdminMe } from "@/lib/admin";

/** Legacy deep links — details open on the list in a modal. */
export default async function AdminWebhookDetailRedirect({
  params,
}: {
  params: Promise<{ locale: string; inboxId: string }>;
}) {
  const { locale, inboxId } = await params;
  const me = await loadAdminMe();
  if (!me.ok || !adminCanViewWebhooks(me.data)) {
    redirect(`/${locale}/admin/dashboard`);
  }
  redirect(`/${locale}/admin/webhooks?open=${encodeURIComponent(inboxId)}`);
}