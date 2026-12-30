/**
 * M4 localization — import from here when wiring new UI.
 * M3 work should avoid editing files under this folder except via explicit integration hooks.
 *
 * Admin: use `adminCopyForRoute` / `adminListChrome` and filter helpers below — not `copy/adminPortal` paths.
 */

export { languageOf, switchLocaleInPath, SUPPORTED_LOCALES, type AppLanguage } from "@/lib/locale";
export { resolveDisplayLocale } from "@/lib/localeResolve";
export { m4Copy, questionnaireValidationMessage, authInputValidation, applyInputValidationMessages } from "./copy";
export { shellCopy } from "@/i18n/shell";
export {
  signInCopy,
  forgotPasswordCopy,
  authToastCopy,
  customerPortalCopy,
  adminPortalCopy,
  adminStatusFilters,
  adminUserPortalFilters,
  adminEntitlementAudienceFilters,
  adminQuestionnaireStatusFilters,
  adminEntitlementStatusFilters,
  adminWebhookStatusFilters,
  adminWebhookTopicFilters,
  adminWebhookTopicLabel,
  adminPortalAccessLabel,
  adminFirmStatusFilters,
  adminAnalyticsCreatedWindows,
  adminAnalyticsEngagementFilters,
  adminMatterStatusFilters,
  adminAuditRecordFilters,
} from "./copy";
export {
  adminCopyForRoute,
  adminListChrome,
  adminRouteLanguage,
  adminStatusLabel,
  ADMIN_DEFAULT_PAGER,
  ADMIN_DEFAULT_TOOLBAR,
  type AdminPagerLabels,
  type AdminPortalCopy,
  type AdminToolbarLabels,
  firmCopyForRoute,
  firmPortalCopy,
  adminFormsCopy,
  auditActionLabel,
  auditRecordLabel,
  auditReasonLabel,
  auditFormatTime,
  formatPortalUtcDate,
  questionnaireShellCopy,
  portalCasesLoadError,
  portalClientCreateError,
  localizePortalApiError,
} from "./adminLocale";
export { questionnaireUi } from "@/i18n/questionnaireUi";
export {
  adminQuestionnaireCopy,
} from "./copy/adminQuestionnaire";
export {
  languageOf as questionnaireAdminLanguageOf,
  textOf as questionnaireAdminTextOf,
  missingLanguage as questionnaireAdminMissingLanguage,
  readableKey as questionnaireReadableKey,
  answerTypeLabel as questionnaireAnswerTypeLabel,
  requiredSummary as questionnaireRequiredSummary,
  visibilitySummary as questionnaireVisibilitySummary,
  formatAnswerValue as questionnaireFormatAnswerValue,
  answerTypeName as questionnaireAnswerTypeName,
  type QuestionnaireAdminLanguage,
} from "./questionnaireAdminText";
export {
  portalSettingsCopy,
  type PortalSettingsAudience,
  type PortalSettingsCopy,
} from "./copy/portalSettings";
export { whatsappSettingsCopy, type WhatsappSettingsCopy } from "./copy/whatsappSettings";
export { purchaseAddonsCopy } from "./copy/purchaseAddons";
export { customerNav, firmNav, adminNavigationNav } from "@/lib/portalNav";
export { PublicPortalHeader } from "./PublicPortalHeader";
export { LanguageToggle } from "@/components/locale/LanguageToggle";
export { ShellSidebarLocale, ShellTopbarLocale } from "./ShellLocaleControls";
export { QuestionnaireLocaleToolbar } from "./QuestionnaireLocaleToolbar";
export { DisplayLocaleProvider, useDisplayLocaleContext, useEffectiveDisplayLocale } from "./DisplayLocaleContext";
export { QuestionnaireLocaleShell } from "./QuestionnaireLocaleShell";
export { useQuestionnaireDisplay, type Localized } from "./useQuestionnaireDisplay";