import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaireDraft } from "@/lib/admin";
import { DraftEditor } from "@/components/admin/DraftEditor";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";

export const dynamic = "force-dynamic";

export default async function AdminQuestionnaireDraftPage({
  params,
}: {
  params: Promise<{ locale: string; draftId: string }>;
}) {
  const { locale, draftId } = await params;
  const [me, result] = await Promise.all([loadAdminMe(), loadQuestionnaireDraft(draftId)]);
  const permissions = me.ok ? me.data.permissions : [];
  const canDraft = permissions.includes("questionnaire.draft");
  const canPublish = permissions.includes("questionnaire.publish");
  const copyOnly = !canDraft && permissions.includes("questionnaire.copy_edit");

  return (
    <DashboardShell
      title="Questions"
      subtitle=""
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={await adminNavigation(locale)}
      backHref={`/${locale}/admin/questionnaires`}
      backLabel="Questionnaires"
    >
      {result.ok ? (
        <DraftEditor draft={result.data} locale={locale} copyOnly={copyOnly} canPublish={canPublish} />
      ) : (
        <Panel title="Draft">
          <p className="timeline-meta" style={{ margin: 0 }}>{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}
