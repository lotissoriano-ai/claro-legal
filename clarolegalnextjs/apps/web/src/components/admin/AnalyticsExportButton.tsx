"use client";

import { useState } from "react";

export function AnalyticsExportButton({
  label,
  exportingLabel,
  exportPath = "/api/admin/analytics/export",
  defaultFilename = "claro-analytics-matters.csv",
}: {
  label: string;
  exportingLabel: string;
  exportPath?: string;
  defaultFilename?: string;
}) {
  const [busy, setBusy] = useState(false);

  async function exportCsv() {
    if (busy) return;
    setBusy(true);
    try {
      const query = window.location.search.replace(/^\?/, "");
      const url = `${exportPath}${query ? `?${query}` : ""}`;
      const response = await fetch(url, { method: "GET", cache: "no-store" });
      if (!response.ok) {
        throw new Error("export failed");
      }
      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename = match?.[1] ?? defaultFilename;
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(objectUrl);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" className="btn-secondary" disabled={busy} onClick={() => void exportCsv()}>
      {busy ? exportingLabel : label}
    </button>
  );
}