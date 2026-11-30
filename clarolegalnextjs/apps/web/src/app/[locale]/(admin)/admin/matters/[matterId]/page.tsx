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
import { adminCopyForRoute } from "@/modules/m4-locale";

export default async function AdminMatterPage({
  params,
}: {
  params: Promise<{ locale: string; matterId: string }>;
}) {
  const { locale, matterId } = await params;
  const c = adminCopyForRoute(locale);
  const [nav, me, result, questionnaires] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminMatter(matterId),
    loadQuestionnaires(),
  ]);
  const permissions = me.ok ? me.data.permissions : [];
  const published = questionnaires.ok
    ? questionnaires.data.questionnaires.flatMap((questionnaire) =>
        (questionnaire.versions ?? [])
          .filter((version) => version.status === "published")
          .map((version) => ({ ...version, synthetic: questionnaire.synthetic })),
      )[0]
    : undefined;
  const canActivate = permissions.includes("questionnaire.publish");
  const bindings =
    canActivate && published && result.ok ? await loadMatterQuestionnaireBindings([result.data.id]) : null;

  return (
    <DashboardShell title={c.caseDetail.title} subtitle={c.caseDetail.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      {result.ok ? (
        <>
          <Panel title={result.data.client_name?.trim() || c.common.client}>
            <p className="timeline-meta">
              {result.data.jurisdiction_code} · {result.data.matter_type_code} · {result.data.status}
              {" · "}
              {result.data.owner_kind === "firm"
                ? c.cases.ownerFirm
                : result.data.owner_kind === "individual"
                  ? c.cases.ownerIndividual
                  : c.common.unassigned}
              {" · "}
              {result.data.handler_email ?? result.data.owner_email ?? c.common.unassigned}
              {result.data.owner_kind === "firm" && result.data.firm_name ? ` · ${result.data.firm_name}` : null}
            </p>
          </Panel>
          {canActivate && published ? (
            <Panel title={c.caseDetail.questionnairePanel}>
              <ActivateQuestionnaire
                matterId={result.data.id}
                clientName={result.data.client_name?.trim() || c.common.thisCase}
                versionId={published.version_id}
                versionNumber={published.version}
                synthetic={published.synthetic}
                binding={bindings?.ok ? bindings.map.get(result.data.id) ?? null : undefined}
                locale={locale}
              />
            </Panel>
          ) : null}
          <Panel title={c.caseDetail.answersPanel}>
            <AnswerReview
              matterId={result.data.id}
              locale={locale}
              canView={permissions.includes("answers.view")}
              canReveal={permissions.includes("answers.reveal")}
            />
          </Panel>
        </>
      ) : (
        <Panel title={c.caseDetail.casePanelFallback}>
          <p className="timeline-meta">{result.message}</p>
        </Panel>
      )}
    </DashboardShell>
  );
}
