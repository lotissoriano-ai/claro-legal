/** Readable labels for audit actions. Unknown actions fall back to a tidy version of the code. */
const LABELS: Record<string, string> = {
  "staff.role_granted": "Staff role granted",
  "staff.role_revoked": "Staff role removed",
  "entitlement.adjusted": "Entitlement adjusted",
  "membership.revoked": "Firm membership removed",
  "membership.reinstated": "Firm membership restored",
  "membership.role_changed": "Firm membership role changed",
  "firm.suspended": "Firm suspended",
  "firm.reactivated": "Firm reactivated",
  "user.suspended": "Account suspended",
  "user.reactivated": "Account reactivated",
  "user.sessions_revoked": "Sign-in sessions ended",
  "user.password_reset_instructions": "Password reset sent",
  "user.created": "Account created",
  "questionnaire.published": "Questionnaire version published",
  "questionnaire_draft.created": "Draft created",
  "draft.question_added": "Question added",
  "draft.question_updated": "Question edited",
  "draft.question_copy_updated": "Label and help edited",
  "draft.questions_reordered": "Questions reordered",
  "draft.question_removed": "Question removed",
  "draft.title_updated": "Questionnaire name updated",
  "draft.discarded": "Draft discarded",
  "customer_approval.granted": "Approved for customers",
  "customer_approval.withdrawn": "Customer approval withdrawn",
  "test_matter.designated": "Test matter designated",
  "test_matter.bound": "Test matter bound to version",
  "answer.viewed": "Answers viewed",
  "answer.revealed": "Sensitive answer revealed",
};

const RECORDS: Record<string, string> = {
  app_user: "Account",
  firm: "Firm",
  firm_membership: "Firm membership",
  entitlement: "Entitlement",
  staff_role_grant: "Staff role",
  questionnaire_version: "Questionnaire version",
  questionnaire_draft: "Questionnaire draft",
  matter: "Matter",
  matter_answer: "Answer",
};

export function actionLabel(action: string): string {
  if (LABELS[action]) return LABELS[action];
  const words = action.replace(/[._]/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function recordLabel(targetType: string): string {
  if (RECORDS[targetType]) return RECORDS[targetType];
  const words = targetType.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** Times are shown in UTC so every reviewer sees the same value. */
export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  }).format(date);
}
