import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaireDraft } from "@/lib/admin";
import { DraftEditor } from "@/components/admin/DraftEditor";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";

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
      title={copyOnly ? "Edit question copy" : "Edit draft"}
      subtitle={
        copyOnly
          ? canPublish
            ? "Change English and Spanish labels and help, then publish so new cases see the wording. Cases that already started keep their version."
            : "You can change English and Spanish labels and help on open drafts. Someone with publish permission must publish before clients see changes."
          : "Read the questions by section. Publishing makes the next version for new cases. A case that already started keeps its version."
      }
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={await adminNavigation(locale)}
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
