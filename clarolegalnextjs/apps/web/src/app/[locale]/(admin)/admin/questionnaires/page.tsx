import Link from "next/link";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { languageOf, textOf } from "@/components/admin/questionnaireText";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import { adminConsoleRole, adminNavigation, loadAdminMe, loadQuestionnaires, type QuestionnaireVersionSummary } from "@/lib/admin";

const STATUSES = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft" },
  { value: "retired", label: "Retired" },
];

const PAGE_SIZE = 10;

type Row = {
  code: string;
  title: string;
  synthetic: boolean;
  version: QuestionnaireVersionSummary;
};

export default async function AdminQuestionnairesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const typed = readQuery(query.q);
  const q = typed.toLowerCase();
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const offset = pageOffset(query.offset);
  const [nav, me, result] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadQuestionnaires()]);
  const path = `/${locale}/admin/questionnaires`;
  const language = languageOf(locale);
  const rows: Row[] = result.ok
    ? result.data.questionnaires.flatMap((questionnaire) => {
        const title = textOf(questionnaire.title, language, questionnaire.code);
        return questionnaire.versions
          .filter((version) => !status || version.status === status)
          .filter((version) => {
            if (!q) return true;
            return `${title} ${questionnaire.code} ${version.version}`.toLowerCase().includes(q);
          })
          .map((version) => ({ code: questionnaire.code, title, synthetic: questionnaire.synthetic, version }));
      })
    : [];
  const visible = rows.slice(offset, offset + PAGE_SIZE);

  return (
    <DashboardShell
      title="Questionnaires"
      subtitle="Open a version to read the questions. Changes are made in a draft, then published as the next version."
      role={adminConsoleRole(me.ok ? me.data : null)}
      nav={nav}
    >
      <ListToolbar path={path} query={typed} filter={status} filters={STATUSES} placeholder="Name or code" />
      <Panel title="Versions" action={result.ok ? <span className="audit-count">{rows.length} versions</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : visible.length === 0 ? (
          <p className="audit-empty">{q || status ? "No versions match this search." : "No questionnaires are configured."}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Questionnaire</th>
                  <th scope="col">Version</th>
                  <th scope="col">Content</th>
                  <th scope="col">Published</th>
                  <th scope="col">Customers</th>
                  <th scope="col">Status</th>
                  <th scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.version.version_id}>
                    <td>
                      <span className="audit-action">{row.title}</span>
                    </td>
                    <td>{row.version.version}</td>
                    <td>{row.synthetic ? "Synthetic sample" : "Live"}</td>
                    <td>
                      {row.version.published_at
                        ? new Date(row.version.published_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
                        : "—"}
                    </td>
                    <td>{row.version.customer_approvals === 0 ? "Not approved" : `${row.version.customer_approvals} approved`}</td>
                    <td>
                      <StatusPill value={row.version.status} />
                    </td>
                    <td>
                      <Link className="admin-link" href={`/${locale}/admin/questionnaires/versions/${row.version.version_id}`}>
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {result.ok ? <Pager path={path} pages keep={{ q, status }} offset={offset} limit={PAGE_SIZE} total={rows.length} /> : null}
      </Panel>
    </DashboardShell>
  );
}
