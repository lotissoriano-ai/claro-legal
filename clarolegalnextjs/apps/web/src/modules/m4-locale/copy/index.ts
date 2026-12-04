import type { AppLanguage } from "@/lib/locale";
import { shellCopy } from "@/i18n/shell";
import { questionnaireUi } from "@/i18n/questionnaireUi";
import { questionnaireNotices } from "@/i18n/questionnaireNotices";
import { authCopy, authToastCopy, forgotPasswordCopy, signInCopy } from "./auth";
import {
  adminAuditRecordFilters,
  adminEntitlementStatusFilters,
  adminWebhookStatusFilters,
  adminWebhookTopicFilters,
  adminWebhookTopicLabel,
  adminPortalAccessLabel,
  adminFirmStatusFilters,
  adminAnalyticsCreatedWindows,
  adminAnalyticsEngagementFilters,
  adminMatterStatusFilters,
  adminPortalCopy,
  adminQuestionnaireStatusFilters,
  adminStatusFilters,
  adminUserPortalFilters,
  adminEntitlementAudienceFilters,
} from "./adminPortal";
import { customerPortalCopy } from "./customerPortal";
import { firmPortalCopy } from "./firmPortal";
import { adminFormsCopy } from "./adminForms";
import { adminQuestionnaireCopy } from "./adminQuestionnaire";
import {
  auditActionLabel,
  auditRecordLabel,
  auditReasonLabel,
  auditFormatTime,
  formatPortalUtcDate,
} from "./auditDisplay";
import { questionnaireShellCopy } from "./questionnaireShell";
import { localizePortalApiError, portalCasesLoadError, portalClientCreateError } from "./portalApi";
import { portalHomeCopy } from "./portalHome";
import { workspaceAccessCopy } from "./workspaceAccess";
import { launchCopy, launchErrorMessage, launchErrorTitle } from "./launchCopy";
import {
  applyInputValidationMessages,
  authInputValidation,
  questionnaireValidationMessage,
} from "./validation";

/** Single entry for M4 UI copy + validation (import from `@/modules/m4-locale`). */
export function m4Copy(language: AppLanguage) {
  return {
    shell: shellCopy(language),
    auth: authCopy(language),
    signIn: signInCopy(language),
    forgotPassword: forgotPasswordCopy(language),
    customer: customerPortalCopy(language),
    firm: firmPortalCopy(language),
    portalHome: portalHomeCopy(language),
    workspaceAccess: workspaceAccessCopy(language),
    launch: launchCopy(language),
    adminForms: adminFormsCopy(language),
    adminQuestionnaire: adminQuestionnaireCopy(language),
    admin: adminPortalCopy(language),
    questionnaire: {
      ui: questionnaireUi(language),
      notices: questionnaireNotices(language),
      validation: questionnaireValidationMessage,
    },
    validation: {
      authInput: authInputValidation(language),
      questionnaire: (code: string | null | undefined) => questionnaireValidationMessage(code, language),
      applyAuthInput: (input: HTMLInputElement, field: "email" | "password") =>
        applyInputValidationMessages(input, language, field),
    },
  };
}

export {
  authCopy,
  authToastCopy,
  signInCopy,
  forgotPasswordCopy,
  customerPortalCopy,
  firmPortalCopy,
  adminFormsCopy,
  adminQuestionnaireCopy,
  adminPortalCopy,
  auditActionLabel,
  auditRecordLabel,
  auditReasonLabel,
  auditFormatTime,
  formatPortalUtcDate,
  questionnaireShellCopy,
  portalCasesLoadError,
  portalClientCreateError,
  localizePortalApiError,
  portalHomeCopy,
  workspaceAccessCopy,
  launchCopy,
  launchErrorTitle,
  launchErrorMessage,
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
  questionnaireValidationMessage,
  authInputValidation,
  applyInputValidationMessages,
};