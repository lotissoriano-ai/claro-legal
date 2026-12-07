"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ADMIN_DEFAULT_TOOLBAR, type AdminToolbarLabels } from "@/modules/m4-locale";
import { urlFromAdminFilterForm } from "@/components/admin/adminFilterNavigate";

export type ListToolbarLabels = AdminToolbarLabels;

type ListFilter = { value: string; label: string };

const SEARCH_DEBOUNCE_MS = 450;

export function ListToolbar({
  path,
  query,
  placeholder,
  filters,
  filterName = "status",
  filter,
  filterLabel,
  extraFilters,
  extraFields,
  preserveParams,
  toolbar = ADMIN_DEFAULT_TOOLBAR,
  liveFilters = false,
}: {
  path: string;
  query: string;
  placeholder: string;
  filters?: ListFilter[];
  filterName?: string;
  filter?: string;
  filterLabel?: string;
  extraFilters?: { name: string; label: string; value: string; options: ListFilter[] }[];
  extraFields?: { name: string; label: string; value: string; placeholder?: string; maxLength?: number }[];
  preserveParams?: { name: string; value: string }[];
  toolbar?: ListToolbarLabels;
  /** Debounced search + immediate dropdown apply (analytics / cases). */
  liveFilters?: boolean;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [searchDraft, setSearchDraft] = useState(query);
  const statusLabel = filterLabel ?? toolbar.statusLabel;
  const active = Boolean(
    query || filter || extraFilters?.some((item) => item.value) || extraFields?.some((item) => item.value),
  );

  useEffect(() => {
    setSearchDraft(query);
  }, [query]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  function applyFilters() {
    if (!formRef.current) {
      return;
    }
    router.push(urlFromAdminFilterForm(path, formRef.current));
  }

  function onSearchChange(value: string) {
    setSearchDraft(value);
    if (!liveFilters) {
      return;
    }
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      applyFilters();
    }, SEARCH_DEBOUNCE_MS);
  }

  function onSelectChange() {
    if (liveFilters) {
      applyFilters();
    }
  }

  function onSubmit(event: React.FormEvent) {
    if (liveFilters) {
      event.preventDefault();
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      applyFilters();
    }
  }

  return (
    <form
      ref={formRef}
      className="audit-toolbar"
      action={path}
      method="get"
      onSubmit={onSubmit}
    >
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
        value={liveFilters ? searchDraft : undefined}
        defaultValue={liveFilters ? undefined : query}
        onChange={liveFilters ? (event) => onSearchChange(event.target.value) : undefined}
        maxLength={80}
        placeholder={placeholder}
        autoComplete="off"
      />
      {filters ? (
        <select
          className="audit-filter"
          name={filterName}
          defaultValue={filter ?? ""}
          aria-label={statusLabel}
          onChange={onSelectChange}
        >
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
          onChange={onSelectChange}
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
      {extraFields?.map((field) => (
        <span key={field.name} className="audit-filter-field">
          <label className="audit-search-label" htmlFor={`list-${field.name}`}>
            {field.label}
          </label>
          <input
            id={`list-${field.name}`}
            className="audit-search"
            name={field.name}
            type="text"
            defaultValue={field.value}
            placeholder={field.placeholder}
            maxLength={field.maxLength ?? 40}
            inputMode={field.name.includes("order") ? "numeric" : undefined}
          />
        </span>
      ))}
      <button className="btn btn--primary btn--small" type="submit">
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