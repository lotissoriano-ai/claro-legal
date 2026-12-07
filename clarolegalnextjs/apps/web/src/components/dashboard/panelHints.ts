/** Default hover help for dashboard panels (matched by panel title). */
const PANEL_HINTS: Record<string, string> = {
  Access: "People and records on the platform: users, firms, cases, and active entitlements.",
  Scope: "Operational counts from the database only. Online store revenue is not shown here.",
  Directory: "Everyone with a Claro account. Portals shows Client, Law firm, AdminStaff, or SuperAdmin.",
  "Active roles": "Staff role grants per person. Grants follow what the granter is allowed to assign.",
  Firms: "Law firm organizations. Suspend a firm to block firm portal access for all members.",
  Members: "Lawyers and staff linked to this firm. Membership does not change their login.",
  "Access records": "Grants from the online store or admin. Adjustments can revoke or extend access.",
  "All cases": "Matters for individual clients and firm-owned cases.",
  Versions: "Published questionnaire snapshots. Edits start as drafts, then publish as a new version.",
  Draft: "Unpublished copy edits. Publish when wording is ready for customers.",
  "Questionnaire version": "Read-only view of questions as customers will see them after publish.",
  Catalog: "Permission modules and which staff roles may use them.",
  "Your access": "What your signed-in staff account can do in this console.",
  "Staff roles": "Open View for read-only checkboxes, or Edit to change permissions. Delete only works with zero assignments.",
  "Questionnaires and cases": "Case API audit entries for questionnaires and case progress.",
  "Client cases": "Firm-owned matters you can open from the law firm portal.",
  "Needs attention": "Cases that may need a follow-up based on status.",
  "How a client case moves": "Typical steps from intake through generated forms.",
  "All client cases": "Every matter owned by your firm.",
  Clients: "Matters your firm manages for clients.",
  "My clients": "Matters your firm manages for clients.",
  "Your cases": "Individual uncontested matters tied to your purchase.",
  "Continue this case": "The case you were working on most recently.",
  "What happens next": "Steps after you save answers and generate documents.",
  "What happens on this case":
    "Three steps: answer the questionnaire, review your answers, then download court forms when they are ready.",
  Questionnaire: "Sections and progress for this case’s intake.",
  Answers: "Reveal only when support needs to inspect submitted values.",
  Entitlements: "Packages and access tied to this person’s email or user record.",
  "Firm memberships": "Which firms this person belongs to and their role.",
  "Communication preferences": "How we contact you about this case (when configured).",
  "Cases by status": "Breakdown of firm matters by workflow state.",
};

export function panelHint(title: string): string | undefined {
  const key = title.trim();
  return PANEL_HINTS[key];
}
