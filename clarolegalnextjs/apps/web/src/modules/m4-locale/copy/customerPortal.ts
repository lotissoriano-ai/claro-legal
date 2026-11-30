import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type CustomerPortalCopy = {
  roleClient: string;
  dashboard: {
    title: string;
    subtitleSignedIn: (email: string) => string;
    subtitleGuest: string;
    statsYourCases: string;
    statsYourCasesHint: string;
    statsOpen: string;
    statsOpenHint: string;
    statsComplete: string;
    statsCompleteHint: string;
    panelYourCases: string;
    panelContinue: string;
    panelWhatNext: string;
    panelAllCases: string;
  };
  matters: {
    listSubtitle: string;
    panelTitle: string;
    empty: string;
    overviewSubtitle: (kind: string, place: string) => string;
    overviewPanel: string;
  };
  table: {
    matter: string;
    nameOnCase: string;
    client: string;
    place: string;
    package: string;
    status: string;
    open: string;
  };
  facts: {
    matter: string;
    place: string;
    package: string;
    nameOnCase: string;
    lawFirm: string;
    notRecorded: string;
  };
  actions: {
    caseDetails: string;
    openQuestionnaire: string;
    startQuestionnaire: string;
    continueQuestionnaire: string;
    reviewQuestionnaire: string;
  };
  guide: {
    steps: { title: string; body: string }[];
    firmSteps: { title: string; body: string }[];
    overviewTitle: string;
  };
  status: Record<string, string>;
  caseKinds: Record<string, string>;
  settings: {
    title: string;
    subtitle: string;
    languagePanel: string;
    languageIntro: string;
    languageTopbarHint: string;
    communicationPanel: string;
    communicationNote: string;
  };
  errors: {
    casesLoadFailed: string;
  };
};

const EN: CustomerPortalCopy = {
  roleClient: "Client",
  dashboard: {
    title: "Overview",
    subtitleSignedIn: (email) => `Signed in as ${email}.`,
    subtitleGuest: "Your cases.",
    statsYourCases: "Your cases",
    statsYourCasesHint: "Cases on this login",
    statsOpen: "Still open",
    statsOpenHint: "Questionnaire not finished",
    statsComplete: "Complete",
    statsCompleteHint: "Required answers finished",
    panelYourCases: "Your cases",
    panelContinue: "Continue this case",
    panelWhatNext: "What happens next",
    panelAllCases: "All cases",
  },
  matters: {
    listSubtitle: "Each case keeps its own questionnaire and saved answers.",
    panelTitle: "Your cases",
    empty: "No case is assigned to this login yet.",
    overviewSubtitle: (kind, place) => `${kind} · ${place}`,
    overviewPanel: "What happens on this case",
  },
  table: {
    matter: "Matter",
    nameOnCase: "Name on the case",
    client: "Client",
    place: "Place",
    package: "Package",
    status: "Status",
    open: "Open",
  },
  facts: {
    matter: "Matter",
    place: "Place",
    package: "Package",
    nameOnCase: "Name on the case",
    lawFirm: "Law firm",
    notRecorded: "Not recorded",
  },
  actions: {
    caseDetails: "Case details",
    openQuestionnaire: "Open the questionnaire",
    startQuestionnaire: "Start the questionnaire",
    continueQuestionnaire: "Continue the questionnaire",
    reviewQuestionnaire: "Review the questionnaire",
  },
  guide: {
    steps: [
      {
        title: "Questionnaire",
        body: "Answer one question at a time. You can leave and come back; saved answers stay on the case.",
      },
      {
        title: "Review",
        body: "When the required answers are complete, the case is ready to review before any forms are prepared.",
      },
      {
        title: "Documents",
        body: "Generated forms are not available in this portal yet. They will be listed on the case when that step is connected.",
      },
    ],
    firmSteps: [
      {
        title: "Questionnaire",
        body: "Open a client case and continue the questionnaire. Saved answers stay on that case.",
      },
      {
        title: "Review",
        body: "When the required answers are complete, the case is ready to review before any forms are prepared.",
      },
      {
        title: "Documents",
        body: "Generated forms are not available in this portal yet. They will be listed on the case when that step is connected.",
      },
    ],
    overviewTitle: "What happens on this case",
  },
  status: {
    draft: "To do",
    in_progress: "In progress",
    review_ready: "Review ready",
    complete: "Complete",
    generating: "Generating",
  },
  caseKinds: {
    uncontested_divorce: "Uncontested divorce",
  },
  settings: {
    title: "Account & notifications",
    subtitle: "Email updates and optional WhatsApp reminders—never with case details in the message.",
    languagePanel: "Language",
    languageIntro:
      "Choose the interface language. Questionnaire answers do not change when you switch language.",
    languageTopbarHint: "Use the EN / ES control at the top right of the page.",
    communicationPanel: "Communication preferences",
    communicationNote:
      "WhatsApp opt-in and consent timestamps are stored by notification-service when the BFF is connected. Messages include a login link only, per platform security policy.",
  },
  errors: {
    casesLoadFailed: "Cases could not be loaded.",
  },
};

const ES: CustomerPortalCopy = {
  roleClient: "Cliente",
  dashboard: {
    title: "Resumen",
    subtitleSignedIn: (email) => `Sesión iniciada como ${email}.`,
    subtitleGuest: "Sus asuntos.",
    statsYourCases: "Sus asuntos",
    statsYourCasesHint: "Asuntos en este acceso",
    statsOpen: "Aún abiertos",
    statsOpenHint: "Cuestionario sin terminar",
    statsComplete: "Completos",
    statsCompleteHint: "Respuestas obligatorias completas",
    panelYourCases: "Sus asuntos",
    panelContinue: "Continuar este caso",
    panelWhatNext: "Qué sigue",
    panelAllCases: "Todos los casos",
  },
  matters: {
    listSubtitle: "Cada caso conserva su propio cuestionario y respuestas guardadas.",
    panelTitle: "Sus asuntos",
    empty: "Aún no hay un caso asignado a este acceso.",
    overviewSubtitle: (kind, place) => `${kind} · ${place}`,
    overviewPanel: "Qué sigue en este caso",
  },
  table: {
    matter: "Asunto",
    nameOnCase: "Nombre en el caso",
    client: "Cliente",
    place: "Lugar",
    package: "Paquete",
    status: "Estado",
    open: "Abrir",
  },
  facts: {
    matter: "Asunto",
    place: "Lugar",
    package: "Paquete",
    nameOnCase: "Nombre en el caso",
    lawFirm: "Despacho",
    notRecorded: "Sin registrar",
  },
  actions: {
    caseDetails: "Detalles del caso",
    openQuestionnaire: "Abrir el cuestionario",
    startQuestionnaire: "Comenzar el cuestionario",
    continueQuestionnaire: "Continuar el cuestionario",
    reviewQuestionnaire: "Revisar el cuestionario",
  },
  guide: {
    steps: [
      {
        title: "Cuestionario",
        body: "Responda una pregunta a la vez. Puede salir y volver; las respuestas guardadas permanecen en el caso.",
      },
      {
        title: "Revisión",
        body: "Cuando las respuestas obligatorias estén completas, el caso está listo para revisar antes de preparar formularios.",
      },
      {
        title: "Documentos",
        body: "Los formularios generados aún no están en este portal. Se listarán en el caso cuando ese paso esté conectado.",
      },
    ],
    firmSteps: [
      {
        title: "Cuestionario",
        body: "Abra un caso de cliente y continúe el cuestionario. Las respuestas guardadas permanecen en ese caso.",
      },
      {
        title: "Revisión",
        body: "Cuando las respuestas obligatorias estén completas, el caso está listo para revisar antes de preparar formularios.",
      },
      {
        title: "Documentos",
        body: "Los formularios generados aún no están en este portal. Se listarán en el caso cuando ese paso esté conectado.",
      },
    ],
    overviewTitle: "Qué sigue en este caso",
  },
  status: {
    draft: "Por hacer",
    in_progress: "En progreso",
    review_ready: "Listo para revisión",
    complete: "Completo",
    generating: "Generando",
  },
  caseKinds: {
    uncontested_divorce: "Divorcio sin oposición",
  },
  settings: {
    title: "Cuenta y notificaciones",
    subtitle:
      "Actualizaciones por correo y recordatorios opcionales por WhatsApp, sin detalles del caso en el mensaje.",
    languagePanel: "Idioma",
    languageIntro:
      "Elija el idioma de la interfaz. Sus respuestas del cuestionario no cambian al cambiar idioma.",
    languageTopbarHint: "Use el control EN / ES en la parte superior derecha de la página.",
    communicationPanel: "Preferencias de comunicación",
    communicationNote:
      "La opción de WhatsApp y las marcas de consentimiento las guarda el servicio de notificaciones cuando el BFF está conectado. Los mensajes solo incluyen un enlace para iniciar sesión, según la política de seguridad.",
  },
  errors: {
    casesLoadFailed: "No se pudieron cargar los casos.",
  },
};

export function customerPortalCopy(language: AppLanguage): CustomerPortalCopy {
  return pickLang(language, EN, ES);
}