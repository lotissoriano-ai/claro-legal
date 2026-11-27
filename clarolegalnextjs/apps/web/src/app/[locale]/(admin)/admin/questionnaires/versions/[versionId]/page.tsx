import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaireVersion } from "@/lib/admin";
import { QuestionnaireViewer } from "@/components/admin/QuestionnaireViewer";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminCopyForRoute } from "@/modules/m4-locale";

export default async function AdminQuestionnaireVersionPage({
  params,
}: {
  params: Promise<{ locale: string; versionId: string }>;
}) {
  const { locale, versionId } = await params;
  const c = adminCopyForRoute(locale);
  const [me, result] = await Promise.all([loadAdminMe(), loadQuestionnaireVersion(versionId)]);
  const permissions = me.ok ? me.data.permissions : [];
  const canDraft = permissions.includes("questionnaire.draft");
  const copyOnly = !canDraft && permissions.includes("questionnaire.copy_edit");

  return (
    <DashboardShell
      title={c.questionnairePages.readTitle}
      subtitle={c.questionnairePages.readSubtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={await adminNavigation(locale)}
    >
      {result.ok ? (
        <QuestionnaireViewer detail={result.data} locale={locale} copyOnly={copyOnly} />
      ) : (
        <Panel title={c.questionnairePages.versionErrorPanel}>
          <p className="timeline-meta" style={{ margin: 0 }}>
            {result.message}
          </p>
        </Panel>
      )}
    </DashboardShell>
  );
}