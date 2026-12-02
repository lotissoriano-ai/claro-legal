import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type AdminFormsCopy = {
  common: {
    reason: string;
    remove: string;
    optional: string;
    email: string;
    noEmail: string;
    choosePerson: string;
    saveFailed: string;
    sampleSuffix: string;
    versionWord: string;
  };
  account: {
    confirmDelete: string;
    suspend: string;
    reactivate: string;
    passwordReset: string;
    deleteAccount: string;
    openResetPage: string;
    resetEmailSent: string;
    resetLinkRecorded: string;
    deleted: string;
    suspendLogoutFailed: string;
    suspended: string;
    reactivated: string;
  };
  userAdd: {
    button: string;
    title: string;
    intro: string;
    displayName: string;
    portal: string;
    accountType: (label: string) => string;
    firm: string;
    noApprovedFirms: string;
    staffRole: string;
    create: string;
    creating: string;
    createdInvite: string;
    createdNoInvite: string;
    createFailed: string;
    portals: { client: string; firm: string; staff: string };
  };
  staff: {
    addRole: string;
    addTitle: string;
    noStaffUsers: string;
    grant: string;
    granting: string;
    grantFailed: string;
    removeTitle: string;
    removeRole: string;
    removing: string;
    removeFailed: string;
    roleLabel: string;
    staffAccount: string;
  };
  membership: {
    updated: string;
    changeFailed: string;
    revoke: string;
    reinstate: string;
    makeRole: (role: string) => string;
  };
  firmStatus: {
    updated: string;
    updateFailed: string;
    suspend: string;
    reactivate: string;
  };
  activateQ: {
    button: string;
    title: (name: string) => string;
    introPublished: (version: number, synthetic: boolean) => string;
    activating: string;
    activate: string;
    designateFailed: string;
    bindFailed: string;
    success: string;
  };
  answerReview: {
    noPermission: string;
    intro: string;
    reasonLabel: string;
    reasonPlaceholder: string;
    load: string;
    loading: string;
    loadFailed: string;
    revealFailed: string;
    reasonRequired: string;
    reasonMin: string;
    noAnswers: string;
    filterType: string;
    allTypes: string;
    answerCount: (n: number) => string;
    hiddenSensitive: string;
    repeatItem: string;
    reveal: string;
  };
  customerApproval: {
    title: string;
    syntheticNote: string;
    unpublishedNote: string;
    intro: string;
    noneApproved: string;
    jurisdiction: string;
    matterType: string;
    reasonAudit: string;
    approve: string;
    approving: string;
    approveFailed: string;
    withdrawFailed: string;
    existing: string;
    withdraw: string;
  };
  openDraft: {
    openFailed: string;
    opening: string;
    openCopy: string;
    createDraft: string;
    hintCopyOnly: string;
    hintCreate: string;
    editQuestions: string;
    editWording: string;
  };
};

const EN: AdminFormsCopy = {
  common: {
    reason: "Reason",
    remove: "Remove",
    optional: "(optional)",
    email: "Email",
    noEmail: "No email",
    choosePerson: "Choose a person",
    saveFailed: "The change could not be saved.",
    sampleSuffix: " · sample",
    versionWord: "Version",
  },
  account: {
    confirmDelete: "Delete this account in Claro Legal and PropelAuth? This cannot be undone.",
    suspend: "Suspend account",
    reactivate: "Reactivate account",
    passwordReset: "Password reset instructions",
    deleteAccount: "Delete account",
    openResetPage: "Open password reset page",
    resetEmailSent: "PropelAuth was asked to email a password reset link to this user.",
    resetLinkRecorded: "Reset page link recorded. PropelAuth did not accept an email send (check the account email).",
    deleted: "The account was deleted from Claro Legal and PropelAuth.",
    suspendLogoutFailed:
      "The account is suspended. Signing out of PropelAuth failed. Application access is already blocked.",
    suspended: "The account is suspended and its sign-in sessions were revoked.",
    reactivated: "The account is active again. This did not send a password email.",
  },
  userAdd: {
    button: "Add user",
    title: "Add a user",
    intro:
      "Creates a new sign-in for PropelAuth and links access in Claro. Staff accounts use the admin console; client and law-firm accounts are limited to platform administrators.",
    displayName: "Display name",
    portal: "Portal",
    accountType: (label) => `Account type: ${label}`,
    firm: "Firm",
    noApprovedFirms: "No approved firms",
    staffRole: "Staff role",
    create: "Create account",
    creating: "Creating…",
    createdInvite: "Account created. PropelAuth emailed them so they can set a password and sign in.",
    createdNoInvite: "Account created. They can sign in with PropelAuth using this email.",
    createFailed: "The account could not be created.",
    portals: { client: "Client", firm: "Law firm", staff: "Staff" },
  },
  staff: {
    addRole: "Add role access",
    addTitle: "Add a staff role",
    noStaffUsers:
      "No staff-console accounts match. Create a staff user under Users first (not client or law firm).",
    grant: "Grant role",
    granting: "Saving…",
    grantFailed: "The role could not be granted.",
    removeTitle: "Remove staff role",
    removeRole: "Remove role",
    removing: "Removing…",
    removeFailed: "The role could not be removed.",
    roleLabel: "Role",
    staffAccount: "Staff account",
  },
  membership: {
    updated: "Membership updated.",
    changeFailed: "The membership could not be changed.",
    revoke: "Revoke",
    reinstate: "Reinstate",
    makeRole: (role) => `Make ${role}`,
  },
  firmStatus: {
    updated: "Firm status updated. Member accounts were not changed.",
    updateFailed: "The firm could not be updated.",
    suspend: "Suspend firm",
    reactivate: "Reactivate firm",
  },
  activateQ: {
    button: "Activate",
    title: (name) => `Activate ${name}`,
    introPublished: (version, synthetic) =>
      synthetic
        ? `Version ${version} is published as sample content, so it is switched on for this case only. The law firm can then fill the questionnaire for this client.`
        : `Version ${version} is published. The law firm can then fill the questionnaire for this client.`,
    activating: "Activating…",
    activate: "Activate questionnaire",
    designateFailed: "This case could not be marked for the sample questionnaire.",
    bindFailed: "The questionnaire could not be activated for this case.",
    success: "Activated. The law firm can start the questionnaire for this client.",
  },
  answerReview: {
    noPermission: "Your role cannot view answers.",
    intro: "Loading answers is audited. Enter a short reason (at least five characters), then view masked values for this case.",
    reasonLabel: "Reason for viewing",
    reasonPlaceholder: "Support ticket or review purpose",
    load: "View answers",
    loading: "Loading…",
    loadFailed: "Answers could not be loaded.",
    revealFailed: "This answer could not be opened.",
    reasonRequired: "A reason is required before answers load.",
    reasonMin: "Reason must be at least five characters.",
    noAnswers: "No answers stored.",
    filterType: "Answer type",
    allTypes: "All types",
    answerCount: (n) => `${n} answer${n === 1 ? "" : "s"} (view only)`,
    hiddenSensitive: "Sensitive value hidden",
    repeatItem: "repeat item",
    reveal: "Reveal",
  },
  customerApproval: {
    title: "Used for cases",
    syntheticNote: "Synthetic test content cannot be used for client cases.",
    unpublishedNote: "Only a published version can be used for client cases.",
    intro:
      "Cases of these jurisdiction and matter type pairs use this questionnaire, always at its latest published version. Cases with saved answers keep the version they started with.",
    noneApproved: "Not used for any kind of case.",
    jurisdiction: "Jurisdiction",
    matterType: "Matter type",
    reasonAudit: "Reason (recorded in the audit trail)",
    approve: "Use for these cases",
    approving: "Saving…",
    approveFailed: "The assignment could not be saved.",
    withdrawFailed: "The assignment could not be removed.",
    existing: "Used for",
    withdraw: "Stop using",
  },
  openDraft: {
    openFailed: "The draft could not be opened.",
    opening: "Opening draft…",
    openCopy: "Open draft to edit copy",
    createDraft: "Create draft to edit",
    hintCopyOnly:
      "Opens the working draft so you can change English and Spanish labels and help, then publish when ready.",
    hintCreate: "Opens a draft copy. The published version stays as it is until you publish the draft.",
    editQuestions: "Edit questions",
    editWording: "Edit wording",
  },
};

const ES: AdminFormsCopy = {
  common: {
    reason: "Motivo",
    remove: "Quitar",
    optional: "(opcional)",
    email: "Correo",
    noEmail: "Sin correo",
    choosePerson: "Elija una persona",
    saveFailed: "No se pudo guardar el cambio.",
    sampleSuffix: " · muestra",
    versionWord: "Versión",
  },
  account: {
    confirmDelete: "¿Eliminar esta cuenta en Claro Legal y PropelAuth? Esto no se puede deshacer.",
    suspend: "Suspender cuenta",
    reactivate: "Reactivar cuenta",
    passwordReset: "Instrucciones de restablecimiento",
    deleteAccount: "Eliminar cuenta",
    openResetPage: "Abrir página de restablecimiento",
    resetEmailSent: "Se pidió a PropelAuth enviar un enlace de restablecimiento a esta persona.",
    resetLinkRecorded:
      "Enlace de restablecimiento registrado. PropelAuth no aceptó el envío por correo (revise el correo de la cuenta).",
    deleted: "La cuenta se eliminó de Claro Legal y PropelAuth.",
    suspendLogoutFailed:
      "La cuenta está suspendida. No se pudo cerrar sesión en PropelAuth. El acceso a la aplicación ya está bloqueado.",
    suspended: "La cuenta está suspendida y se revocaron sus sesiones.",
    reactivated: "La cuenta está activa otra vez. Esto no envió un correo de contraseña.",
  },
  userAdd: {
    button: "Agregar usuario",
    title: "Agregar usuario",
    intro:
      "Crea un nuevo acceso en PropelAuth y enlaza permisos en Claro. Las cuentas de personal usan la consola de administración; las de cliente y despacho solo las crean administradores de plataforma.",
    displayName: "Nombre visible",
    portal: "Portal",
    accountType: (label) => `Tipo de cuenta: ${label}`,
    firm: "Despacho",
    noApprovedFirms: "Sin despachos aprobados",
    staffRole: "Rol del personal",
    create: "Crear cuenta",
    creating: "Creando…",
    createdInvite: "Cuenta creada. PropelAuth les envió un correo para establecer contraseña e iniciar sesión.",
    createdNoInvite: "Cuenta creada. Pueden iniciar sesión en PropelAuth con este correo.",
    createFailed: "No se pudo crear la cuenta.",
    portals: { client: "Cliente", firm: "Despacho", staff: "Personal" },
  },
  staff: {
    addRole: "Agregar acceso por rol",
    addTitle: "Agregar rol del personal",
    noStaffUsers:
      "No hay cuentas de consola que coincidan. Cree primero un usuario de personal en Usuarios (no cliente ni despacho).",
    grant: "Otorgar rol",
    granting: "Guardando…",
    grantFailed: "No se pudo otorgar el rol.",
    removeTitle: "Quitar rol del personal",
    removeRole: "Quitar rol",
    removing: "Quitando…",
    removeFailed: "No se pudo quitar el rol.",
    roleLabel: "Rol",
    staffAccount: "Cuenta del personal",
  },
  membership: {
    updated: "Membresía actualizada.",
    changeFailed: "No se pudo cambiar la membresía.",
    revoke: "Revocar",
    reinstate: "Restaurar",
    makeRole: (role) => `Hacer ${role}`,
  },
  firmStatus: {
    updated: "Estado del despacho actualizado. Las cuentas de miembros no cambiaron.",
    updateFailed: "No se pudo actualizar el despacho.",
    suspend: "Suspender despacho",
    reactivate: "Reactivar despacho",
  },
  activateQ: {
    button: "Activar",
    title: (name) => `Activar ${name}`,
    introPublished: (version, synthetic) =>
      synthetic
        ? `La versión ${version} está publicada como contenido de muestra; se activa solo para este caso. El despacho puede completar el cuestionario para este cliente.`
        : `La versión ${version} está publicada. El despacho puede completar el cuestionario para este cliente.`,
    activating: "Activando…",
    activate: "Activar cuestionario",
    designateFailed: "Este caso no pudo marcarse para el cuestionario de muestra.",
    bindFailed: "No se pudo activar el cuestionario para este caso.",
    success: "Activado. El despacho puede comenzar el cuestionario para este cliente.",
  },
  answerReview: {
    noPermission: "Su rol no puede ver respuestas.",
    intro:
      "Cargar respuestas queda registrado. Ingrese un motivo breve (al menos cinco caracteres) y luego vea valores enmascarados de este caso.",
    reasonLabel: "Motivo de consulta",
    reasonPlaceholder: "Ticket de soporte o motivo de revisión",
    load: "Ver respuestas",
    loading: "Cargando…",
    loadFailed: "No se pudieron cargar las respuestas.",
    revealFailed: "No se pudo abrir esta respuesta.",
    reasonRequired: "Se requiere un motivo antes de cargar respuestas.",
    reasonMin: "El motivo debe tener al menos cinco caracteres.",
    noAnswers: "No hay respuestas guardadas.",
    filterType: "Tipo de respuesta",
    allTypes: "Todos los tipos",
    answerCount: (n) => `${n} respuesta${n === 1 ? "" : "s"} (solo lectura)`,
    hiddenSensitive: "Valor sensible oculto",
    repeatItem: "elemento repetido",
    reveal: "Revelar",
  },
  customerApproval: {
    title: "Usado para casos",
    syntheticNote: "El contenido de prueba sintético no puede usarse para casos de clientes.",
    unpublishedNote: "Solo una versión publicada puede usarse para casos de clientes.",
    intro:
      "Los casos de estos pares de jurisdicción y tipo de asunto usan este cuestionario, siempre en su última versión publicada. Los casos con respuestas guardadas conservan la versión con la que comenzaron.",
    noneApproved: "No se usa para ningún tipo de caso.",
    jurisdiction: "Jurisdicción",
    matterType: "Tipo de asunto",
    reasonAudit: "Motivo (queda en la auditoría)",
    approve: "Usar para estos casos",
    approving: "Guardando…",
    approveFailed: "No se pudo guardar la asignación.",
    withdrawFailed: "No se pudo quitar la asignación.",
    existing: "Usado para",
    withdraw: "Dejar de usar",
  },
  openDraft: {
    openFailed: "No se pudo abrir el borrador.",
    opening: "Abriendo borrador…",
    openCopy: "Abrir borrador para editar textos",
    createDraft: "Crear borrador para editar",
    hintCopyOnly:
      "Abre el borrador de trabajo para cambiar etiquetas y ayuda en inglés y español, y publicar cuando esté listo.",
    hintCreate: "Abre una copia en borrador. La versión publicada no cambia hasta que publique el borrador.",
    editQuestions: "Editar preguntas",
    editWording: "Editar textos",
  },
};

export function adminFormsCopy(language: AppLanguage): AdminFormsCopy {
  return pickLang(language, EN, ES);
}