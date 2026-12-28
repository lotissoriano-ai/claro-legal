import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

type PageShell = { title: string; subtitle: string };

export type AdminPortalCopy = {
  common: {
    noEmail: string;
    unassigned: string;
    client: string;
    account: string;
    thisCase: string;
    revision: string;
    platformAdmin: string;
    platformLoadFailed: string;
    until: string;
    membersActive: (n: number) => string;
  };
  nav: {
    overview: string;
    users: string;
    firms: string;
    firmUsers: string;
    cases: string;
    entitlements: string;
    questionnaires: string;
    audit: string;
    staff: string;
    roleAccess: string;
    analytics: string;
    webhooks: string;
    documents: string;
    notifications: string;
    support: string;
    pendingNote: string;
  };
  role: { superAdmin: string; adminStaff: string };
  stats: {
    users: string;
    firms: string;
    cases: string;
    entitlements: string;
    usersHintDb: string;
    firmsHintDb: string;
    casesHintDb: string;
    entitlementsHintDb: string;
    usersHintShort: string;
    firmsHintShort: string;
    casesHintShort: string;
    entitlementsHintShort: string;
  };
  dashboard: PageShell & {
    accessPanel: string;
    accessBody: string;
    activityWindowHint: string;
    analyticsPanel: string;
    analyticsTeaser: string;
    openFullAnalytics: string;
    recentActivityPanel: string;
    recentActivityEmpty: string;
    colLastUpdated: string;
  };
  analytics: PageShell & {
    scopePanel: string;
    scopeBody: string;
    engagementPanel: string;
    engagementSubtitle: string;
    notStarted: string;
    notStartedHint: string;
    openCases: string;
    openCasesHint: string;
    completeCases: string;
    completeCasesHint: string;
    otherStatus: string;
    otherStatusHint: string;
    ownerPanel: string;
    ownerIndividual: string;
    ownerFirm: string;
    ownerUnassigned: string;
    localePanel: string;
    localeNone: string;
    recentPanel: string;
    recentPanelHint: string;
    recentList: (n: number) => string;
    recentCaption7: (n: number) => string;
    recentCaption30: (n: number) => string;
    recentTab7Hint: string;
    recentTab30Hint: string;
    recentEmpty: string;
    recentTab7: string;
    recentTab30: string;
    colCreated: string;
    colProgress: string;
    colSection: string;
    colLastActivity: string;
    colDocStatus: string;
    exportCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
    progressUnavailable: string;
    openCasesDirectory: string;
    mattersListPanel: string;
    searchPlaceholder: string;
    engagementFilterLabel: string;
    windowFilterLabel: string;
    localeFilterLabel: string;
    ownerFilterLabel: string;
    filterDateHint: string;
    started: string;
    startedHint: string;
    emptySearch: string;
    listLoadFailed: string;
    jurisdictionPanel: string;
    matterTypePanel: string;
    casePackagePanel: string;
    staffRolesPanel: string;
    breakdownEmpty: string;
    breakdownSectionTitle: string;
  };
  users: PageShell & {
    directory: string;
    accounts: (n: number) => string;
    portalFilterLabel: string;
    portalOptions: { client: string; firm: string; staff: string };
    portalAccessSuperAdmin: string;
    portalAccessAdminStaff: string;
    portalAccessNone: string;
    exportCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
    emptySearch: string;
    empty: string;
    colPerson: string;
    colEmail: string;
    colName: string;
    colPortals: string;
    colLawFirm: string;
    colFirmClients: string;
    colStatus: string;
    colCreated: string;
    colLastUpdated: string;
    colAccount: string;
    colActions: string;
    viewUserDetail: string;
    membershipsPanel: string;
    entitlementsPanel: string;
    entitlementsNote: string;
    noMemberships: string;
    noEntitlements: string;
    userPanelFallback: string;
  };
  user: PageShell;
  userDetail: {
    loadFailed: string;
    loading: string;
    revision: string;
    platformAdmin: string;
    userId: string;
    language: string;
    portalAccess: string;
    staffRoles: string;
    firmClients: string;
    noStaffRoles: string;
    membershipFirmStatus: string;
    matterId: string;
  };
  firms: PageShell & {
    listPanel: string;
    firmsCount: (n: number) => string;
    emptySearch: string;
    empty: string;
    colFirm: string;
    colMembers: string;
    colStatus: string;
    membersPanel: string;
    firmPanelFallback: string;
    firmUsersListPanel: string;
    firmUsersCount: (n: number) => string;
    colLawFirmUser: string;
    colOrganization: string;
    emptyFirmUsers: string;
    emptyFirmUsersSearch: string;
    clientsPanel: string;
    emptyClients: string;
    firmUserClientsSubtitle: string;
    viewClientsDetail: string;
    colClients: string;
    colDetail: string;
    colCreated: string;
    firmFilterLabel: string;
    firmFilterAll: string;
    exportCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
  };
  firm: PageShell & { membersPanel: string; firmPanelFallback: string };
  cases: PageShell & {
    listPanel: string;
    casesCount: (n: number) => string;
    emptySearch: string;
    empty: string;
    colClient: string;
    colPlace: string;
    colPackage: string;
    colOwnerType: string;
    colPortalAccount: string;
    colLawFirm: string;
    colHandledBy: string;
    colStatus: string;
    colQuestionnaire: string;
    ownerFilterLabel: string;
    ownerIndividual: string;
    ownerFirm: string;
    searchPlaceholder: string;
    tabQuestionnaireActivated: string;
    tabQuestionnaireNotActivated: string;
    emptyQuestionnaireActivated: string;
    emptyQuestionnaireNotActivated: string;
    exportCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
    fullDataShow: string;
    fullDataHide: string;
    dataRefreshedLine: (when: string) => string;
    progressSourceUnavailable: string;
    activityFrom: string;
    activityTo: string;
    colLastUpdated: string;
    searchPlaceholderWide: string;
  };
  caseDetail: PageShell & {
    questionnairePanel: string;
    answersPanel: string;
    casePanelFallback: string;
  };
  questionnairePages: {
    readTitle: string;
    readSubtitle: string;
    versionErrorPanel: string;
    editDraftTitle: string;
    editCopyTitle: string;
    draftSubtitleEdit: string;
    draftSubtitleCopyCanPublish: string;
    draftSubtitleCopyNoPublish: string;
    draftErrorPanel: string;
    questionsTitle: string;
  };
  entitlements: PageShell & {
    panelTitle: string;
    recordsCount: (n: number) => string;
    searchPlaceholder: string;
    colPackage: string;
    colHolder: string;
    colAudience: string;
    colPortalAccount: string;
    colLawFirm: string;
    colClientCase: string;
    colStatus: string;
    colCreated: string;
    colExpires: string;
    colAction: string;
    tabActive: string;
    tabRemoved: string;
    audienceIndividual: string;
    audienceFirm: string;
    noExpiry: string;
    unassigned: string;
    emptySearch: string;
    empty: string;
    emptyActive: string;
    emptyRemoved: string;
    pendingPortalAccount: string;
    audienceFilterLabel: string;
    exportCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
    activityFrom: string;
    activityTo: string;
    precedenceIntro: string;
  };
  webhooks: PageShell & {
    panelTitle: string;
    recordsCount: (n: number) => string;
    searchPlaceholder: string;
    colReceived: string;
    colDelivery: string;
    colOrderId: string;
    colTopic: string;
    colStatus: string;
    colPayload: string;
    colBuyer: string;
    viewDetail: string;
    statusFilterLabel: string;
    topicFilterLabel: string;
    orderFilterLabel: string;
    orderFilterPlaceholder: string;
    exportCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
    receivedFrom: string;
    receivedTo: string;
    emptySearch: string;
    empty: string;
    hasPayload: string;
    noPayload: string;
    detailTitle: string;
    detailSubtitle: string;
    payloadPanel: string;
    payloadMissing: string;
    buyerPanel: string;
    errorPanel: string;
    backToList: string;
    metaDelivery: string;
    metaCorrelation: string;
    colPropelAuth: string;
    colUserType: string;
    colBillingName: string;
    colBillingPhone: string;
    colCompany: string;
    colBillingAddress: string;
    clientPanel: string;
    colClientName: string;
    colClientEmail: string;
    colClientPhone: string;
    firmRegPanel: string;
    colStateRegistration: string;
    colBarRegistration: string;
    colBarredForPractice: string;
    colGranteeMobile: string;
    colPortalAccess: string;
    colCoupons: string;
    deliveryPanel: string;
    orderPanel: string;
    processingPanel: string;
    grantsPanel: string;
    lineItemsPanel: string;
    colOrderStatus: string;
    colOrderTotal: string;
    colPayment: string;
    colLineId: string;
    colProduct: string;
    colQty: string;
    colLineTotal: string;
    colEntitlement: string;
    colMatter: string;
    colGrantee: string;
    colProcessedAt: string;
    colAttempts: string;
    colEvent: string;
    colSource: string;
    colOnboarding: string;
    colIdentity: string;
    colNotification: string;
    noGrants: string;
    noLineItems: string;
    showPayload: string;
    hidePayload: string;
    linkEntitlements: string;
    noBuyerEmail: string;
    userTypeIndividual: string;
    userTypeLawFirm: string;
    detailLoading: string;
    topicLabels: Record<string, string>;
  };
  questionnaires: PageShell & {
    versions: string;
    versionsCount: (n: number) => string;
    emptySearch: string;
    empty: string;
    colQuestionnaire: string;
    colVersion: string;
    colContent: string;
    colPublished: string;
    colCustomers: string;
    colStatus: string;
    synthetic: string;
    live: string;
    notApproved: string;
    approvedCount: (n: number) => string;
    view: string;
    hubSubtitle: string;
    hubPanelTitle: string;
    emptySearchHub: string;
    colLive: string;
    colDraft: string;
    colType: string;
    srOpen: string;
    codePrefix: string;
    retiredVersions: (n: number) => string;
    liveVersion: (n: number) => string;
    publishedAt: (when: string) => string;
    customerApproved: (n: number) => string;
    syntheticNoApproval: string;
    notCustomerApproved: string;
    viewLiveVersion: string;
    draftStatusOpen: string;
    draftBehind: (base: number, live: number) => string;
    draftRevision: (r: number) => string;
    continueDraft: string;
    noOpenDraft: string;
    contentSynthetic: string;
    contentProduction: string;
    actionOpenDraft: string;
    actionEditQuestions: string;
  };
  viewer: {
    versionChip: (n: number) => string;
    approvedForCustomers: string;
    notApprovedForCustomers: string;
    readIntroPublished: string;
    readIntroPublishedCopy: string;
    readIntroOther: string;
    closePreview: string;
    preview: string;
    flowTitle: string;
    emptyVersion: string;
    previewNote: string;
    back: string;
    continue: string;
    inspector: {
      advancedSummaryOk: string;
      advancedSummaryBad: string;
      checksumOk: string;
      checksumBad: string;
      checksumLine: (stored: string, recomputed: string) => string;
      countsLine: (sections: number, steps: number, questions: number, options: number, dependencies: number) => string;
      groupingNote: string;
      translationsComplete: string;
      translationGap: (where: string, missing: string) => string;
      noLookups: string;
      lookupMeta: (dataset: string, version: number, status: string, itemCount: number) => string;
      itemsWord: string;
      repeatRange: (min: number, max: number) => string;
      repeatKey: (key: string, parent?: string) => string;
      noDependencies: string;
      noLocalizedText: string;
      localizedMissing: (en: string, es: string) => string;
    };
  };
  toolbar: {
    searchLabel: string;
    submit: string;
    all: string;
    clear: string;
    statusLabel: string;
    roleLabel: string;
    recordLabel: string;
  };
  pager: {
    ariaLabel: string;
    previous: string;
    next: string;
    showing: (start: number, end: number, total: number) => string;
  };
  actions: {
    view: string;
    edit: string;
    editCopy: string;
    up: string;
    down: string;
    adjust: string;
    dismiss: string;
    close: string;
  };
  entitlementAdjust: {
    title: string;
    intro: string;
    reason: string;
    status: string;
    keepStatus: string;
    expiry: string;
    save: string;
    saving: string;
    saveFailed: string;
  };
  statusLabels: Record<string, string>;
  draft: {
    chipDraft: string;
    chipRevision: (n: number) => string;
    chipSynthetic: string;
    flowIntro: string;
    flowTitle: string;
    saveCopy: string;
    saveQuestion: string;
    addQuestion: string;
    addDifferent: string;
    checkDraft: string;
    previewOrder: string;
    publishVersion: string;
    feedbackPreview: string;
    feedbackStatus: string;
    emptyFlowCopy: string;
    emptyFlow: string;
    pickQuestionCopy: string;
  };
  audit: PageShell & {
    colWhen: string;
    colEvent: string;
    colBy: string;
    colApplies: string;
    colReason: string;
    emptySearch: string;
    empty: string;
    eventCount: (n: number) => string;
    staffActor: string;
    systemActor: string;
    recordFilterLabel: string;
    searchPlaceholder: string;
    accessPanel: string;
    accessHint: string;
    accessIntro: string;
    casesPanel: string;
    casesHint: string;
    casesIntro: string;
    recordTypes: Record<string, string>;
    exportAccessCsv: string;
    exportCasesCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
    activityFrom: string;
    activityTo: string;
  };
  staff: PageShell & {
    activeRolesPanel: string;
    rolesCount: (n: number) => string;
    emptySearch: string;
    empty: string;
    colPerson: string;
    colRole: string;
    colGranted: string;
    colReason: string;
    colAction: string;
    exportCsv: string;
    exportCsvBusy: string;
    exportCsvFailed: string;
  };
  access: PageShell & {
    catalog: string;
    yourAccess: string;
    staffRoles: string;
    signedInRoles: string;
    console: string;
    effectivePermissions: (n: number) => string;
    none: string;
    footnote: string;
    permissionsSaveFailed: string;
    roleCreateFailed: string;
    roleDeleteFailed: string;
    addRole: string;
    colRole: string;
    colCode: string;
    colPermissions: string;
    colAssigned: string;
    colActions: string;
    fixed: string;
    systemRole: string;
    delete: string;
    granted: string;
    viewTitle: (label: string) => string;
    editTitle: (label: string) => string;
    deleteTitle: (label: string) => string;
    permissionsCount: (n: number) => string;
    staffAssigned: (n: number) => string;
    editPermissions: string;
    reason: string;
    saving: string;
    savePermissions: string;
    addStaffRole: string;
    displayName: string;
    displayNamePlaceholder: string;
    roleCode: string;
    roleCodeHint: string;
    creating: string;
    createRole: string;
    deleteOk: string;
    deleteBlocked: (activeGrants: number | null | undefined, revokedGrants: number | null | undefined) => string;
    deleting: string;
    deleteRole: string;
    colPerson: string;
    colStatus: string;
    noEmail: string;
    catalogNote: string;
    systemRoleLabels: Record<string, string>;
    moduleLabels: Record<string, string>;
    permLabels: Record<string, string>;
  };
  filters: {
    active: string;
    suspended: string;
    closed: string;
    published: string;
    draft: string;
    retired: string;
    pending: string;
    approved: string;
    revoked: string;
  };
  list: {
    searchEmailName: string;
    searchNameCode: string;
    searchPackage: string;
    searchFirm: string;
    searchAudit: string;
  };
};

const EN: AdminPortalCopy = {
  common: {
    noEmail: "No email",
    unassigned: "Unassigned",
    client: "Client",
    account: "Account",
    thisCase: "this case",
    revision: "revision",
    platformAdmin: "platform administrator",
    platformLoadFailed: "Platform data could not be loaded.",
    until: "until",
    membersActive: (n) => `${n} active`,
  },
  nav: {
    overview: "Overview",
    users: "Users",
    firms: "Firms",
    firmUsers: "Law firm users",
    cases: "Cases",
    entitlements: "Entitlements",
    questionnaires: "Questionnaires",
    audit: "Audit",
    staff: "Staff",
    roleAccess: "Role access",
    analytics: "Analytics",
    webhooks: "Purchase log",
    documents: "Documents",
    notifications: "Notifications",
    support: "Support",
    pendingNote: "Pending backend integration",
  },
  role: { superAdmin: "SuperAdmin", adminStaff: "AdminStaff" },
  stats: {
    users: "Users",
    firms: "Law firms",
    cases: "Cases",
    entitlements: "Entitlements",
    usersHintDb: "Accounts in Postgres",
    firmsHintDb: "Local firms, not PropelAuth orgs",
    casesHintDb: "Cases on the platform",
    entitlementsHintDb: "Active application access",
    usersHintShort: "Accounts",
    firmsHintShort: "Law firms",
    casesHintShort: "Cases on the platform",
    entitlementsHintShort: "Active application access",
  },
  dashboard: {
    title: "Operations center",
    subtitle: "Platform totals from the application database. Engagement KPIs and breakdowns are on Analytics.",
    accessPanel: "Access",
    accessBody:
      "This login can see every account and every case. Client and law firm logins cannot open this portal.",
    activityWindowHint:
      "Counts above reflect only records touched in the selected activity window (UTC). Clear the dates to see all-time totals.",
    analyticsPanel: "Questionnaire engagement",
    analyticsTeaser:
      "Started / not started / open / complete KPIs, new-case windows, filters, progress %, and CSV export live on the Analytics page — not duplicated here.",
    openFullAnalytics: "Open analytics",
    recentActivityPanel: "Recent case activity",
    recentActivityEmpty: "No cases match the current view.",
    colLastUpdated: "Last updated",
  },
  analytics: {
    title: "Analytics",
    subtitle: "Engagement and trends only — platform totals stay on Overview; directories stay under Users and Cases.",
    scopePanel: "Scope",
    scopeBody: "These counts come from the application database. Purchases stay in the online store.",
    engagementPanel: "Case engagement",
    engagementSubtitle: "Platform-wide case engagement counts. Open the case directory to search, filter, and export rows.",
    notStarted: "ToDo",
    notStartedHint: "Status draft",
    openCases: "In progress",
    openCasesHint: "In progress, review ready, or generating",
    completeCases: "Complete",
    completeCasesHint: "Status complete",
    otherStatus: "Other status",
    otherStatusHint: "Statuses outside the standard lifecycle",
    ownerPanel: "Cases by owner",
    ownerIndividual: "Individual-owned",
    ownerFirm: "Law-firm client cases",
    ownerUnassigned: "No owner on file",
    localePanel: "Cases by language",
    localeNone: "No cases yet.",
    recentPanel: "New cases",
    recentPanelHint: "Counts use matters.created_at (UTC).",
    recentList: (n) => `${n} in this window`,
    recentCaption7: (n) => `${n} case${n === 1 ? "" : "s"} created in the last 7 days`,
    recentCaption30: (n) => `${n} case${n === 1 ? "" : "s"} created in the last 30 days`,
    recentTab7Hint: "Rolling 7-day window on case created date",
    recentTab30Hint: "Rolling 30-day window on case created date",
    recentEmpty: "No cases were created in this period.",
    recentTab7: "Last 7 days",
    recentTab30: "Last 30 days",
    colCreated: "Created",
    colProgress: "Progress",
    colSection: "Section",
    colLastActivity: "Last activity",
    colDocStatus: "Documents",
    exportCsv: "Export CSV (all matching rows)",
    exportCsvBusy: "Exporting…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
    progressUnavailable: "—",
    openCasesDirectory: "Open full case directory",
    mattersListPanel: "Filtered cases",
    searchPlaceholder: "Client, email, firm or package",
    engagementFilterLabel: "Engagement",
    windowFilterLabel: "Created",
    localeFilterLabel: "Language",
    ownerFilterLabel: "Owner",
    filterDateHint: "Date window uses created_at unless activity from/to is set (then updated_at, UTC).",
    started: "Started",
    startedHint: "Any status beyond draft",
    emptySearch: "No cases match these filters.",
    listLoadFailed:
      "The case list could not be loaded. Rebuild the Access API image (analytics/matters endpoint) and refresh.",
    jurisdictionPanel: "Cases by jurisdiction",
    matterTypePanel: "Cases by matter type",
    casePackagePanel: "Cases by package",
    staffRolesPanel: "Active staff by role",
    breakdownEmpty: "No rows to show.",
    breakdownSectionTitle: "Breakdowns",
  },
  users: {
    title: "Users",
    subtitle: "Who can open each portal. Passwords stay in PropelAuth.",
    directory: "Directory",
    accounts: (n) => `${n} accounts`,
    portalFilterLabel: "Portal",
    portalOptions: { client: "Client", firm: "Law firm", staff: "Staff console" },
    portalAccessSuperAdmin: "SuperAdmin",
    portalAccessAdminStaff: "AdminStaff",
    portalAccessNone: "No portal",
    exportCsv: "Export CSV (all matching rows)",
    exportCsvBusy: "Exporting…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
    emptySearch: "No accounts match this search.",
    empty: "No accounts yet.",
    colPerson: "Person",
    colEmail: "Email",
    colName: "Name",
    colPortals: "Portals",
    colLawFirm: "Law firm",
    colFirmClients: "Firm clients",
    colStatus: "Status",
    colCreated: "Created",
    colLastUpdated: "Last updated",
    colAccount: "Account",
    colActions: "Actions",
    viewUserDetail: "View details",
    membershipsPanel: "Firm memberships",
    entitlementsPanel: "Entitlements",
    entitlementsNote: "Application access only. Purchases are managed in the online store.",
    noMemberships: "No firm memberships.",
    noEntitlements: "No entitlements.",
    userPanelFallback: "User",
  },
  user: {
    title: "User",
    subtitle: "Account status is stored here. The password is not.",
  },
  userDetail: {
    loadFailed: "This account could not be loaded.",
    loading: "Loading this account…",
    revision: "revision",
    platformAdmin: "platform administrator",
    userId: "User ID",
    language: "Language preference",
    portalAccess: "Portal access",
    staffRoles: "Staff roles",
    firmClients: "Firm portal clients",
    noStaffRoles: "No active staff roles.",
    membershipFirmStatus: "Firm status",
    matterId: "Case",
  },
  firms: {
    title: "Firms",
    subtitle: "Suspending a firm blocks firm access only.",
    listPanel: "Firms",
    firmsCount: (n) => `${n} firms`,
    emptySearch: "No firms match this search.",
    empty: "No firms yet.",
    colFirm: "Firm",
    colMembers: "Members",
    colStatus: "Status",
    membersPanel: "Members",
    firmPanelFallback: "Firm",
    firmUsersListPanel: "Law firm users",
    firmUsersCount: (n) => `${n} law firm users`,
    colLawFirmUser: "Law firm user",
    colOrganization: "Organization",
    emptyFirmUsers: "No law firm portal users yet.",
    emptyFirmUsersSearch: "No law firm users match this search.",
    clientsPanel: "Clients",
    emptyClients: "No clients have been added for this firm's portal users yet.",
    firmUserClientsSubtitle: "Client cases this law firm user can access in the firm portal.",
    viewClientsDetail: "View detail",
    colClients: "Clients",
    colDetail: "",
    colCreated: "Created",
    firmFilterLabel: "Law firm",
    firmFilterAll: "All law firms",
    exportCsv: "Export CSV (all matching rows)",
    exportCsvBusy: "Exporting…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
  },
  firm: {
    title: "Firm",
    subtitle: "Membership changes do not change a person's own account.",
    membersPanel: "Members",
    firmPanelFallback: "Firm",
  },
  cases: {
    title: "Cases",
    subtitle: "Every case on the platform, across individual clients and law firms.",
    listPanel: "All cases",
    casesCount: (n) => `${n} cases`,
    emptySearch: "No cases match this search.",
    empty: "No cases yet.",
    colClient: "Client",
    colPlace: "Place",
    colPackage: "Package",
    colOwnerType: "Type",
    colPortalAccount: "Portal account",
    colLawFirm: "Law firm",
    colHandledBy: "Handled by",
    colStatus: "Status",
    colQuestionnaire: "Questionnaire",
    ownerFilterLabel: "Handled by",
    ownerIndividual: "Individual client",
    ownerFirm: "Law firm client",
    searchPlaceholder: "Client, firm, or email",
    searchPlaceholderWide: "Client, email, firm, or package",
    tabQuestionnaireActivated: "Activated",
    tabQuestionnaireNotActivated: "Not activated",
    emptyQuestionnaireActivated: "No cases have an activated questionnaire.",
    emptyQuestionnaireNotActivated: "No cases are waiting for questionnaire activation.",
    exportCsv: "Export CSV (all matching rows)",
    exportCsvBusy: "Preparing export…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
    fullDataShow: "Show full data",
    fullDataHide: "Compact columns",
    dataRefreshedLine: (when) => `Progress refreshed ${when} (UTC).`,
    progressSourceUnavailable: "Questionnaire progress is temporarily unavailable.",
    activityFrom: "Activity from",
    activityTo: "Activity to",
    colLastUpdated: "Last updated",
  },
  caseDetail: {
    title: "Case",
    subtitle: "Progress and answers. Sensitive answers stay hidden until revealed.",
    questionnairePanel: "Questionnaire",
    answersPanel: "Answers",
    casePanelFallback: "Case",
  },
  questionnairePages: {
    readTitle: "Questionnaire",
    readSubtitle: "Read the questions by section. A published version stays as it is until a draft is published.",
    versionErrorPanel: "Questionnaire version",
    editDraftTitle: "Edit draft",
    editCopyTitle: "Edit question copy",
    draftSubtitleEdit:
      "Read the questions by section. Publishing makes the next version for new cases. A case that already started keeps its version.",
    draftSubtitleCopyCanPublish:
      "Change English and Spanish labels and help, then publish so new cases see the wording. Cases that already started keep their version.",
    draftSubtitleCopyNoPublish:
      "You can change English and Spanish labels and help on open drafts. Someone with publish permission must publish before clients see changes.",
    draftErrorPanel: "Draft",
    questionsTitle: "Questions",
  },
  entitlements: {
    title: "Entitlements",
    subtitle: "Application access. Purchases are managed in the online store.",
    panelTitle: "Access records",
    recordsCount: (n) => `${n} records`,
    searchPlaceholder: "Package, person, or firm",
    colPackage: "Package",
    colHolder: "Holder",
    colAudience: "Access type",
    colPortalAccount: "Portal account",
    colLawFirm: "Law firm",
    colClientCase: "Client case",
    colStatus: "Status",
    colCreated: "Granted",
    colExpires: "Expires",
    colAction: "Action",
    tabActive: "Active",
    tabRemoved: "Removed",
    audienceIndividual: "Individual",
    audienceFirm: "Law firm",
    noExpiry: "No expiry",
    unassigned: "Unassigned",
    emptySearch: "No records match this search.",
    empty: "No access records yet.",
    emptyActive: "No active access records.",
    emptyRemoved: "No removed access records.",
    pendingPortalAccount: "Pending portal sign-in",
    audienceFilterLabel: "Access type",
    exportCsv: "Export CSV (all matching rows)",
    exportCsvBusy: "Exporting…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
    activityFrom: "Event from",
    activityTo: "Event to",
    precedenceIntro:
      "The latest adjustment wins for each field. Status and expiry are independent, and the original entitlement record is kept.",
  },
  webhooks: {
    title: "Purchase log",
    subtitle: "Every verified shop POST saved at ingest (body, status, errors).",
    panelTitle: "Inbox deliveries",
    recordsCount: (n) => `${n} deliveries`,
    searchPlaceholder: "Delivery id, topic, or shop order id",
    colReceived: "Received",
    colDelivery: "Delivery id",
    colOrderId: "Shop order",
    colTopic: "Topic",
    colStatus: "Processing",
    colPayload: "Body",
    colBuyer: "Buyer email",
    viewDetail: "View details",
    statusFilterLabel: "Processing status",
    topicFilterLabel: "Topic",
    orderFilterLabel: "Shop order id",
    orderFilterPlaceholder: "Exact order #",
    exportCsv: "Export CSV (all matching rows)",
    exportCsvBusy: "Exporting…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
    receivedFrom: "Received from",
    receivedTo: "Received to",
    emptySearch: "No deliveries match this search.",
    empty: "No purchase deliveries yet.",
    hasPayload: "Stored",
    noPayload: "No body",
    detailTitle: "Purchase delivery",
    detailSubtitle: "Raw JSON from the shop (same bytes used for reconcile).",
    payloadPanel: "POST body (JSON)",
    payloadMissing: "Payload was not stored (setup ping or retention).",
    buyerPanel: "Parsed buyer",
    errorPanel: "Last error",
    backToList: "Back to purchase log",
    metaDelivery: "Delivery id",
    metaCorrelation: "Request id",
    colPropelAuth: "PropelAuth user id",
    colUserType: "User type",
    colBillingName: "Billing name",
    colBillingPhone: "Billing phone",
    colCompany: "Company",
    colBillingAddress: "Billing address",
    clientPanel: "Client contact (order meta)",
    colClientName: "Client name",
    colClientEmail: "Client email",
    colClientPhone: "Client phone",
    firmRegPanel: "Firm registration (order meta)",
    colStateRegistration: "State registration #",
    colBarRegistration: "Bar registration #",
    colBarredForPractice: "Barred for practice",
    colGranteeMobile: "Firm portal mobile",
    colPortalAccess: "Portal product",
    colCoupons: "Coupons",
    deliveryPanel: "Delivery",
    orderPanel: "Shop order",
    processingPanel: "Provisioning",
    grantsPanel: "Grants created",
    lineItemsPanel: "Line items",
    colOrderStatus: "Order status",
    colOrderTotal: "Order total",
    colPayment: "Payment method",
    colLineId: "Line id",
    colProduct: "Product",
    colQty: "Qty",
    colLineTotal: "Line total",
    colEntitlement: "Entitlement",
    colMatter: "Matter",
    colGrantee: "Grantee",
    colProcessedAt: "Processed at",
    colAttempts: "Attempts",
    colEvent: "Event",
    colSource: "Source URL",
    colOnboarding: "Onboarding",
    colIdentity: "Identity",
    colNotification: "Notification",
    noGrants: "No grants were recorded for this delivery yet.",
    noLineItems: "No line items in the stored payload.",
    showPayload: "Show JSON body",
    hidePayload: "Hide JSON body",
    linkEntitlements: "View entitlements for this email",
    noBuyerEmail: "No buyer email in payload",
    userTypeIndividual: "Individual",
    userTypeLawFirm: "Law firm",
    detailLoading: "Loading delivery…",
    topicLabels: {
      "order.updated": "Order updated",
      "order.created": "Order created",
      "order.deleted": "Order deleted",
      "order.restored": "Order restored",
      "order.paid": "Order paid",
    },
  },
  questionnaires: {
    title: "Questionnaires",
    subtitle:
      "Open a version to read the questions. Changes are made in a draft, then published as the next version.",
    versions: "Versions",
    versionsCount: (n) => `${n} versions`,
    emptySearch: "No versions match this search.",
    empty: "No questionnaires are configured.",
    colQuestionnaire: "Questionnaire",
    colVersion: "Version",
    colContent: "Content",
    colPublished: "Published",
    colCustomers: "Customers",
    colStatus: "Status",
    synthetic: "Synthetic sample",
    live: "Live",
    notApproved: "Not approved",
    approvedCount: (n) => `${n} approved`,
    view: "View",
    hubSubtitle:
      "Each row is one questionnaire code. Live version is what new cases can bind to; open a draft to change questions, then publish.",
    hubPanelTitle: "Questionnaires",
    emptySearchHub: "No questionnaires match this search.",
    colLive: "Live",
    colDraft: "Draft",
    colType: "Type",
    srOpen: "Open",
    codePrefix: "Code:",
    retiredVersions: (n) => `${n} older retired version(s)`,
    liveVersion: (n) => `Version ${n}`,
    publishedAt: (when) => ` · published ${when}`,
    customerApproved: (n) => `Live for ${n} case type${n === 1 ? "" : "s"}`,
    syntheticNoApproval: "Synthetic test pack (no customer approval)",
    notCustomerApproved: "Not used for any case type",
    viewLiveVersion: "View live version",
    draftStatusOpen: "Open",
    draftBehind: (base, live) => ` (based on v${base}; live is v${live})`,
    draftRevision: (r) => ` · revision ${r}`,
    continueDraft: "Continue draft",
    noOpenDraft: "No open draft",
    contentSynthetic: "Synthetic / QA",
    contentProduction: "Production content",
    actionOpenDraft: "Open draft",
    actionEditQuestions: "Edit questions",
  },
  viewer: {
    versionChip: (n) => `Version ${n}`,
    approvedForCustomers: "Live for client cases",
    notApprovedForCustomers: "Not used for any case type",
    readIntroPublished:
      "Question flow, in the saved order. A condition decides which questions apply. This version is read-only; create a draft to change it. Clients keep the version they already started.",
    readIntroPublishedCopy:
      "Question flow, in the saved order. A condition decides which questions apply. This version is read-only; open the draft to edit labels and help. Clients keep the version they already started.",
    readIntroOther:
      "Question flow, in the saved order. A condition decides which questions apply. This version is read-only.",
    closePreview: "Close preview",
    preview: "Preview",
    flowTitle: "Question flow",
    emptyVersion: "This version has no questions.",
    previewNote: "Preview of the wording a client would read. Nothing is saved.",
    back: "Back",
    continue: "Continue",
    inspector: {
      advancedSummaryOk: "Advanced configuration",
      advancedSummaryBad: "Advanced configuration — checksum does not match",
      checksumOk: "Checksum matches the published content.",
      checksumBad: "Checksum does not match the published content. Do not rely on this version until it is investigated.",
      checksumLine: (stored, recomputed) => `Stored ${stored} · recomputed ${recomputed}`,
      countsLine: (sections, steps, questions, options, dependencies) =>
        `Sections ${sections} · steps ${steps} · questions ${questions} · options ${options} · dependencies ${dependencies}`,
      groupingNote:
        "Grouping is optional and is not shown to clients. It is kept for later and is not required to read or edit the question flow.",
      translationsComplete: "Every label has English and Spanish text.",
      translationGap: (where, missing) => `${where}: missing ${missing}`,
      noLookups: "No lookups are used by this version.",
      lookupMeta: (dataset, version, status, itemCount) =>
        `dataset ${dataset}, version ${version}, status ${status}, ${itemCount} items`,
      itemsWord: "items",
      repeatRange: (min, max) => `${min}–${max} items`,
      repeatKey: (key, parent) => (parent ? ` · key ${key} · inside ${parent}` : ` · key ${key}`),
      noDependencies: "No dependencies recorded.",
      noLocalizedText: "No text",
      localizedMissing: (en, es) => `EN: ${en} · ES: ${es}`,
    },
  },
  audit: {
    title: "Audit log",
    subtitle: "A record of staff changes. Accounts and questionnaires are listed separately.",
    colWhen: "When",
    colEvent: "Event",
    colBy: "Changed by",
    colApplies: "Applies to",
    colReason: "Reason",
    emptySearch: "No events match this search.",
    empty: "No events recorded yet.",
    eventCount: (n) => `${n} ${n === 1 ? "event" : "events"}`,
    staffActor: "Staff",
    systemActor: "System",
    recordFilterLabel: "Record",
    searchPlaceholder: "Event, person, or reason",
    accessPanel: "Access",
    accessHint: "Staff account and entitlement actions recorded by the access API.",
    accessIntro: "Accounts, firms, memberships, entitlements, and staff roles.",
    casesPanel: "Questionnaires and cases",
    casesHint: "Draft edits, questionnaire steps, and case progress from the case API.",
    casesIntro: "Drafts, published versions, customer approvals, and answer access.",
    recordTypes: {
      app_user: "Account",
      firm: "Firm",
      firm_membership: "Firm membership",
      entitlement: "Entitlement",
      staff_role_grant: "Staff role",
      questionnaire_version: "Questionnaire version",
      questionnaire_draft: "Questionnaire draft",
      matter: "Matter",
      matter_answer: "Answer",
    },
    exportAccessCsv: "Export access events (CSV)",
    exportCasesCsv: "Export case events (CSV)",
    exportCsvBusy: "Exporting…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
    activityFrom: "Event from",
    activityTo: "Event to",
  },
  staff: {
    title: "Staff",
    subtitle: "A person can grant only permissions they already hold.",
    activeRolesPanel: "Active roles",
    rolesCount: (n) => `${n} roles`,
    emptySearch: "No staff roles match this search.",
    empty: "No active staff roles.",
    colPerson: "Person",
    colRole: "Role",
    colGranted: "Granted",
    colReason: "Reason",
    colAction: "Action",
    exportCsv: "Export CSV (all matching rows)",
    exportCsvBusy: "Exporting…",
    exportCsvFailed: "Export failed. Check your connection and try again.",
  },
  access: {
    title: "Role access",
    subtitle: "Add roles, edit permissions, and delete roles with no assignments.",
    catalog: "Catalog",
    yourAccess: "Your access",
    staffRoles: "Staff roles",
    signedInRoles: "Signed-in roles",
    console: "Console",
    effectivePermissions: (n) => `${n} effective permissions`,
    none: "none",
    footnote:
      "Client and law-firm portal accounts are end users; only SuperAdmin may create them manually. Staff roles cannot grant platform administrator unless the grantor already holds every permission that role carries.",
    permissionsSaveFailed: "Permissions could not be saved.",
    roleCreateFailed: "The role could not be created.",
    roleDeleteFailed: "The role could not be deleted.",
    addRole: "Add role",
    colRole: "Role",
    colCode: "Code",
    colPermissions: "Permissions",
    colAssigned: "Assigned",
    colActions: "Actions",
    fixed: "Fixed",
    systemRole: "System role",
    delete: "Delete",
    granted: "Granted",
    viewTitle: (label) => `View — ${label}`,
    editTitle: (label) => `Edit — ${label}`,
    deleteTitle: (label) => `Delete ${label}`,
    permissionsCount: (n) => `${n} permissions`,
    staffAssigned: (n) => `${n} staff assigned`,
    editPermissions: "Edit permissions",
    reason: "Reason",
    saving: "Saving…",
    savePermissions: "Save permissions",
    addStaffRole: "Add staff role",
    displayName: "Display name",
    displayNamePlaceholder: "e.g. Billing reviewer",
    roleCode: "Role code",
    roleCodeHint: "Lowercase letters, numbers, and underscores.",
    creating: "Creating…",
    createRole: "Create role",
    deleteOk: "This role has no assignments. Deletion is permanent.",
    deleteBlocked: (activeGrants, revokedGrants) =>
      activeGrants
        ? `This role cannot be deleted while assignments exist (${activeGrants} active on Staff). Revoke them first, then try again.`
        : revokedGrants
          ? "This role cannot be deleted while assignments exist (historical grants remain on record)."
          : "This role cannot be deleted while assignments exist.",
    deleting: "Deleting…",
    deleteRole: "Delete role",
    colPerson: "Person",
    colStatus: "Status",
    noEmail: "No email",
    catalogNote:
      "SuperAdmin can add roles, edit module permissions, and delete roles with no assignments (Staff page). Platform administrator is fixed.",
    systemRoleLabels: {
      platform_admin: "Platform administrator",
      support: "Support",
      content: "Content",
      access_manager: "Access manager",
      case_reviewer: "Case reviewer",
      sensitive_reviewer: "Sensitive reviewer",
      questionnaire_copy: "Questionnaire copy editor",
    },
    moduleLabels: {
      Users: "Users",
      Firms: "Law firms",
      Cases: "Cases",
      Entitlements: "Entitlements",
      Questionnaires: "Questionnaires",
      Audit: "Audit",
      "Staff & roles": "Staff & roles",
      Analytics: "Analytics",
      "Purchase log": "Purchase log",
    },
    permLabels: {
      "users.view": "View users",
      "users.create_end_user": "Create end user",
      "users.create_staff": "Create staff",
      "users.manage_status": "Manage status",
      "users.delete": "Delete users",
      "firms.view": "View firms",
      "firms.manage_status": "Manage firm status",
      "firms.manage_members": "Manage members",
      "matters.view": "View cases",
      "entitlements.view": "View entitlements",
      "entitlements.adjust": "Adjust entitlements",
      "questionnaire.view": "View questionnaires",
      "questionnaire.draft": "Edit drafts",
      "questionnaire.copy_edit": "Edit label & help",
      "questionnaire.publish": "Publish versions",
      "answers.view": "View answers",
      "answers.reveal": "Reveal sensitive answers",
      "audit.view_access": "View access audit",
      "audit.view_cases": "View questionnaire & case audit",
      "staff.view": "View staff",
      "staff.manage": "Manage staff",
      "access.roles_view": "View role access",
      "access.roles_manage": "Manage role access",
      "analytics.view": "View analytics",
      "webhooks.view": "View purchase log",
    },
  },
  filters: {
    active: "Active",
    suspended: "Suspended",
    closed: "Closed",
    published: "Published",
    draft: "Draft",
    retired: "Retired",
    pending: "Pending",
    approved: "Approved",
    revoked: "Revoked",
  },
  list: {
    searchEmailName: "Email or name",
    searchNameCode: "Name or code",
    searchPackage: "Package, person, or firm",
    searchFirm: "Firm name",
    searchAudit: "Event, person, or reason",
  },
  toolbar: {
    searchLabel: "Search",
    submit: "Search",
    all: "All",
    clear: "Clear",
    statusLabel: "Status",
    roleLabel: "Role",
    recordLabel: "Record",
  },
  pager: {
    ariaLabel: "Pages",
    previous: "Previous",
    next: "Next",
    showing: (start, end, total) => `Showing ${start}–${end} of ${total}`,
  },
  actions: {
    view: "View",
    edit: "Edit",
    editCopy: "Edit copy",
    up: "Up",
    down: "Down",
    adjust: "Adjust",
    dismiss: "Dismiss",
    close: "Close",
  },
  entitlementAdjust: {
    title: "Adjust access",
    intro: "The original entitlement stays on record. This adds a new adjustment.",
    reason: "Reason",
    status: "Status",
    keepStatus: "Keep the current status",
    expiry: "Expiry",
    save: "Save adjustment",
    saving: "Saving…",
    saveFailed: "The adjustment could not be saved.",
  },
  statusLabels: {
    active: "Active",
    suspended: "Suspended",
    closed: "Closed",
    published: "Published",
    draft: "Draft",
    retired: "Retired",
    revoked: "Revoked",
    pending: "Pending",
    approved: "Approved",
    in_progress: "In progress",
    review_ready: "Review ready",
    complete: "Complete",
    generating: "Generating",
    activated: "Activated",
    succeeded: "Succeeded",
    queued: "Queued",
    processing: "Processing",
    failed: "Failed",
    ignored_setup: "Ignored (setup)",
  },
  draft: {
    chipDraft: "Draft",
    chipRevision: (n) => `Revision ${n}`,
    chipSynthetic: "Synthetic test content",
    flowIntro:
      "Question flow, in source order. Conditions decide which questions a client sees. Clients do not see groups.",
    flowTitle: "Question flow",
    saveCopy: "Save labels and help",
    saveQuestion: "Save question",
    addQuestion: "Add question",
    addDifferent: "Add a different question",
    checkDraft: "Check draft",
    previewOrder: "Preview order",
    publishVersion: "Publish version",
    feedbackPreview: "Preview order",
    feedbackStatus: "Status",
    emptyFlowCopy: "This draft has no questions yet.",
    emptyFlow: "No questions yet. Add the first one below.",
    pickQuestionCopy: "Choose a question below to edit its English and Spanish label and help.",
  },
};

const ES: AdminPortalCopy = {
  common: {
    noEmail: "Sin correo",
    unassigned: "Sin asignar",
    client: "Cliente",
    account: "Cuenta",
    thisCase: "este caso",
    revision: "revisión",
    platformAdmin: "administrador de plataforma",
    platformLoadFailed: "No se pudieron cargar los datos de la plataforma.",
    until: "hasta",
    membersActive: (n) => `${n} activos`,
  },
  nav: {
    overview: "Resumen",
    users: "Usuarios",
    firms: "Despachos",
    firmUsers: "Usuarios de despacho",
    cases: "Casos",
    entitlements: "Accesos",
    questionnaires: "Cuestionarios",
    audit: "Auditoría",
    staff: "Personal",
    roleAccess: "Acceso por rol",
    analytics: "Analítica",
    webhooks: "Registro de compras",
    documents: "Documentos",
    notifications: "Notificaciones",
    support: "Soporte",
    pendingNote: "Integración pendiente",
  },
  role: { superAdmin: "SuperAdmin", adminStaff: "Personal administrativo" },
  stats: {
    users: "Usuarios",
    firms: "Despachos",
    cases: "Casos",
    entitlements: "Accesos",
    usersHintDb: "Cuentas en Postgres",
    firmsHintDb: "Despachos locales, no orgs de PropelAuth",
    casesHintDb: "Casos en la plataforma",
    entitlementsHintDb: "Accesos activos a la aplicación",
    usersHintShort: "Cuentas",
    firmsHintShort: "Despachos",
    casesHintShort: "Casos en la plataforma",
    entitlementsHintShort: "Accesos activos",
  },
  dashboard: {
    title: "Centro de operaciones",
    subtitle:
      "Totales de plataforma en la base de datos. Los KPI de compromiso y desgloses están en Analítica.",
    accessPanel: "Acceso",
    accessBody:
      "Este acceso puede ver todas las cuentas y todos los casos. Los accesos de cliente y despacho no pueden abrir este portal.",
    activityWindowHint:
      "Los totales reflejan solo registros con actividad en el intervalo elegido (UTC). Borre las fechas para ver totales históricos.",
    analyticsPanel: "Compromiso del cuestionario",
    analyticsTeaser:
      "KPI iniciado / sin iniciar / abierto / completo, ventanas de casos nuevos, filtros, % de progreso y exportación CSV están en Analítica — no se duplican aquí.",
    openFullAnalytics: "Abrir analítica",
    recentActivityPanel: "Actividad reciente de casos",
    recentActivityEmpty: "Ningún caso coincide con esta vista.",
    colLastUpdated: "Última actualización",
  },
  analytics: {
    title: "Analítica",
    subtitle: "Solo compromiso y tendencias — los totales están en Resumen; los directorios en Usuarios y Casos.",
    scopePanel: "Alcance",
    scopeBody: "Estos totales provienen de la base de datos de la aplicación. Las compras permanecen en la tienda en línea.",
    engagementPanel: "Compromiso de casos",
    engagementSubtitle:
      "Totales de compromiso de casos en la plataforma. Abra el directorio de casos para buscar, filtrar y exportar.",
    notStarted: "Por hacer",
    notStartedHint: "Estado borrador",
    openCases: "En curso",
    openCasesHint: "En curso, listo para revisión o generando",
    completeCases: "Completos",
    completeCasesHint: "Estado completo",
    otherStatus: "Otro estado",
    otherStatusHint: "Estados fuera del ciclo habitual",
    ownerPanel: "Casos por titular",
    ownerIndividual: "Propiedad individual",
    ownerFirm: "Casos de clientes del despacho",
    ownerUnassigned: "Sin titular registrado",
    localePanel: "Casos por idioma",
    localeNone: "Aún no hay casos.",
    recentPanel: "Casos nuevos",
    recentPanelHint: "Los totales usan matters.created_at (UTC).",
    recentList: (n) => `${n} en este período`,
    recentCaption7: (n) => `${n} caso${n === 1 ? "" : "s"} creado${n === 1 ? "" : "s"} en los últimos 7 días`,
    recentCaption30: (n) => `${n} caso${n === 1 ? "" : "s"} creado${n === 1 ? "" : "s"} en los últimos 30 días`,
    recentTab7Hint: "Ventana móvil de 7 días por fecha de creación",
    recentTab30Hint: "Ventana móvil de 30 días por fecha de creación",
    recentEmpty: "No se crearon casos en este período.",
    recentTab7: "Últimos 7 días",
    recentTab30: "Últimos 30 días",
    colCreated: "Creado",
    colProgress: "Progreso",
    colSection: "Sección",
    colLastActivity: "Última actividad",
    colDocStatus: "Documentos",
    exportCsv: "Exportar CSV (todas las filas)",
    exportCsvBusy: "Exportando…",
    exportCsvFailed: "No se pudo exportar. Compruebe la conexión e inténtelo de nuevo.",
    progressUnavailable: "—",
    openCasesDirectory: "Abrir directorio de casos",
    mattersListPanel: "Casos filtrados",
    searchPlaceholder: "Cliente, correo, despacho o paquete",
    engagementFilterLabel: "Compromiso",
    windowFilterLabel: "Creado",
    localeFilterLabel: "Idioma",
    ownerFilterLabel: "Titular",
    filterDateHint: "La ventana usa created_at salvo fechas de actividad (entonces updated_at, UTC).",
    started: "Iniciados",
    startedHint: "Cualquier estado distinto de borrador",
    emptySearch: "Ningún caso coincide con estos filtros.",
    listLoadFailed:
      "No se pudo cargar la lista de casos. Reconstruya la imagen Access API (endpoint analytics/matters) y actualice.",
    jurisdictionPanel: "Casos por jurisdicción",
    matterTypePanel: "Casos por tipo de asunto",
    casePackagePanel: "Casos por paquete",
    staffRolesPanel: "Personal activo por rol",
    breakdownEmpty: "No hay filas que mostrar.",
    breakdownSectionTitle: "Desgloses",
  },
  users: {
    title: "Usuarios",
    subtitle: "Quién puede abrir cada portal. Las contraseñas permanecen en PropelAuth.",
    directory: "Directorio",
    accounts: (n) => `${n} cuentas`,
    portalFilterLabel: "Portal",
    portalOptions: { client: "Cliente", firm: "Despacho", staff: "Consola staff" },
    portalAccessSuperAdmin: "Superadmin",
    portalAccessAdminStaff: "Staff admin",
    portalAccessNone: "Sin portal",
    exportCsv: "Exportar CSV (todas las filas coincidentes)",
    exportCsvBusy: "Exportando…",
    exportCsvFailed: "No se pudo exportar. Compruebe la conexión e inténtelo de nuevo.",
    emptySearch: "Ninguna cuenta coincide con esta búsqueda.",
    empty: "Aún no hay cuentas.",
    colPerson: "Persona",
    colEmail: "Correo",
    colName: "Nombre",
    colPortals: "Portales",
    colLawFirm: "Despacho",
    colFirmClients: "Clientes del despacho",
    colStatus: "Estado",
    colCreated: "Creado",
    colLastUpdated: "Última actualización",
    colAccount: "Cuenta",
    colActions: "Acciones",
    viewUserDetail: "Ver detalle",
    membershipsPanel: "Membresías de despacho",
    entitlementsPanel: "Accesos",
    entitlementsNote: "Solo acceso a la aplicación. Las compras se gestionan en la tienda en línea.",
    noMemberships: "Sin membresías de despacho.",
    noEntitlements: "Sin accesos.",
    userPanelFallback: "Usuario",
  },
  user: {
    title: "Usuario",
    subtitle: "El estado de la cuenta se guarda aquí. La contraseña no.",
  },
  userDetail: {
    loadFailed: "No se pudo cargar esta cuenta.",
    loading: "Cargando esta cuenta…",
    revision: "revisión",
    platformAdmin: "administrador de plataforma",
    userId: "ID de usuario",
    language: "Idioma preferido",
    portalAccess: "Acceso al portal",
    staffRoles: "Roles de personal",
    firmClients: "Clientes en portal de despacho",
    noStaffRoles: "Sin roles de personal activos.",
    membershipFirmStatus: "Estado del despacho",
    matterId: "Caso",
  },
  firms: {
    title: "Despachos",
    subtitle: "Suspender un despacho bloquea solo el acceso del despacho.",
    listPanel: "Despachos",
    firmsCount: (n) => `${n} despachos`,
    emptySearch: "Ningún despacho coincide con esta búsqueda.",
    empty: "Aún no hay despachos.",
    colFirm: "Despacho",
    colMembers: "Miembros",
    colStatus: "Estado",
    membersPanel: "Miembros",
    firmPanelFallback: "Despacho",
    firmUsersListPanel: "Usuarios de despacho",
    firmUsersCount: (n) => `${n} usuarios de despacho`,
    colLawFirmUser: "Usuario de despacho",
    colOrganization: "Organización",
    emptyFirmUsers: "Aún no hay usuarios del portal de despacho.",
    emptyFirmUsersSearch: "Ningún usuario de despacho coincide con esta búsqueda.",
    clientsPanel: "Clientes",
    emptyClients: "Este despacho aún no tiene clientes agregados.",
    firmUserClientsSubtitle: "Casos de clientes que este usuario puede ver en el portal de despacho.",
    viewClientsDetail: "Ver detalle",
    colClients: "Clientes",
    colDetail: "",
    colCreated: "Creado",
    firmFilterLabel: "Despacho",
    firmFilterAll: "Todos los despachos",
    exportCsv: "Exportar CSV (todas las filas coincidentes)",
    exportCsvBusy: "Exportando…",
    exportCsvFailed: "No se pudo exportar. Compruebe la conexión e inténtelo de nuevo.",
  },
  firm: {
    title: "Despacho",
    subtitle: "Los cambios de membresía no modifican la cuenta personal de la persona.",
    membersPanel: "Miembros",
    firmPanelFallback: "Despacho",
  },
  cases: {
    title: "Casos",
    subtitle: "Todos los casos de la plataforma, clientes individuales y despachos.",
    listPanel: "Todos los casos",
    casesCount: (n) => `${n} casos`,
    emptySearch: "Ningún caso coincide con esta búsqueda.",
    empty: "Aún no hay casos.",
    colClient: "Cliente",
    colPlace: "Lugar",
    colPackage: "Paquete",
    colOwnerType: "Tipo",
    colPortalAccount: "Cuenta del portal",
    colLawFirm: "Despacho",
    colHandledBy: "Gestionado por",
    colStatus: "Estado",
    colQuestionnaire: "Cuestionario",
    ownerFilterLabel: "Gestionado por",
    ownerIndividual: "Cliente individual",
    ownerFirm: "Cliente de despacho",
    searchPlaceholder: "Cliente, despacho o correo",
    searchPlaceholderWide: "Cliente, correo, despacho o paquete",
    tabQuestionnaireActivated: "Activados",
    tabQuestionnaireNotActivated: "Sin activar",
    emptyQuestionnaireActivated: "Ningún caso tiene el cuestionario activado.",
    emptyQuestionnaireNotActivated: "Ningún caso está esperando activar el cuestionario.",
    exportCsv: "Exportar CSV (todas las filas coincidentes)",
    exportCsvBusy: "Preparando exportación…",
    exportCsvFailed: "No se pudo exportar. Compruebe la conexión e inténtelo de nuevo.",
    fullDataShow: "Ver datos completos",
    fullDataHide: "Columnas compactas",
    dataRefreshedLine: (when) => `Progreso actualizado ${when} (UTC).`,
    progressSourceUnavailable: "El progreso del cuestionario no está disponible temporalmente.",
    activityFrom: "Actividad desde",
    activityTo: "Actividad hasta",
    colLastUpdated: "Última actualización",
  },
  caseDetail: {
    title: "Caso",
    subtitle: "Progreso y respuestas. Las respuestas sensibles permanecen ocultas hasta revelarlas.",
    questionnairePanel: "Cuestionario",
    answersPanel: "Respuestas",
    casePanelFallback: "Caso",
  },
  questionnairePages: {
    readTitle: "Cuestionario",
    readSubtitle:
      "Lea las preguntas por sección. Una versión publicada permanece hasta que se publica un borrador.",
    versionErrorPanel: "Versión del cuestionario",
    editDraftTitle: "Editar borrador",
    editCopyTitle: "Editar textos del cuestionario",
    draftSubtitleEdit:
      "Lea las preguntas por sección. Publicar crea la siguiente versión para casos nuevos. Un caso ya iniciado conserva su versión.",
    draftSubtitleCopyCanPublish:
      "Cambie etiquetas y ayuda en inglés y español, luego publique para que los casos nuevos vean el texto. Los casos ya iniciados conservan su versión.",
    draftSubtitleCopyNoPublish:
      "Puede cambiar etiquetas y ayuda en borradores abiertos. Alguien con permiso de publicación debe publicar antes de que los clientes vean los cambios.",
    draftErrorPanel: "Borrador",
    questionsTitle: "Preguntas",
  },
  entitlements: {
    title: "Accesos",
    subtitle: "Acceso a la aplicación. Las compras se gestionan en la tienda en línea.",
    panelTitle: "Registros de acceso",
    recordsCount: (n) => `${n} registros`,
    searchPlaceholder: "Paquete, persona o despacho",
    colPackage: "Paquete",
    colHolder: "Titular",
    colAudience: "Tipo de acceso",
    colPortalAccount: "Cuenta del portal",
    colLawFirm: "Despacho",
    colClientCase: "Caso cliente",
    colStatus: "Estado",
    colCreated: "Otorgado",
    colExpires: "Vence",
    colAction: "Acción",
    tabActive: "Activos",
    tabRemoved: "Eliminados",
    audienceIndividual: "Individual",
    audienceFirm: "Despacho",
    noExpiry: "Sin vencimiento",
    unassigned: "Sin asignar",
    emptySearch: "Ningún registro coincide con esta búsqueda.",
    empty: "Aún no hay registros de acceso.",
    emptyActive: "No hay accesos activos.",
    emptyRemoved: "No hay accesos eliminados.",
    pendingPortalAccount: "Inicio de sesión pendiente",
    audienceFilterLabel: "Tipo de acceso",
    exportCsv: "Exportar CSV (todas las filas coincidentes)",
    exportCsvBusy: "Exportando…",
    exportCsvFailed: "No se pudo exportar. Compruebe la conexión e inténtelo de nuevo.",
    activityFrom: "Evento desde",
    activityTo: "Evento hasta",
    precedenceIntro:
      "El último ajuste prevalece en cada campo. Estado y vencimiento son independientes; el registro de acceso original se conserva.",
  },
  webhooks: {
    title: "Registro de compras",
    subtitle: "Cada POST verificado de la tienda guardado al ingestar (cuerpo, estado, errores).",
    panelTitle: "Entregas en bandeja",
    recordsCount: (n) => `${n} entregas`,
    searchPlaceholder: "Id de entrega, tema o id de pedido",
    colReceived: "Recibido",
    colDelivery: "Id entrega",
    colOrderId: "Pedido de tienda",
    colTopic: "Tema",
    colStatus: "Proceso",
    colPayload: "Cuerpo",
    colBuyer: "Correo comprador",
    viewDetail: "Ver detalles",
    statusFilterLabel: "Estado de proceso",
    topicFilterLabel: "Tema",
    orderFilterLabel: "Id pedido de tienda",
    orderFilterPlaceholder: "Nº de pedido exacto",
    exportCsv: "Exportar CSV (filas coincidentes)",
    exportCsvBusy: "Exportando…",
    exportCsvFailed: "La exportación falló. Compruebe la conexión e inténtelo de nuevo.",
    receivedFrom: "Recibido desde",
    receivedTo: "Recibido hasta",
    emptySearch: "Ninguna entrega coincide con esta búsqueda.",
    empty: "Aún no hay entregas de compra.",
    hasPayload: "Guardado",
    noPayload: "Sin cuerpo",
    detailTitle: "Entrega de compra",
    detailSubtitle: "JSON crudo de la tienda (mismos bytes que usa el reconcile).",
    payloadPanel: "Cuerpo POST (JSON)",
    payloadMissing: "No se guardó la carga (ping de configuración o retención).",
    buyerPanel: "Comprador parseado",
    errorPanel: "Último error",
    backToList: "Volver al registro de compras",
    metaDelivery: "Id de entrega",
    metaCorrelation: "Id solicitud",
    colPropelAuth: "Id usuario PropelAuth",
    colUserType: "Tipo de usuario",
    colBillingName: "Nombre de facturación",
    colBillingPhone: "Teléfono de facturación",
    colCompany: "Empresa",
    colBillingAddress: "Dirección de facturación",
    clientPanel: "Contacto del cliente (meta del pedido)",
    colClientName: "Nombre del cliente",
    colClientEmail: "Correo del cliente",
    colClientPhone: "Teléfono del cliente",
    firmRegPanel: "Registro del bufete (meta del pedido)",
    colStateRegistration: "N.º registro estatal",
    colBarRegistration: "N.º registro colegio",
    colBarredForPractice: "Inhabilitado para ejercer",
    colGranteeMobile: "Móvil portal bufete",
    colPortalAccess: "Producto portal",
    colCoupons: "Cupones",
    deliveryPanel: "Entrega",
    orderPanel: "Pedido de tienda",
    processingPanel: "Aprovisionamiento",
    grantsPanel: "Accesos creados",
    lineItemsPanel: "Líneas",
    colOrderStatus: "Estado del pedido",
    colOrderTotal: "Total del pedido",
    colPayment: "Método de pago",
    colLineId: "Id línea",
    colProduct: "Producto",
    colQty: "Cant.",
    colLineTotal: "Total línea",
    colEntitlement: "Acceso",
    colMatter: "Expediente",
    colGrantee: "Beneficiario",
    colProcessedAt: "Procesado",
    colAttempts: "Intentos",
    colEvent: "Evento",
    colSource: "URL origen",
    colOnboarding: "Onboarding",
    colIdentity: "Identidad",
    colNotification: "Notificación",
    noGrants: "Aún no hay accesos registrados para esta entrega.",
    noLineItems: "No hay líneas en la carga guardada.",
    showPayload: "Mostrar JSON",
    hidePayload: "Ocultar JSON",
    linkEntitlements: "Ver accesos de este correo",
    noBuyerEmail: "Sin correo del comprador en la carga",
    userTypeIndividual: "Individual",
    userTypeLawFirm: "Despacho",
    detailLoading: "Cargando entrega…",
    topicLabels: {
      "order.updated": "Pedido actualizado",
      "order.created": "Pedido creado",
      "order.deleted": "Pedido eliminado",
      "order.restored": "Pedido restaurado",
      "order.paid": "Pedido pagado",
    },
  },
  questionnaires: {
    title: "Cuestionarios",
    subtitle:
      "Abra una versión para leer las preguntas. Los cambios se hacen en un borrador y luego se publican como la siguiente versión.",
    versions: "Versiones",
    versionsCount: (n) => `${n} versiones`,
    emptySearch: "Ninguna versión coincide con esta búsqueda.",
    empty: "No hay cuestionarios configurados.",
    colQuestionnaire: "Cuestionario",
    colVersion: "Versión",
    colContent: "Contenido",
    colPublished: "Publicado",
    colCustomers: "Clientes",
    colStatus: "Estado",
    synthetic: "Muestra sintética",
    live: "Producción",
    notApproved: "Sin aprobación",
    approvedCount: (n) => `${n} aprobados`,
    view: "Ver",
    hubSubtitle:
      "Cada fila es un código de cuestionario. La versión en producción es la que pueden vincular los casos nuevos; abra un borrador para cambiar preguntas y publíquelo.",
    hubPanelTitle: "Cuestionarios",
    emptySearchHub: "Ningún cuestionario coincide con esta búsqueda.",
    colLive: "Producción",
    colDraft: "Borrador",
    colType: "Tipo",
    srOpen: "Abrir",
    codePrefix: "Código:",
    retiredVersions: (n) => `${n} versión(es) retirada(s) anterior(es)`,
    liveVersion: (n) => `Versión ${n}`,
    publishedAt: (when) => ` · publicado ${when}`,
    customerApproved: (n) => `En producción para ${n} tipo${n === 1 ? "" : "s"} de caso`,
    syntheticNoApproval: "Paquete sintético de prueba (sin aprobación de clientes)",
    notCustomerApproved: "No se usa para ningún tipo de caso",
    viewLiveVersion: "Ver versión en producción",
    draftStatusOpen: "Abierto",
    draftBehind: (base, live) => ` (basado en v${base}; producción es v${live})`,
    draftRevision: (r) => ` · revisión ${r}`,
    continueDraft: "Continuar borrador",
    noOpenDraft: "Sin borrador abierto",
    contentSynthetic: "Sintético / QA",
    contentProduction: "Contenido de producción",
    actionOpenDraft: "Abrir borrador",
    actionEditQuestions: "Editar preguntas",
  },
  viewer: {
    versionChip: (n) => `Versión ${n}`,
    approvedForCustomers: "En producción para casos de clientes",
    notApprovedForCustomers: "No se usa para ningún tipo de caso",
    readIntroPublished:
      "Flujo de preguntas, en el orden guardado. Una condición decide qué preguntas aplican. Esta versión es solo lectura; cree un borrador para cambiarla. Los clientes conservan la versión que ya iniciaron.",
    readIntroPublishedCopy:
      "Flujo de preguntas, en el orden guardado. Una condición decide qué preguntas aplican. Esta versión es solo lectura; abra el borrador para editar etiquetas y ayuda. Los clientes conservan la versión que ya iniciaron.",
    readIntroOther:
      "Flujo de preguntas, en el orden guardado. Una condición decide qué preguntas aplican. Esta versión es solo lectura.",
    closePreview: "Cerrar vista previa",
    preview: "Vista previa",
    flowTitle: "Flujo de preguntas",
    emptyVersion: "Esta versión no tiene preguntas.",
    previewNote: "Vista previa del texto que leería un cliente. No se guarda nada.",
    back: "Atrás",
    continue: "Continuar",
    inspector: {
      advancedSummaryOk: "Configuración avanzada",
      advancedSummaryBad: "Configuración avanzada — la suma de comprobación no coincide",
      checksumOk: "La suma de comprobación coincide con el contenido publicado.",
      checksumBad:
        "La suma de comprobación no coincide con el contenido publicado. No confíe en esta versión hasta investigarla.",
      checksumLine: (stored, recomputed) => `Almacenada ${stored} · recalculada ${recomputed}`,
      countsLine: (sections, steps, questions, options, dependencies) =>
        `Secciones ${sections} · pasos ${steps} · preguntas ${questions} · opciones ${options} · dependencias ${dependencies}`,
      groupingNote:
        "La agrupación es opcional y no se muestra a los clientes. Se conserva para más adelante y no es obligatoria para leer o editar el flujo.",
      translationsComplete: "Todas las etiquetas tienen texto en inglés y español.",
      translationGap: (where, missing) => `${where}: falta ${missing}`,
      noLookups: "Esta versión no usa tablas de consulta.",
      lookupMeta: (dataset, version, status, itemCount) =>
        `conjunto ${dataset}, versión ${version}, estado ${status}, ${itemCount} elementos`,
      itemsWord: "elementos",
      repeatRange: (min, max) => `${min}–${max} elementos`,
      repeatKey: (key, parent) => (parent ? ` · clave ${key} · dentro de ${parent}` : ` · clave ${key}`),
      noDependencies: "No hay dependencias registradas.",
      noLocalizedText: "Sin texto",
      localizedMissing: (en, es) => `EN: ${en} · ES: ${es}`,
    },
  },
  audit: {
    title: "Registro de auditoría",
    subtitle: "Registro de cambios del personal. Cuentas y cuestionarios se listan por separado.",
    colWhen: "Cuándo",
    colEvent: "Evento",
    colBy: "Cambiado por",
    colApplies: "Aplica a",
    colReason: "Motivo",
    emptySearch: "Ningún evento coincide con esta búsqueda.",
    empty: "Aún no hay eventos registrados.",
    eventCount: (n) => `${n} ${n === 1 ? "evento" : "eventos"}`,
    staffActor: "Personal",
    systemActor: "Sistema",
    recordFilterLabel: "Registro",
    searchPlaceholder: "Evento, persona o motivo",
    accessPanel: "Acceso",
    accessHint: "Acciones de cuentas del personal y accesos registradas por la API de acceso.",
    accessIntro: "Cuentas, despachos, membresías, accesos y roles del personal.",
    casesPanel: "Cuestionarios y casos",
    casesHint: "Ediciones de borrador, pasos del cuestionario y progreso del caso desde la API de casos.",
    casesIntro: "Borradores, versiones publicadas, aprobaciones de clientes y acceso a respuestas.",
    recordTypes: {
      app_user: "Cuenta",
      firm: "Despacho",
      firm_membership: "Membresía de despacho",
      entitlement: "Acceso",
      staff_role_grant: "Rol del personal",
      questionnaire_version: "Versión de cuestionario",
      questionnaire_draft: "Borrador de cuestionario",
      matter: "Caso",
      matter_answer: "Respuesta",
    },
    exportAccessCsv: "Exportar eventos de acceso (CSV)",
    exportCasesCsv: "Exportar eventos de casos (CSV)",
    exportCsvBusy: "Exportando…",
    exportCsvFailed: "No se pudo exportar. Compruebe la conexión e inténtelo de nuevo.",
    activityFrom: "Evento desde",
    activityTo: "Evento hasta",
  },
  staff: {
    title: "Personal",
    subtitle: "Una persona solo puede otorgar permisos que ya tiene.",
    activeRolesPanel: "Roles activos",
    rolesCount: (n) => `${n} roles`,
    emptySearch: "Ningún rol del personal coincide con esta búsqueda.",
    empty: "No hay roles activos del personal.",
    colPerson: "Persona",
    colRole: "Rol",
    colGranted: "Otorgado",
    colReason: "Motivo",
    colAction: "Acción",
    exportCsv: "Exportar CSV (todas las filas coincidentes)",
    exportCsvBusy: "Exportando…",
    exportCsvFailed: "No se pudo exportar. Compruebe la conexión e inténtelo de nuevo.",
  },
  access: {
    title: "Acceso por rol",
    subtitle: "Agregar roles, editar permisos y eliminar roles sin asignaciones.",
    catalog: "Catálogo",
    yourAccess: "Su acceso",
    staffRoles: "Roles del personal",
    signedInRoles: "Roles de la sesión",
    console: "Consola",
    effectivePermissions: (n) => `${n} permisos efectivos`,
    none: "ninguno",
    footnote:
      "Las cuentas de cliente y despacho son usuarios finales; solo SuperAdmin puede crearlas manualmente. Los roles del personal no pueden otorgar administrador de plataforma a menos que quien otorga ya tenga todos los permisos de ese rol.",
    permissionsSaveFailed: "No se pudieron guardar los permisos.",
    roleCreateFailed: "No se pudo crear el rol.",
    roleDeleteFailed: "No se pudo eliminar el rol.",
    addRole: "Agregar rol",
    colRole: "Rol",
    colCode: "Código",
    colPermissions: "Permisos",
    colAssigned: "Asignados",
    colActions: "Acciones",
    fixed: "Fijo",
    systemRole: "Rol del sistema",
    delete: "Eliminar",
    granted: "Otorgado",
    viewTitle: (label) => `Ver — ${label}`,
    editTitle: (label) => `Editar — ${label}`,
    deleteTitle: (label) => `Eliminar ${label}`,
    permissionsCount: (n) => `${n} permisos`,
    staffAssigned: (n) => `${n} personal asignado`,
    editPermissions: "Editar permisos",
    reason: "Motivo",
    saving: "Guardando…",
    savePermissions: "Guardar permisos",
    addStaffRole: "Agregar rol del personal",
    displayName: "Nombre visible",
    displayNamePlaceholder: "p. ej. Revisor de facturación",
    roleCode: "Código del rol",
    roleCodeHint: "Minúsculas, números y guiones bajos.",
    creating: "Creando…",
    createRole: "Crear rol",
    deleteOk: "Este rol no tiene asignaciones. La eliminación es permanente.",
    deleteBlocked: (activeGrants, revokedGrants) =>
      activeGrants
        ? `Este rol no se puede eliminar mientras existan asignaciones (${activeGrants} activas en Personal). Revóquelas primero y vuelva a intentarlo.`
        : revokedGrants
          ? "Este rol no se puede eliminar mientras existan asignaciones (quedan otorgamientos históricos en el registro)."
          : "Este rol no se puede eliminar mientras existan asignaciones.",
    deleting: "Eliminando…",
    deleteRole: "Eliminar rol",
    colPerson: "Persona",
    colStatus: "Estado",
    noEmail: "Sin correo",
    catalogNote:
      "SuperAdmin puede agregar roles, editar permisos por módulo y eliminar roles sin asignaciones (página Personal). El administrador de plataforma es fijo.",
    systemRoleLabels: {
      platform_admin: "Administrador de plataforma",
      support: "Soporte",
      content: "Contenido",
      access_manager: "Gestor de acceso",
      case_reviewer: "Revisor de casos",
      sensitive_reviewer: "Revisor de datos sensibles",
      questionnaire_copy: "Editor de textos del cuestionario",
    },
    moduleLabels: {
      Users: "Usuarios",
      Firms: "Despachos",
      Cases: "Casos",
      Entitlements: "Accesos",
      Questionnaires: "Cuestionarios",
      Audit: "Auditoría",
      "Staff & roles": "Personal y roles",
      Analytics: "Analítica",
      "Purchase log": "Registro de compras",
    },
    permLabels: {
      "users.view": "Ver usuarios",
      "users.create_end_user": "Crear usuario final",
      "users.create_staff": "Crear personal",
      "users.manage_status": "Gestionar estado",
      "users.delete": "Eliminar usuarios",
      "firms.view": "Ver despachos",
      "firms.manage_status": "Gestionar estado del despacho",
      "firms.manage_members": "Gestionar miembros",
      "matters.view": "Ver casos",
      "entitlements.view": "Ver accesos",
      "entitlements.adjust": "Ajustar accesos",
      "questionnaire.view": "Ver cuestionarios",
      "questionnaire.draft": "Editar borradores",
      "questionnaire.copy_edit": "Editar etiqueta y ayuda",
      "questionnaire.publish": "Publicar versiones",
      "answers.view": "Ver respuestas",
      "answers.reveal": "Revelar respuestas sensibles",
      "audit.view_access": "Ver auditoría de acceso",
      "audit.view_cases": "Ver auditoría de cuestionarios y casos",
      "staff.view": "Ver personal",
      "staff.manage": "Gestionar personal",
      "access.roles_view": "Ver acceso por rol",
      "access.roles_manage": "Gestionar acceso por rol",
      "analytics.view": "Ver analítica",
      "webhooks.view": "Ver registro de compras",
    },
  },
  filters: {
    active: "Activo",
    suspended: "Suspendido",
    closed: "Cerrado",
    published: "Publicado",
    draft: "Borrador",
    retired: "Retirado",
    pending: "Pendiente",
    approved: "Aprobado",
    revoked: "Revocado",
  },
  list: {
    searchEmailName: "Correo o nombre",
    searchNameCode: "Nombre o código",
    searchPackage: "Paquete, persona o despacho",
    searchFirm: "Nombre del despacho",
    searchAudit: "Evento, persona o motivo",
  },
  toolbar: {
    searchLabel: "Buscar",
    submit: "Buscar",
    all: "Todos",
    clear: "Limpiar",
    statusLabel: "Estado",
    roleLabel: "Rol",
    recordLabel: "Registro",
  },
  pager: {
    ariaLabel: "Páginas",
    previous: "Anterior",
    next: "Siguiente",
    showing: (start, end, total) => `Mostrando ${start}–${end} de ${total}`,
  },
  actions: {
    view: "Ver",
    edit: "Editar",
    editCopy: "Editar textos",
    up: "Subir",
    down: "Bajar",
    adjust: "Ajustar",
    dismiss: "Cerrar",
    close: "Cerrar",
  },
  entitlementAdjust: {
    title: "Ajustar acceso",
    intro: "El acceso original permanece registrado. Esto agrega un nuevo ajuste.",
    reason: "Motivo",
    status: "Estado",
    keepStatus: "Mantener el estado actual",
    expiry: "Vencimiento",
    save: "Guardar ajuste",
    saving: "Guardando…",
    saveFailed: "No se pudo guardar el ajuste.",
  },
  statusLabels: {
    active: "Activo",
    suspended: "Suspendido",
    closed: "Cerrado",
    published: "Publicado",
    draft: "Borrador",
    retired: "Retirado",
    revoked: "Revocado",
    pending: "Pendiente",
    approved: "Aprobado",
    in_progress: "En progreso",
    review_ready: "Listo para revisión",
    complete: "Completo",
    generating: "Generando",
    activated: "Activado",
    succeeded: "Correcto",
    queued: "En cola",
    processing: "Procesando",
    failed: "Fallido",
    ignored_setup: "Ignorado (config.)",
  },
  draft: {
    chipDraft: "Borrador",
    chipRevision: (n) => `Revisión ${n}`,
    chipSynthetic: "Contenido de prueba sintético",
    flowIntro:
      "Flujo de preguntas, en orden de origen. Las condiciones deciden qué preguntas ve un cliente. Los clientes no ven grupos.",
    flowTitle: "Flujo de preguntas",
    saveCopy: "Guardar etiquetas y ayuda",
    saveQuestion: "Guardar pregunta",
    addQuestion: "Agregar pregunta",
    addDifferent: "Agregar otra pregunta",
    checkDraft: "Verificar borrador",
    previewOrder: "Vista previa del orden",
    publishVersion: "Publicar versión",
    feedbackPreview: "Vista previa del orden",
    feedbackStatus: "Estado",
    emptyFlowCopy: "Este borrador aún no tiene preguntas.",
    emptyFlow: "Aún no hay preguntas. Agregue la primera abajo.",
    pickQuestionCopy: "Elija una pregunta abajo para editar su etiqueta y ayuda en inglés y español.",
  },
};

export function adminPortalCopy(language: AppLanguage): AdminPortalCopy {
  return pickLang(language, EN, ES);
}

export function adminStatusFilters(language: AppLanguage) {
  const f = adminPortalCopy(language).filters;
  return [
    { value: "active", label: f.active },
    { value: "suspended", label: f.suspended },
    { value: "closed", label: f.closed },
  ] as const;
}

export function adminUserPortalFilters(language: AppLanguage) {
  const p = adminPortalCopy(language).users.portalOptions;
  return [
    { value: "client", label: p.client },
    { value: "firm", label: p.firm },
    { value: "staff", label: p.staff },
  ] as const;
}

export function adminEntitlementAudienceFilters(language: AppLanguage) {
  const e = adminPortalCopy(language).entitlements;
  return [
    { value: "individual", label: e.audienceIndividual },
    { value: "firm", label: e.audienceFirm },
  ] as const;
}

export function adminQuestionnaireStatusFilters(language: AppLanguage) {
  const f = adminPortalCopy(language).filters;
  return [
    { value: "published", label: f.published },
    { value: "draft", label: f.draft },
    { value: "retired", label: f.retired },
  ] as const;
}

export function adminEntitlementStatusFilters(language: AppLanguage) {
  const f = adminPortalCopy(language).filters;
  return [
    { value: "active", label: f.active },
    { value: "revoked", label: f.revoked },
  ] as const;
}

const WEBHOOK_PROCESSING_STATUSES = ["succeeded", "queued", "processing", "failed", "ignored_setup"] as const;

const WEBHOOK_TOPICS = ["order.updated", "order.created", "order.deleted", "order.restored", "order.paid"] as const;

export function adminWebhookProcessingLabel(status: string, language: AppLanguage): string {
  const labels = adminPortalCopy(language).statusLabels;
  return labels[status] ?? status.replaceAll("_", " ");
}

export function adminWebhookTopicLabel(topic: string, language: AppLanguage): string {
  const trimmed = topic.trim();
  if (!trimmed) return "";
  const labels = adminPortalCopy(language).webhooks.topicLabels;
  return labels[trimmed] ?? trimmed;
}

export type AdminPortalAccessUser = {
  is_platform_admin: boolean;
  has_staff: boolean;
  has_firm: boolean;
  has_client: boolean;
};

export function adminPortalAccessLabel(user: AdminPortalAccessUser, language: AppLanguage): string {
  const u = adminPortalCopy(language).users;
  const parts: string[] = [];
  if (user.is_platform_admin) {
    parts.push(u.portalAccessSuperAdmin);
  } else if (user.has_staff) {
    parts.push(u.portalAccessAdminStaff);
  }
  if (user.has_firm) {
    parts.push(u.portalOptions.firm);
  }
  if (user.has_client) {
    parts.push(u.portalOptions.client);
  }
  return parts.length > 0 ? parts.join(" · ") : u.portalAccessNone;
}

export function adminWebhookStatusFilters(language: AppLanguage) {
  const labels = adminPortalCopy(language).statusLabels;
  return WEBHOOK_PROCESSING_STATUSES.map((value) => ({
    value,
    label: labels[value] ?? value,
  }));
}

export function adminWebhookTopicFilters(language: AppLanguage, toolbarAll: string) {
  return [
    { value: "", label: toolbarAll },
    ...WEBHOOK_TOPICS.map((value) => ({ value, label: adminWebhookTopicLabel(value, language) })),
  ];
}

export function adminFirmStatusFilters(language: AppLanguage) {
  const f = adminPortalCopy(language).filters;
  return [
    { value: "pending", label: f.pending },
    { value: "approved", label: f.approved },
    { value: "suspended", label: f.suspended },
  ] as const;
}

export function adminAnalyticsEngagementFilters(language: AppLanguage) {
  const a = adminPortalCopy(language).analytics;
  return [
    { value: "not_started", label: a.notStarted },
    { value: "open", label: a.openCases },
    { value: "complete", label: a.completeCases },
    { value: "other", label: a.otherStatus },
  ] as const;
}

export function adminAnalyticsCreatedWindows(language: AppLanguage) {
  const a = adminPortalCopy(language).analytics;
  return [
    { value: "7", label: a.recentTab7 },
    { value: "30", label: a.recentTab30 },
    { value: "90", label: `${language === "es" ? "Últimos" : "Last"} 90 ${language === "es" ? "días" : "days"}` },
    { value: "0", label: language === "es" ? "Todos" : "All time" },
  ] as const;
}

export function adminMatterStatusFilters(language: AppLanguage) {
  const s = adminPortalCopy(language).statusLabels;
  return [
    { value: "draft", label: s.draft },
    { value: "in_progress", label: s.in_progress },
    { value: "review_ready", label: s.review_ready },
    { value: "generating", label: s.generating },
    { value: "complete", label: s.complete },
  ] as const;
}

const AUDIT_RECORD_ORDER = [
  "app_user",
  "firm",
  "firm_membership",
  "entitlement",
  "staff_role_grant",
  "questionnaire_version",
  "questionnaire_draft",
  "matter",
  "matter_answer",
] as const;

export function adminAuditRecordFilters(language: AppLanguage) {
  const labels = adminPortalCopy(language).audit.recordTypes;
  return AUDIT_RECORD_ORDER.map((value) => ({ value, label: labels[value] ?? value }));
}