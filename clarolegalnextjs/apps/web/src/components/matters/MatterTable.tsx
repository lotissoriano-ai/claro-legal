import Link from "next/link";
import { StatusPill } from "@/components/admin/StatusPill";
import { caseKind, clientLabel, placeName, type ClientMatter } from "@/lib/matters";

export function MatterTable({
  matters,
  hrefFor,
  empty,
  lead,
}: {
  matters: ClientMatter[];
  hrefFor: (matter: ClientMatter) => string;
  empty: string;
  lead: "client" | "matter";
}) {
  if (matters.length === 0) {
    return <p className="audit-empty">{empty}</p>;
  }
  return (
    <div className="audit-scroll">
      <table className="admin-table">
        <thead>
          <tr>
            <th scope="col">{lead === "client" ? "Client" : "Matter"}</th>
            <th scope="col">{lead === "client" ? "Matter" : "Name on the case"}</th>
            <th scope="col">Place</th>
            <th scope="col">Package</th>
            <th scope="col">Status</th>
            <th scope="col"></th>
          </tr>
        </thead>
        <tbody>
          {matters.map((matter) => {
            const name = matter.client_name?.trim();
            return (
              <tr key={matter.id}>
                <td className="audit-action">{lead === "client" ? clientLabel(matter) : caseKind(matter)}</td>
                <td>{lead === "client" ? caseKind(matter) : name || "—"}</td>
                <td>{placeName(matter.jurisdiction_code)}</td>
                <td>{matter.package_name}</td>
                <td>
                  <StatusPill value={matter.status} />
                </td>
                <td>
                  <Link className="admin-link" href={hrefFor(matter)}>
                    Open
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
