/** Fallback CSV names when upstream Content-Disposition is missing (match Access API export basenames). */
export const adminExportFilenames = {
  users: "claro-users.csv",
  lawFirmUsers: "claro-law-firm-users.csv",
  staffConsoleUsers: "claro-staff-console-users.csv",
  cases: "claro-cases.csv",
  analyticsMatters: "claro-analytics-matters.csv",
  entitlements: "claro-entitlements.csv",
  purchaseLog: "claro-purchase-log.csv",
  accessAudit: "claro-access-audit.csv",
  caseAudit: "claro-case-audit.csv",
  staffRoles: "claro-staff-roles.csv",
} as const;