"use client";

import { useState } from "react";

export function AnalyticsExportButton({
  label,
  exportingLabel,
  failedLabel,
  exportPath = "/api/admin/analytics/export",
  defaultFilename = "claro-analytics-matters.csv",
  fixedParams,
}: {
  label: string;
  exportingLabel: string;
  failedLabel?: string;
  exportPath?: string;
  defaultFilename?: string;
  /** Always sent with export (e.g. portal=firm when URL omits it). */
  fixedParams?: Record<string, string>;
}) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function exportCsv() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const params = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(fixedParams ?? {})) {
        if (value) {
          params.set(key, value);
        }
      }
      const query = params.toString();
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
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
  <span className="export-action">
    <button type="button" className="btn btn--secondary btn--small" disabled={busy} onClick={() => void exportCsv()}>
      {busy ? exportingLabel : label}
    </button>
    {failed && failedLabel ? (
      <span className="export-action__error" role="status">
        {failedLabel}
      </span>
    ) : null}
  </span>
  );
}