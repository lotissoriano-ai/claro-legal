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
  loadAdminMattersByQuestionnaireTab,
  loadAdminMe,
  loadQuestionnaires,
} from "@/lib/admin";
import { placeName } from "@/lib/matters";
import { adminListChrome, adminMatterStatusFilters } from "@/modules/m4-locale";

function mattersPath(base: string, qnaire: "activated" | "pending", q: string, status: string, owner: string) {
  const params = new URLSearchParams();
  params.set("qnaire", qnaire);
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  if (owner) params.set("owner", owner);
  return `${base}?${params.toString()}`;
}

export default async function AdminMattersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ offset?: string; q?: string; status?: string; owner?: string; qnaire?: string }>;
}) {
  const { locale } = await params;
  const { language: lang, copy: c, toolbar, pager } = adminListChrome(locale);
  const STATUSES = adminMatterStatusFilters(lang);
  const query = await searchParams;
  const q = readQuery(query.q);
  const status = STATUSES.some((item) => item.value === readQuery(query.status, 20)) ? readQuery(query.status, 20) : "";
  const owner = query.owner === "individual" || query.owner === "firm" ? query.owner : "";
  const offset = pageOffset(query.offset);
  const path = `/${locale}/admin/matters`;

  const [nav, me, questionnaires] = await Promise.all([adminNavigation(locale), loadAdminMe(), loadQuestionnaires()]);
  const canActivate = me.ok && me.data.permissions.includes("questionnaire.publish");
  const published = questionnaires.ok
    ? questionnaires.data.questionnaires.flatMap((questionnaire) =>
        (questionnaire.versions ?? [])
          .filter((version) => version.status === "published")
          .map((version) => ({ ...version, synthetic: questionnaire.synthetic })),
      )[0]
    : undefined;
  const useQuestionnaireTabs = Boolean(canActivate && published);
  const qnaireTab: "activated" | "pending" = query.qnaire === "activated" ? "activated" : "pending";

  const loaded = useQuestionnaireTabs
    ? await loadAdminMattersByQuestionnaireTab(offset, q, status, owner, qnaireTab)
    : null;
  const plain = loaded ? null : await loadAdminMatters(offset, q, status, owner);
  const result = loaded
    ? loaded.ok
      ? { ok: true as const, data: loaded.data }
      : { ok: false as const, message: loaded.message }
    : plain!;
  const bindings = loaded?.ok ? loaded.bindings : null;
  const matters = result.ok ? result.data.matters : [];

  const preserveParams = [
    ...(useQuestionnaireTabs ? [{ name: "qnaire", value: qnaireTab }] : []),
    ...(status ? [{ name: "status", value: status }] : []),
    ...(owner ? [{ name: "owner", value: owner }] : []),
  ];

  return (
    <DashboardShell title={c.cases.title} subtitle={c.cases.subtitle} role={adminConsoleRole(me.ok ? me.data : null, locale)} nav={nav}>
      {useQuestionnaireTabs ? (
        <div className="audit-toolbar" style={{ marginBottom: "0.75rem", gap: "0.5rem", display: "flex" }}>
          <Link
            className={qnaireTab === "pending" ? "btn btn--primary btn--small" : "btn btn--small"}
            href={mattersPath(path, "pending", q, status, owner)}
            aria-current={qnaireTab === "pending" ? "page" : undefined}
          >
            {c.cases.tabQuestionnaireNotActivated}
          </Link>
          <Link
            className={qnaireTab === "activated" ? "btn btn--primary btn--small" : "btn btn--small"}
            href={mattersPath(path, "activated", q, status, owner)}
            aria-current={qnaireTab === "activated" ? "page" : undefined}
          >
            {c.cases.tabQuestionnaireActivated}
          </Link>
        </div>
      ) : null}
      <ListToolbar
        path={path}
        query={q}
        filter={status}
        filters={[...STATUSES]}
        placeholder={c.cases.searchPlaceholder}
        toolbar={toolbar}
        preserveParams={preserveParams}
        extraFilters={[
          {
            name: "owner",
            label: c.cases.ownerFilterLabel,
            value: owner,
            options: [
              { value: "individual", label: c.cases.ownerIndividual },
              { value: "firm", label: c.cases.ownerFirm },
            ],
          },
        ]}
      />
      <Panel title={c.cases.listPanel} action={result.ok ? <span className="audit-count">{c.cases.casesCount(result.data.total)}</span> : undefined}>
        {!result.ok ? (
          <p className="audit-empty">{result.message}</p>
        ) : matters.length === 0 ? (
          <p className="audit-empty">
            {q || status || owner
              ? c.cases.emptySearch
              : useQuestionnaireTabs && qnaireTab === "activated"
                ? c.cases.emptyQuestionnaireActivated
                : useQuestionnaireTabs && qnaireTab === "pending"
                  ? c.cases.emptyQuestionnaireNotActivated
                  : c.cases.empty}
          </p>
        ) : (
          <div className="audit-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">{c.cases.colClient}</th>
                  <th scope="col">{c.cases.colPlace}</th>
                  <th scope="col">{c.cases.colPackage}</th>
                  <th scope="col">{c.cases.colOwnerType}</th>
                  <th scope="col">{c.cases.colPortalAccount}</th>
                  <th scope="col">{c.cases.colLawFirm}</th>
                  <th scope="col">{c.cases.colStatus}</th>
                  {canActivate && published ? <th scope="col">{c.cases.colQuestionnaire}</th> : null}
                </tr>
              </thead>
              <tbody>
                {matters.map((matter) => (
                  <tr key={matter.id}>
                    <td>
                      <Link className="admin-link" href={`/${locale}/admin/matters/${matter.id}`}>
                        {matter.client_name?.trim() || c.common.client}
                      </Link>
                    </td>
                    <td>{placeName(matter.jurisdiction_code)}</td>
                    <td>{matter.package_name}</td>
                    <td>
                      {matter.owner_kind === "firm"
                        ? c.cases.ownerFirm
                        : matter.owner_kind === "individual"
                          ? c.cases.ownerIndividual
                          : c.common.unassigned}
                    </td>
                    <td>{matter.handler_email ?? matter.owner_email ?? c.common.unassigned}</td>
                    <td>{matter.owner_kind === "firm" ? (matter.firm_name ?? c.common.unassigned) : "—"}</td>
                    <td>
                      <StatusPill value={matter.status} locale={locale} />
                    </td>
                    {canActivate && published ? (
                      <td>
                        <ActivateQuestionnaire
                          matterId={matter.id}
                          clientName={matter.client_name?.trim() || c.common.thisCase}
                          versionId={published.version_id}
                          versionNumber={published.version}
                          synthetic={published.synthetic}
                          binding={bindings?.get(matter.id) ?? undefined}
                          locale={locale}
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
          <Pager
            path={path}
            pages
            keep={{ q, status, owner, ...(useQuestionnaireTabs ? { qnaire: qnaireTab } : {}) }}
            offset={result.data.offset}
            limit={result.data.limit}
            total={result.data.total}
            pager={pager}
          />
        ) : null}
      </Panel>
    </DashboardShell>
  );
}