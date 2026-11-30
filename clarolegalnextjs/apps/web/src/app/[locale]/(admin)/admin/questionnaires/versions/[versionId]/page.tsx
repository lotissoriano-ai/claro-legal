import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaireVersion } from "@/lib/admin";
import { OpenDraftButton } from "@/components/admin/OpenDraftButton";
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
  const canOpen = canDraft || copyOnly;
  const code = result.ok ? result.data.questionnaire.code : "";
  const published = result.ok && result.data.version.status === "published";

  return (
    <DashboardShell
      title={c.questionnairePages.readTitle}
      subtitle={c.questionnairePages.readSubtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={await adminNavigation(locale)}
      backHref={`/${locale}/admin/questionnaires`}
      backLabel={c.questionnaires.title}
      actions={
        canOpen && published && code ? (
          <OpenDraftButton code={code} locale={locale} copyOnly={copyOnly} toolbar />
        ) : null
      }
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