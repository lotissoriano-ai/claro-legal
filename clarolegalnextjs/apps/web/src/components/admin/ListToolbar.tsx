export type ListFilter = { value: string; label: string };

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
  filterLabel = "Status",
  extraFilters,
}: {
  path: string;
  query: string;
  placeholder: string;
  filters?: ListFilter[];
  filterName?: string;
  filter?: string;
  filterLabel?: string;
  extraFilters?: { name: string; label: string; value: string; options: ListFilter[] }[];
}) {
  const active = Boolean(query || filter || extraFilters?.some((item) => item.value));
  return (
    <form className="audit-toolbar" action={path} method="get">
      <label className="audit-search-label" htmlFor="list-q">
        Search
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
        <select className="audit-filter" name={filterName} defaultValue={filter ?? ""} aria-label={filterLabel}>
          <option value="">All</option>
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
          <option value="">All {group.label.toLowerCase()}</option>
          {group.options.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      ))}
      <button className="btn btn--primary" type="submit">
        Search
      </button>
      {active ? (
        <a className="audit-clear" href={path}>
          Clear
        </a>
      ) : null}
    </form>
  );
}
