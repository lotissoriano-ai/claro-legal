import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { OpenDraftButton } from "@/components/admin/OpenDraftButton";
import { StatusPill } from "@/components/admin/StatusPill";
import { languageOf, textOf } from "@/components/admin/questionnaireText";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminConsoleRole,
  adminNavigation,
  loadAdminMe,
  loadQuestionnaires,
  type AdminQuestionnaire,
} from "@/lib/admin";
import Link from "next/link";

const PAGE_SIZE = 20;

function formatWhen(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function questionnaireRows(questionnaires: AdminQuestionnaire[], q: string, language: ReturnType<typeof languageOf>) {
  return questionnaires.filter((questionnaire) => {
    const title = textOf(questionnaire.title, language, questionnaire.code);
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
  const query = await searchParams;
  const typed = readQuery(query.q);
  const q = typed.toLowerCase();
  const offset = pageOffset(query.offset);
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadQuestionnaires()]);
  const permissions = me.ok ? me.data.permissions : [];
  const canOpenDraft = permissions.includes("questionnaire.draft") || permissions.includes("questionnaire.copy_edit");
  const copyOnly = !permissions.includes("questionnaire.draft") && permissions.includes("questionnaire.copy_edit");
  const path = `/${locale}/admin/questionnaires`;
  const language = languageOf(locale);
  const rows = result.ok ? questionnaireRows(result.data.questionnaires, q, language) : [];
  const visible = rows.slice(offset, offset + PAGE_SIZE);

  return (
    <DashboardShell
      title="Questionnaires"
      subtitle="Each row is one questionnaire code. Live version is what new cases can bind to; open a draft to change questions, then publish."
      role={adminConsoleRole(me.ok ? me.data : null, locale)}
      nav={nav}
    >
      <ListToolbar path={path} query={typed} placeholder="Name or code" />
      <Panel title="Questionnaires" action={result.ok ? <span className="audit-count">{rows.length}</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : visible.length === 0 ? (
          <p className="audit-empty">{q ? "No questionnaires match this search." : "No questionnaires are configured."}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Questionnaire</th>
                  <th scope="col">Live</th>
                  <th scope="col">Draft</th>
                  <th scope="col">Type</th>
                  <th scope="col"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((questionnaire) => {
                  const title = textOf(questionnaire.title, language, questionnaire.code);
                  const draft = questionnaire.open_draft;
                  const live = questionnaire.live_version;
                  const draftBehind =
                    draft && live !== null && draft.base_version < live
                      ? ` (based on v${draft.base_version}; live is v${live})`
                      : "";
                  return (
                    <tr key={questionnaire.code}>
                      <td>
                        <span className="audit-action">{title}</span>
                        <span className="admin-sub">
                          Code: <code>{questionnaire.code}</code>
                        </span>
                        {questionnaire.retired_version_count > 0 ? (
                          <span className="admin-sub">{questionnaire.retired_version_count} older retired version(s)</span>
                        ) : null}
                      </td>
                      <td>
                        {live !== null ? (
                          <>
                            <StatusPill value="published" />
                            <span className="admin-sub">
                              Version {live}
                              {questionnaire.live_published_at
                                ? ` · published ${formatWhen(questionnaire.live_published_at)}`
                                : null}
                            </span>
                            {!questionnaire.synthetic && questionnaire.live_customer_approvals > 0 ? (
                              <span className="admin-sub">
                                Approved for customers ({questionnaire.live_customer_approvals})
                              </span>
                            ) : questionnaire.synthetic ? (
                              <span className="admin-sub">Synthetic test pack (no customer approval)</span>
                            ) : (
                              <span className="admin-sub">Not customer-approved yet</span>
                            )}
                            {questionnaire.live_version_id && permissions.includes("questionnaire.view") ? (
                              <Link
                                className="admin-link admin-sub"
                                href={`/${locale}/admin/questionnaires/versions/${questionnaire.live_version_id}`}
                              >
                                View live version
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
                              Open{draftBehind} · revision {draft.revision}
                            </span>
                            <Link
                              className="admin-link admin-sub"
                              href={`/${locale}/admin/questionnaires/drafts/${draft.draft_id}`}
                            >
                              Continue draft
                            </Link>
                          </>
                        ) : (
                          <span className="admin-sub">No open draft</span>
                        )}
                      </td>
                      <td>
                        {questionnaire.synthetic ? (
                          <span className="admin-sub">Synthetic / QA</span>
                        ) : (
                          <span className="admin-sub">Production content</span>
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
                              buttonLabel={draft ? "Open draft" : "Edit questions"}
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