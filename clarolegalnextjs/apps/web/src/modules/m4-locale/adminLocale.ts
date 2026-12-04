/**
 * Admin UI locale — single entry for routes and components.
 * Copy lives in `copy/adminPortal.ts`; import helpers from `@/modules/m4-locale` only.
 */

import { languageOf, type AppLanguage } from "@/lib/locale";
import { adminStatusLabel } from "./copy/adminDisplay";
import { adminPortalCopy, type AdminPortalCopy } from "./copy/adminPortal";

export type { AdminPortalCopy } from "./copy/adminPortal";
export { adminStatusLabel } from "./copy/adminDisplay";

/** App language for an `/en/...` or `/es/...` route segment. */
export function adminRouteLanguage(routeLocale: string): AppLanguage {
  return languageOf(routeLocale);
}

/** Full admin portal copy for the current route locale. */
export function adminCopyForRoute(routeLocale: string): AdminPortalCopy {
  return adminPortalCopy(adminRouteLanguage(routeLocale));
}

/** Shared list chrome (toolbar, pager, actions) for admin tables. */
export function adminListChrome(routeLocale: string) {
  const copy = adminCopyForRoute(routeLocale);
  const language = adminRouteLanguage(routeLocale);
  return {
    language,
    copy,
    toolbar: copy.toolbar,
    pager: copy.pager,
    actions: copy.actions,
    common: copy.common,
  };
}

/** Fallback when a server page does not pass `toolbar` (should be rare). */
export const ADMIN_DEFAULT_TOOLBAR = adminPortalCopy("en").toolbar;

/** Fallback when a server page does not pass `pager`. */
export const ADMIN_DEFAULT_PAGER = adminPortalCopy("en").pager;

export type AdminToolbarLabels = AdminPortalCopy["toolbar"];
export type AdminPagerLabels = AdminPortalCopy["pager"];

export { firmPortalCopy } from "./copy/firmPortal";
export { adminFormsCopy } from "./copy/adminForms";
export {
  auditActionLabel,
  auditRecordLabel,
  auditReasonLabel,
  auditFormatTime,
  formatPortalUtcDate,
} from "./copy/auditDisplay";
export { questionnaireShellCopy } from "./copy/questionnaireShell";
export { localizePortalApiError, portalCasesLoadError, portalClientCreateError } from "./copy/portalApi";
export { adminQuestionnaireCopy } from "./copy/adminQuestionnaire";

import { firmPortalCopy } from "./copy/firmPortal";

export function firmCopyForRoute(routeLocale: string) {
  return firmPortalCopy(adminRouteLanguage(routeLocale));
}