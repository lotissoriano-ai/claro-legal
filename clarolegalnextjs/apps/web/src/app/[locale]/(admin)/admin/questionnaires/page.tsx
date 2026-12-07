import { ListToolbar } from "@/components/admin/ListToolbar";
import { readQuery } from "@/components/admin/listQuery";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { OpenDraftButton } from "@/components/admin/OpenDraftButton";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminConsoleRole,
  adminNavigation,
  loadAdminMe,
  loadQuestionnaires,
  type AdminQuestionnaire,
} from "@/lib/admin";
import Link from "next/link";
import {
  adminCopyForRoute,
  adminListChrome,
  questionnaireAdminLanguageOf,
  questionnaireAdminTextOf,
} from "@/modules/m4-locale";

const PAGE_SIZE = 20;

function formatWhen(iso: string | null, locale: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const lang = locale === "es" ? "es" : "en";
  return date.toLocaleString(lang, { dateStyle: "medium", timeStyle: "short" });
}

function questionnaireRows(
  questionnaires: AdminQuestionnaire[],
  q: string,
  language: ReturnType<typeof questionnaireAdminLanguageOf>,
) {
  return questionnaires.filter((questionnaire) => {
    const title = questionnaireAdminTextOf(questionnaire.title, language, questionnaire.code);
    return !q || `${title} ${questionnaire.code}`.toLowerCase().includes(q);
  });
}

export default async function AdminQuestionnairesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string }>;
}) {
  const { locale } = await params;
  const { copy: c, toolbar } = adminListChrome(locale);
  const qn = c.questionnaires;
  const query = await searchParams;
  const typed = readQuery(query.q);
  const q = typed.toLowerCase();
  const offset = pageOffset(query.offset);
  const language = questionnaireAdminLanguageOf(locale);
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadQuestionnaires()]);
  const permissions = me.ok ? me.data.permissions : [];
  const canOpenDraft = permissions.includes("questionnaire.draft") || permissions.includes("questionnaire.copy_edit");
  const copyOnly = !permissions.includes("questionnaire.draft") && permissions.includes("questionnaire.copy_edit");
  const path = `/${locale}/admin/questionnaires`;
  const rows = result.ok ? questionnaireRows(result.data.questionnaires, q, language) : [];
  const visible = rows.slice(offset, offset + PAGE_SIZE);

  return (
    <DashboardShell
      title={qn.title}
      subtitle={qn.hubSubtitle}
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <ListToolbar path={path} query={typed} placeholder={c.list.searchNameCode} toolbar={toolbar} />
      <Panel title={qn.hubPanelTitle} action={result.ok ? <span className="audit-count">{rows.length}</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : visible.length === 0 ? (
          <p className="audit-empty">{q ? qn.emptySearchHub : qn.empty}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{qn.colQuestionnaire}</th>
                  <th scope="col">{qn.colLive}</th>
                  <th scope="col">{qn.colDraft}</th>
                  <th scope="col">{qn.colType}</th>
                  <th scope="col">
                    <span className="sr-only">{qn.srOpen}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visible.map((questionnaire) => {
                  const title = questionnaireAdminTextOf(questionnaire.title, language, questionnaire.code);
                  const draft = questionnaire.open_draft;
                  const live = questionnaire.live_version;
                  const draftBehind =
                    draft && live != null && draft.base_version < live
                      ? qn.draftBehind(draft.base_version, live)
                      : "";
                  return (
                    <tr key={questionnaire.code}>
                      <td>
                        <span className="audit-action">{title}</span>
                        <span className="admin-sub">
                          {qn.codePrefix} <code>{questionnaire.code}</code>
                        </span>
                        {(questionnaire.retired_version_count ?? 0) > 0 ? (
                          <span className="admin-sub">{qn.retiredVersions(questionnaire.retired_version_count ?? 0)}</span>
                        ) : null}
                      </td>
                      <td>
                        {live != null ? (
                          <>
                            <StatusPill value="published" />
                            <span className="admin-sub">
                              {qn.liveVersion(live)}
                              {questionnaire.live_published_at
                                ? qn.publishedAt(formatWhen(questionnaire.live_published_at, locale))
                                : null}
                            </span>
                            {!questionnaire.synthetic && (questionnaire.live_customer_approvals ?? 0) > 0 ? (
                              <span className="admin-sub">
                                {qn.customerApproved(questionnaire.live_customer_approvals ?? 0)}
                              </span>
                            ) : questionnaire.synthetic ? (
                              <span className="admin-sub">{qn.syntheticNoApproval}</span>
                            ) : (
                              <span className="admin-sub">{qn.notCustomerApproved}</span>
                            )}
                            {questionnaire.live_version_id && permissions.includes("questionnaire.view") ? (
                              <Link
                                className="admin-link admin-sub"
                                href={`/${locale}/admin/questionnaires/versions/${questionnaire.live_version_id}`}
                              >
                                {qn.viewLiveVersion}
                              </Link>
                            ) : null}
                          </>
                        ) : (
                          <StatusPill value="draft" />
                        )}
                      </td>
                      <td>
                        {draft ? (
                          <>
                            <StatusPill value="draft" />
                            <span className="admin-sub">
                              {qn.draftStatusOpen}
                              {draftBehind}
                              {draft.revision != null ? qn.draftRevision(draft.revision) : null}
                            </span>
                            <Link
                              className="admin-link admin-sub"
                              href={`/${locale}/admin/questionnaires/drafts/${draft.draft_id}`}
                            >
                              {qn.continueDraft}
                            </Link>
                          </>
                        ) : (
                          <span className="admin-sub">{qn.noOpenDraft}</span>
                        )}
                      </td>
                      <td>
                        {questionnaire.synthetic ? (
                          <span className="admin-sub">{qn.contentSynthetic}</span>
                        ) : (
                          <span className="admin-sub">{qn.contentProduction}</span>
                        )}
                      </td>
                      <td>
                        <div className="row-actions">
                          {canOpenDraft ? (
                            <OpenDraftButton
                              code={questionnaire.code}
                              locale={locale}
                              copyOnly={copyOnly}
                              toolbar
                              buttonLabel={draft ? qn.actionOpenDraft : qn.actionEditQuestions}
                            />
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {result.ok ? <Pager path={path} pages keep={{ q }} offset={offset} limit={PAGE_SIZE} total={rows.length} /> : null}
      </Panel>
    </DashboardShell>
  );
}