import Link from "next/link";
import { ActivateQuestionnaire } from "@/components/admin/ActivateQuestionnaire";
import { ListToolbar, readQuery } from "@/components/admin/ListToolbar";
import { Pager, pageOffset } from "@/components/admin/Pager";
import { StatusPill } from "@/components/admin/StatusPill";
import { DashboardShell, Panel } from "@/components/dashboard/DashboardShell";
import {
  adminConsoleRole,
  adminNavigation,
  loadAdminMatters,
  loadAdminMe,
  loadMatterQuestionnaireBindings,
  loadQuestionnaires,
} from "@/lib/admin";
import { placeName } from "@/lib/matters";

const STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "in_progress", label: "In progress" },
  { value: "review_ready", label: "Ready for review" },
  { value: "generating", label: "Generating" },
  { value: "complete", label: "Complete" },
];

export default async function AdminMattersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string; owner?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const q = readQuery(query.q);
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const owner = query.owner === "individual" || query.owner === "firm" ? query.owner : "";
  const offset = pageOffset(query.offset);
  const [nav, me, result, questionnaires] = await Promise.all([
    adminNavigation(locale),
    loadAdminMe(),
    loadAdminMatters(offset, q, status, owner),
    loadQuestionnaires(),
  ]);
  const path = `/${locale}/admin/matters`;
  const matters = result.ok ? result.data.matters : [];
  const canActivate = me.ok && me.data.permissions.includes("questionnaire.publish");
  const published = questionnaires.ok
    ? questionnaires.data.questionnaires.flatMap((questionnaire) =>
        questionnaire.versions
          .filter((version) => version.status === "published")
          .map((version) => ({ ...version, synthetic: questionnaire.synthetic })),
      )[0]
    : undefined;
  const bindings =
    canActivate && published && matters.length > 0
      ? await loadMatterQuestionnaireBindings(matters.map((matter) => matter.id))
      : null;

  return (
    <DashboardShell title="Cases" subtitle="Every case on the platform, across individual clients and law firms." role={adminConsoleRole(me.ok ? me.data : null)} nav={nav}>
      <ListToolbar
        path={path}
        query={q}
        filter={status}
        filters={STATUSES}
        placeholder="Client, firm, or email"
        extraFilters={[
          {
            name: "owner",
            label: "Handled by",
            value: owner,
            options: [
              { value: "individual", label: "Individual client" },
              { value: "firm", label: "Law firm client" },
            ],
          },
        ]}
      />
      <Panel title="All cases" action={result.ok ? <span className="audit-count">{result.data.total} cases</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : matters.length === 0 ? (
          <p className="audit-empty">{q || status ? "No cases match this search." : "No cases yet."}</p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Client</th>
                  <th scope="col">Place</th>
                  <th scope="col">Package</th>
                  <th scope="col">Handled by</th>
                  <th scope="col">Status</th>
                  {canActivate && published ? <th scope="col">Questionnaire</th> : null}
                </tr>
              </thead>
              <tbody>
                {matters.map((matter) => (
                  <tr key={matter.id}>
                    <td>
                      <Link className="admin-link" href={`/${locale}/admin/matters/${matter.id}`}>
                        {matter.client_name?.trim() || "Client"}
                      </Link>
                    </td>
                    <td>{placeName(matter.jurisdiction_code)}</td>
                    <td>{matter.package_name}</td>
                    <td>{matter.firm_name ?? matter.owner_email ?? "Unassigned"}</td>
                    <td>
                      <StatusPill value={matter.status} />
                    </td>
                    {canActivate && published ? (
                      <td>
                        <ActivateQuestionnaire
                          matterId={matter.id}
                          clientName={matter.client_name?.trim() || "this case"}
                          versionId={published.version_id}
                          versionNumber={published.version}
                          synthetic={published.synthetic}
                          binding={bindings?.ok ? bindings.map.get(matter.id) ?? null : undefined}
                        />
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {result.ok ? (
          <Pager path={path} pages keep={{ q, status, owner }} offset={result.data.offset} limit={result.data.limit} total={result.data.total} />
        ) : null}
      </Panel>
    </DashboardShell>
  );
}
