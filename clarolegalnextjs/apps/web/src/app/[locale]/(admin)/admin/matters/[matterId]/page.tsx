import { ActivateQuestionnaire } from "@/components/admin/ActivateQuestionnaire";
import { AnswerReview } from "@/components/admin/AnswerReview";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminConsoleRole,
  adminNavigation,
  loadAdminMatter,
  loadAdminMe,
  loadMatterQuestionnaireBindings,
  loadQuestionnaires,
} from "@/lib/admin";

export default async function AdminMatterPage({
  params,
}: {
  params: Promise<{ locale: string; matterId: string }>;
}) {
  const { locale, matterId } = await params;
  const [nav, me, result, questionnaires] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminMatter(matterId),
    loadQuestionnaires(),
  ]);
  const permissions = me.ok ? me.data.permissions : [];
  const published = questionnaires.ok
    ? questionnaires.data.questionnaires.flatMap((questionnaire) =>
        questionnaire.versions
          .filter((version) => version.status === "published")
          .map((version) => ({ ...version, synthetic: questionnaire.synthetic })),
      )[0]
    : undefined;
  const canActivate = permissions.includes("questionnaire.publish");
  const bindings =
    canActivate && published && result.ok ? await loadMatterQuestionnaireBindings([result.data.id]) : null;

  return (
    <DashboardShell title="Case" subtitle="Progress and answers. Sensitive answers stay hidden until revealed." role={adminConsoleRole(me.ok ? me.data : null)} nav={nav}>
      {result.ok ? (
        <>
          <Panel title={result.data.client_name?.trim() || "Client"}>
            <p className="timeline-meta">
              {result.data.jurisdiction_code} · {result.data.matter_type_code} · {result.data.status}
              {" · "}
              {result.data.firm_name ?? result.data.owner_email ?? "Unassigned"}
            </p>
          </Panel>
          {canActivate && published ? (
            <Panel title="Questionnaire">
              <ActivateQuestionnaire
                matterId={result.data.id}
                clientName={result.data.client_name?.trim() || "this case"}
                versionId={published.version_id}
                versionNumber={published.version}
                synthetic={published.synthetic}
                binding={bindings?.ok ? bindings.map.get(result.data.id) ?? null : undefined}
              />
            </Panel>
          ) : null}
          <Panel title="Answers">
            <AnswerReview
              matterId={result.data.id}
              locale={locale}
              canView={permissions.includes("answers.view")}
              canReveal={permissions.includes("answers.reveal")}
            />
          </Panel>
        </>
      ) : (
        <Panel title="Case">
          <p className="timeline-meta">{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}
