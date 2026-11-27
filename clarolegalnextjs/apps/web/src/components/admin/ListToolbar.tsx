import { ADMIN_DEFAULT_TOOLBAR, type AdminToolbarLabels } from "@/modules/m4-locale";

export type ListFilter = { value: string; label: string };

export type ListToolbarLabels = AdminToolbarLabels;

export function readQuery(value: string | string[] | undefined, max = 80) {
  const raw = Array.isArray(value) ? value[0] : value;
  return (raw ?? "").replace(/[\u0000-\u001f]/g, "").trim().slice(0, max);
}

export function ListToolbar({
  path,
  query,
  placeholder,
  filters,
  filterName = "status",
  filter,
  filterLabel,
  extraFilters,
  preserveParams,
  toolbar = ADMIN_DEFAULT_TOOLBAR,
}: {
  path: string;
  query: string;
  placeholder: string;
  filters?: ListFilter[];
  filterName?: string;
  filter?: string;
  filterLabel?: string;
  extraFilters?: { name: string; label: string; value: string; options: ListFilter[] }[];
  preserveParams?: { name: string; value: string }[];
  toolbar?: ListToolbarLabels;
}) {
  const statusLabel = filterLabel ?? toolbar.statusLabel;
  const active = Boolean(query || filter || extraFilters?.some((item) => item.value));
  return (
    <form className="audit-toolbar" action={path} method="get">
      {preserveParams?.map((item) => (
        <input key={item.name} type="hidden" name={item.name} value={item.value} />
      ))}
      <label className="audit-search-label" htmlFor="list-q">
        {toolbar.searchLabel}
      </label>
      <input
        id="list-q"
        className="audit-search"
        name="q"
        type="search"
        defaultValue={query}
        maxLength={80}
        placeholder={placeholder}
      />
      {filters ? (
        <select className="audit-filter" name={filterName} defaultValue={filter ?? ""} aria-label={statusLabel}>
          <option value="">{toolbar.all}</option>
          {filters.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      ) : null}
      {extraFilters?.map((group) => (
        <select
          key={group.name}
          className="audit-filter"
          name={group.name}
          defaultValue={group.value}
          aria-label={group.label}
        >
          <option value="">
            {toolbar.all} {group.label.toLowerCase()}
          </option>
          {group.options.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      ))}
      <button className="btn btn--primary" type="submit">
        {toolbar.submit}
      </button>
      {active ? (
        <a className="audit-clear" href={path}>
          {toolbar.clear}
        </a>
      ) : null}
    </form>
  );
}
