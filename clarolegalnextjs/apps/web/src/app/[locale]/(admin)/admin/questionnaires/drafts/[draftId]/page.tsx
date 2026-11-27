import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaireDraft } from "@/lib/admin";
import { DraftEditor } from "@/components/admin/DraftEditor";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminCopyForRoute } from "@/modules/m4-locale";

export default async function AdminQuestionnaireDraftPage({
  params,
}: {
  params: Promise<{ locale: string; draftId: string }>;
}) {
  const { locale, draftId } = await params;
  const c = adminCopyForRoute(locale);
  const [me, result] = await Promise.all([loadAdminMe(), loadQuestionnaireDraft(draftId)]);
  const permissions = me.ok ? me.data.permissions : [];
  const canDraft = permissions.includes("questionnaire.draft");
  const canPublish = permissions.includes("questionnaire.publish");
  const copyOnly = !canDraft && permissions.includes("questionnaire.copy_edit");

  const subtitle = copyOnly
    ? canPublish
      ? c.questionnairePages.draftSubtitleCopyCanPublish
      : c.questionnairePages.draftSubtitleCopyNoPublish
  : c.questionnairePages.draftSubtitleEdit;

  return (
    <DashboardShell
      title={copyOnly ? c.questionnairePages.editCopyTitle : c.questionnairePages.editDraftTitle}
      subtitle={subtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={await adminNavigation(locale)}
    >
      {result.ok ? (
        <DraftEditor draft={result.data} locale={locale} copyOnly={copyOnly} canPublish={canPublish} />
      ) : (
        <Panel title={c.questionnairePages.draftErrorPanel}>
          <p className="timeline-meta" style={{ margin: 0 }}>
            {result.message}
          </p>
        </Panel>
      )}
    </DashboardShell>
  );
}