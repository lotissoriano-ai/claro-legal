"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import { urlFromAdminFilterForm } from "@/components/admin/adminFilterNavigate";

export function AdminActivityDateToolbar({
  path,
  hiddenFields,
  dateFrom,
  dateTo,
  activityFromLabel,
  activityToLabel,
  submitLabel,
}: {
  path: string;
  hiddenFields: { name: string; value: string }[];
  dateFrom: string;
  dateTo: string;
  activityFromLabel: string;
  activityToLabel: string;
  submitLabel: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  function apply() {
    if (!formRef.current) {
      return;
    }
    router.push(urlFromAdminFilterForm(path, formRef.current));
  }

  return (
    <form
      ref={formRef}
      method="get"
      action={path}
      className="audit-toolbar"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      {hiddenFields.map((item) => (
        <input key={item.name} type="hidden" name={item.name} value={item.value} />
      ))}
      <label className="audit-search-label" htmlFor="activity-date-from">
        {activityFromLabel}
      </label>
      <input
        id="activity-date-from"
        className="audit-filter"
        type="date"
        name="date_from"
        key={`from-${dateFrom}`}
        defaultValue={dateFrom}
      />
      <label className="audit-search-label" htmlFor="activity-date-to">
        {activityToLabel}
      </label>
      <input
        id="activity-date-to"
        className="audit-filter"
        type="date"
        name="date_to"
        key={`to-${dateTo}`}
        defaultValue={dateTo}
      />
      <button type="submit" className="btn btn--primary btn--small">
        {submitLabel}
      </button>
    </form>
  );
}