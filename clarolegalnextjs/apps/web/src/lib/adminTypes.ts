/** Admin API shapes and Case API questionnaire types — safe for client `import type`. */

export type AdminAnalyticsEngagement = {
  total: number;
  not_started: number;
  started: number;
  open: number;
  complete: number;
  other: number;
};

export type AdminMattersByOwner = {
  individual: number;
  firm: number;
  unassigned: number;
};

export type AdminSummary = {
  users: number;
  firms: number;
  matters: number;
  entitlements: number;
  note?: string;
  engagement?: AdminAnalyticsEngagement;
  matters_by_owner?: AdminMattersByOwner;
  matters_by_locale?: Record<string, number>;
  matters_recent?: { last_7_days: number; last_30_days: number };
  matters_by_jurisdiction?: Record<string, number>;
  matters_by_type?: Record<string, number>;
  matters_by_package?: Record<string, number>;
  staff_by_role?: Record<string, number>;
  recent_matters?: AdminMatter[];
  matter_activity_filtered?: boolean;
};

export type AdminAnalyticsSummary = AdminSummary & {
  engagement: AdminAnalyticsEngagement;
  matters_by_owner: AdminMattersByOwner;
  matters_by_locale: Record<string, number>;
};

export type AdminAnalyticsMatterList = {
  matters: AdminMatter[];
  total: number;
  limit: number;
  offset: number;
  sort: string;
  filter_date_field: string;
  data_refreshed_at?: string | null;
  progress_available?: boolean;
  filters_applied: {
    q: string | null;
    status: string | null;
    engagement: string | null;
    locale: string | null;
    owner: string | null;
    created_days: number | null;
    date_from?: string | null;
    date_to?: string | null;
  };
  engagement: AdminAnalyticsEngagement;
};

export type AdminUser = {
  id: string;
  email: string | null;
  display_name: string | null;
  status: string;
  revision: number;
  locale?: string | null;
  is_platform_admin: boolean;
  has_client: boolean;
  has_firm: boolean;
  has_staff: boolean;
  primary_firm_name?: string | null;
  firm_client_count?: number;
  staff_roles?: string[];
  created_at?: string | null;
  updated_at?: string | null;
};

export type AdminMatter = {
  id: string;
  client_name: string | null;
  jurisdiction_code: string;
  matter_type_code: string;
  status: string;
  package_name: string;
  firm_name: string | null;
  owner_email: string | null;
  owner_kind?: "individual" | "firm" | null;
  handler_email?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  preferred_locale?: string | null;
  questionnaire_started?: boolean;
  progress_percent?: number | null;
  progress_complete?: boolean;
  current_section_id?: string | null;
  current_step_id?: string | null;
  last_activity_at?: string | null;
  last_questionnaire_activity_at?: string | null;
  document_generation_status?: string | null;
  progress_unavailable?: boolean;
};

export type MatterQuestionnaireBinding = {
  matter_id: string;
  version_id: string;
  version: number;
  synthetic: boolean;
};

export type AdminMembership = {
  membership_id: string;
  firm_id: string;
  firm_name?: string;
  firm_status?: string;
  user_id?: string;
  email?: string | null;
  role: string;
  status: string;
  revision: number;
};

export type AdminEntitlement = {
  entitlement_id: string;
  matter_id: string | null;
  package_name: string;
  package_audience?: string | null;
  status: string;
  expires_at: string | null;
  created_at?: string | null;
  revision: number;
  user_id?: string | null;
  email?: string | null;
  grantee_email?: string | null;
  client_name?: string | null;
  firm_id?: string | null;
  firm_name?: string | null;
};

export type AdminUserDetail = AdminUser & {
  memberships: AdminMembership[];
  entitlements: AdminEntitlement[];
};

export type AdminFirm = {
  id: string;
  name: string;
  status: string;
  revision: number;
  member_count: number;
};

export type AdminFirmDetail = {
  id: string;
  name: string;
  status: string;
  revision: number;
  members: AdminMembership[];
  entitlements: AdminEntitlement[];
};

export type AdminGrant = {
  grant_id: string;
  user_id: string;
  email: string | null;
  display_name: string | null;
  role: string;
  granted_at?: string;
  granted_reason?: string | null;
};

export type AdminAuditEvent = {
  id: number;
  occurred_at: string;
  actor_email?: string | null;
  actor_user_id: string | null;
  action: string;
  target_type: string;
  target_id: string;
  reason: string | null;
};

export type Page<T> = { total: number; limit: number; offset: number } & T;

export type AdminMatterListPage = Page<{
  matters: AdminMatter[];
  progress_available?: boolean | null;
  data_refreshed_at?: string | null;
  filter_date_field?: string;
  filters_applied?: AdminAnalyticsMatterList["filters_applied"];
}>;

export type AdminMe = {
  permissions: string[];
  roles: string[];
  console: "SuperAdmin" | "AdminStaff";
};

export type AdminFirmUserClients = {
  user: { id: string; email: string | null; display_name: string | null };
  matters: AdminMatter[];
};

export type RolePermissionCatalog = {
  modules: string[];
  module_permissions: Record<string, string[]>;
  roles: {
    role: string;
    label: string;
    permissions: string[];
    modules: Record<string, string[]>;
    is_system?: boolean;
    editable?: boolean;
    deletable?: boolean;
    active_grants?: number;
    revoked_grants?: number;
  }[];
  editable: boolean;
  note: string;
};

export type Localized = { en?: string; es?: string } | null;

export type QuestionnaireVersionSummary = {
  version_id: string;
  version: number;
  status: "draft" | "published" | "retired";
  published_at: string | null;
  customer_approvals: number;
};

export type AdminQuestionnaireOpenDraft = {
  draft_id: string;
  base_version: number;
  revision?: number;
};

/** Case API list shape: M3 summary fields plus optional M7 `versions` for binding tabs. */
export type AdminQuestionnaire = {
  code: string;
  title: Localized;
  synthetic: boolean;
  versions?: QuestionnaireVersionSummary[];
  live_version?: number | null;
  live_version_id?: string | null;
  live_published_at?: string | null;
  live_customer_approvals?: number;
  retired_version_count?: number;
  open_draft?: AdminQuestionnaireOpenDraft | null;
};

export type RuleValue = unknown;

export type OptionSource = {
  kind: "lookup" | "pack" | "none";
  binding: string | null;
  dataset: string | null;
  dataset_version: number | null;
  item_count: number;
};

export type ViewerOption = { value: string; label: Localized; visibility: RuleValue };

export type ViewerQuestion = {
  position: number;
  key: string;
  type: string;
  label: Localized;
  help: Localized;
  required: RuleValue;
  visibility: RuleValue;
  validation: RuleValue;
  option_source: OptionSource;
  options: ViewerOption[];
};

export type ViewerStep = {
  position: number;
  key: string;
  title: Localized;
  repeat_group: string | null;
  visibility: RuleValue;
  questions: ViewerQuestion[];
};

export type ViewerSection = {
  position: number;
  key: string;
  title: Localized;
  intro: Localized;
  visibility: RuleValue;
  steps: ViewerStep[];
};

export type ViewerDependency = {
  kind: string;
  source: { type: string; key: string };
  target: { type: string; key: string; question?: string };
};

export type QuestionnaireVersionDetail = {
  version_id: string;
  questionnaire: { code: string; title: Localized; synthetic: boolean };
  version: { number: number; status: string; published_at: string | null };
  integrity: { stored_checksum: string | null; recomputed_checksum: string; matches: boolean };
  approval: {
    state: "synthetic" | "approved" | "not_approved";
    message: string;
    approvals: {
      approval_id: string;
      jurisdiction_code: string;
      matter_type_code: string;
      approved_at: string;
    }[];
  };
  lookups: Record<
    string,
    {
      dataset: string;
      dataset_version: number;
      status: string | null;
      items: { value: string; label: Localized; attributes: RuleValue }[];
    }
  >;
  repeat_groups: { key: string; label: Localized; min_items: number; max_items: number; parent: string | null }[];
  sections: ViewerSection[];
  dependencies: ViewerDependency[];
  translations: { locales: string[]; gaps: { where: string; missing: string[] }[]; complete: boolean };
  counts: { sections: number; steps: number; questions: number; options: number; dependencies: number };
};

export type DraftAnswerType = { code: string; option_source: "none" | "options" | "lookup"; accepts_answer: boolean };

export type DraftQuestion = {
  key: string;
  type: string;
  label: Localized;
  help: Localized;
  required: RuleValue;
  visibility?: RuleValue;
  validation?: Record<string, unknown>;
  options: { value: string; label: Localized }[];
  lookup: string | null;
};

export type AdminWebhookDelivery = {
  inbox_id: string;
  delivery_id: string;
  webhook_id: string | null;
  topic: string;
  event: string | null;
  source_url: string | null;
  woo_order_id: number | null;
  received_at: string | null;
  processing_status: string;
  processing_attempts: number;
  last_error_code: string | null;
  last_error_message: string | null;
  processed_at: string | null;
  correlation_request_id: string | null;
  payload_sha256: string;
  has_payload: boolean;
  billing_email: string | null;
};

export type AdminWebhookDeliveryPage = {
  deliveries: AdminWebhookDelivery[];
  total: number;
  limit: number;
  offset: number;
  note: string;
};

export type AdminSupportRequest = {
  id: string;
  reference_code: string;
  status: string;
  topic: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string | null;
  wants_callback: boolean;
  callback_note: string | null;
  order_reference: string | null;
  matter_id: string | null;
  user_id: string | null;
  locale: string | null;
  source_portal: string;
  created_at: string;
  message_preview: string;
};

export type AdminSupportRequestDetail = AdminSupportRequest & {
  message: string;
  correlation_request_id: string | null;
  updated_at: string;
};

export type AdminNotificationSettings = {
  questionnaire_reminder_idle_days: number;
  questionnaire_reminder_email_enabled: boolean;
  questionnaire_reminder_whatsapp_enabled: boolean;
  idle_days_min: number;
  idle_days_max: number;
};

export type AdminSupportRequestPage = {
  requests: AdminSupportRequest[];
  total: number;
  limit: number;
  offset: number;
};

export type AdminWebhookBuyer = {
  email: string | null;
  propelauth_user_id: string | null;
  user_type: string | null;
};

export type AdminWebhookGrant = {
  allocation_id: string;
  woo_line_id: number | null;
  quantity: string | null;
  amount_allocated: string | null;
  allocation_status: string;
  entitlement_id: string;
  entitlement_status: string;
  grantee_email: string | null;
  client_name: string | null;
  client_mobile: string | null;
  grantee_mobile: string | null;
  matter_id: string | null;
  firm_id: string | null;
};

export type AdminWebhookOrderSummary = {
  billing_name: string | null;
  billing_phone: string | null;
  billing_company: string | null;
  billing_address: string | null;
  propelauth_user_id: string | null;
  user_type: string | null;
  claro_client_name: string | null;
  claro_client_email: string | null;
  claro_client_phone: string | null;
  client_mobile_resolved: string | null;
  state_registration_number: string | null;
  bar_registration_number: string | null;
  barred_for_practice: string | null;
  payment_method: string | null;
  payment_method_title: string | null;
  coupon_codes: string[];
};

export type AdminWebhookProvisioning = {
  onboarding_status: string;
  identity_status: string;
  notification_status: string;
  updated_at: string | null;
};

export type AdminWebhookDeliveryDetail = AdminWebhookDelivery & {
  billing_email: string | null;
  buyer: AdminWebhookBuyer | null;
  order_summary?: AdminWebhookOrderSummary | null;
  payload: unknown;
  payload_available: boolean;
  grants?: AdminWebhookGrant[];
  provisioning?: AdminWebhookProvisioning | null;
};

export type QuestionnaireDraft = {
  id: string;
  code: string;
  base_version_id: string;
  revision: number;
  has_unpublished_edits?: boolean;
  status: "open" | "published" | "discarded";
  published_version_id: string | null;
  pack: {
    code: string;
    synthetic?: boolean;
    title: Localized;
    lookups?: { binding: string; dataset: string; dataset_version: number }[];
    sections: {
      key: string;
      title: Localized;
      steps: { key: string; title: Localized; questions: DraftQuestion[] }[];
    }[];
  };
  answer_types: DraftAnswerType[];
  visibility: string;
};