import Link from "next/link";
import { StatusPill } from "@/components/admin/StatusPill";
import { caseKindLabel } from "@/modules/m4-locale/copy/matterDisplay";
import { customerPortalCopy } from "@/modules/m4-locale/copy/customerPortal";
import { clientLabel, placeName, type ClientMatter } from "@/lib/matters";
import { languageOf } from "@/lib/locale";

export function MatterTable({
  matters,
  hrefFor,
  empty,
  lead,
  locale,
}: {
  matters: ClientMatter[];
  hrefFor: (matter: ClientMatter) => string;
  empty: string;
  lead: "client" | "matter";
  locale: string;
}) {
  const lang = languageOf(locale);
  const t = customerPortalCopy(lang).table;
  if (matters.length === 0) {
    return <p className="audit-empty">{empty}</p>;
  }
  return (
    <div className="audit-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th scope="col">{lead === "client" ? t.client : t.matter}</th>
            <th scope="col">{lead === "client" ? t.matter : t.nameOnCase}</th>
            <th scope="col">{t.place}</th>
            <th scope="col">{t.package}</th>
            <th scope="col">{t.status}</th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          {matters.map((matter) => {
            const name = matter.client_name?.trim();
            const href = hrefFor(matter);
            return (
              <tr key={matter.id}>
                <td className="audit-action">
                  {lead === "client" ? clientLabel(matter) : caseKindLabel(matter.matter_type_code, lang)}
                </td>
                <td>
                  {lead === "client"
                    ? caseKindLabel(matter.matter_type_code, lang)
                    : name || "—"}
                </td>
                <td>{placeName(matter.jurisdiction_code)}</td>
                <td>{matter.package_name}</td>
                <td>
                  <StatusPill value={matter.status} locale={locale} percent={matter.progress_percent} />
                </td>
                <td>
                  <Link className="admin-link matter-row-open" href={href}>
                    {t.open}
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}