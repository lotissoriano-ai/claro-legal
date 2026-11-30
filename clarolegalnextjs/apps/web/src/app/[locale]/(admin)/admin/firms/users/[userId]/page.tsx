import Link from "next/link";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { MatterTable } from "@/components/matters/MatterTable";
import {
  adminConsoleRole,
  adminNavigation,
  loadAdminFirmUserClients,
  loadAdminMe,
  type AdminMatter,
} from "@/lib/admin";
import type { ClientMatter } from "@/lib/matters";
import { adminCopyForRoute } from "@/modules/m4-locale";

function toClientMatter(matter: AdminMatter): ClientMatter {
  return {
    id: matter.id,
    client_name: matter.client_name,
    jurisdiction_code: matter.jurisdiction_code,
    matter_type_code: matter.matter_type_code,
    status: matter.status,
    preferred_locale: null,
    package_name: matter.package_name,
    firm_name: matter.firm_name,
  };
}

export default async function AdminFirmUserClientsPage({
  params,
}: {
  params: Promise<{ locale: string; userId: string }>;
}) {
  const { locale, userId } = await params;
  const c = adminCopyForRoute(locale);
  const [nav, me, result] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminFirmUserClients(userId),
  ]);
  const path = `/${locale}/admin/firms`;
  const matters = result.ok ? result.data.matters.map(toClientMatter) : [];

  return (
    <DashboardShell
      title={result.ok ? (result.data.user.email ?? c.common.noEmail) : c.firms.firmPanelFallback}
      subtitle={c.firms.firmUserClientsSubtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <p className="timeline-meta">
        <Link className="admin-link" href={path}>
          ← {c.nav.firmUsers}
        </Link>
      </p>
      {!result.ok ? (
        <Panel title={c.firms.clientsPanel}>
          <p className="audit-empty">{result.message}</p>
        </Panel>
      ) : (
        <Panel
          title={c.firms.clientsPanel}
          action={<span className="audit-count">{matters.length}</span>}
        >
          <MatterTable
            matters={matters}
            lead="client"
            empty={c.firms.emptyClients}
            locale={locale}
            hrefFor={(matter) => `/${locale}/admin/matters/${matter.id}`}
          />
        </Panel>
      )}
    </DashboardShell>
  );
}