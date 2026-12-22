import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { PurchaseAddonsPanel } from "@/components/portal/PurchaseAddonsPanel";
import { customerNav } from "@/lib/portalNav";
import { customerPortalCopy, purchaseAddonsCopy } from "@/modules/m4-locale";
import { languageOf } from "@/lib/locale";

export default async function PurchaseAddonsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = languageOf(locale);
  const portal = customerPortalCopy(lang);
  const copy = purchaseAddonsCopy(lang);

  return (
    <DashboardShell
      title={copy.pageTitle}
      subtitle={copy.pageSubtitle}
      role={portal.roleClient}
      nav={customerNav(locale)}
      showPageInfoTip={false}
    >
      <Panel title="">
        <PurchaseAddonsPanel copy={copy} />
      </Panel>
    </DashboardShell>
  );
}