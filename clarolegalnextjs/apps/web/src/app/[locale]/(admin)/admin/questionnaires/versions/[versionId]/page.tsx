import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaireVersion } from "@/lib/admin";
import { OpenDraftButton } from "@/components/admin/OpenDraftButton";
import { QuestionnaireViewer } from "@/components/admin/QuestionnaireViewer";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";

export default async function AdminQuestionnaireVersionPage({
  params,
}: {
  params: Promise<{ locale: string; versionId: string }>;
}) {
  const { locale, versionId } = await params;
  const [me, result] = await Promise.all([loadAdminMe(), loadQuestionnaireVersion(versionId)]);
  const permissions = me.ok ? me.data.permissions : [];
  const canDraft = permissions.includes("questionnaire.draft");
  const copyOnly = !canDraft && permissions.includes("questionnaire.copy_edit");
  const canOpen = canDraft || copyOnly;
  const code = result.ok ? result.data.questionnaire.code : "";
  const published = result.ok && result.data.version.status === "published";

  return (
    <DashboardShell
      title="Questionnaire"
      subtitle="Read the questions by section. A published version stays as it is until a draft is published."
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={await adminNavigation(locale)}
      backHref={`/${locale}/admin/questionnaires`}
      backLabel="Questionnaires"
      actions={
        canOpen && published && code ? (
          <OpenDraftButton code={code} locale={locale} copyOnly={copyOnly} toolbar />
        ) : null
      }
    >
      {result.ok ? (
        <>
          <QuestionnaireViewer detail={result.data} locale={locale} copyOnly={copyOnly} />
        </>
      ) : (
        <Panel title="Questionnaire version">
          <p className="timeline-meta" style={{ margin: 0 }}>{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}
