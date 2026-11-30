import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type FirmPortalCopy = {
  roleFirm: string;
  common: {
    yourFirm: string;
    client: string;
    openCase: string;
    matter: string;
    place: string;
    waiting: string;
    openCases: (n: number) => string;
  };
  dashboard: {
    subtitle: string;
    statsCases: string;
    statsCasesHint: string;
    statsOpen: string;
    statsOpenHint: string;
    statsComplete: string;
    statsCompleteHint: string;
    panelCases: string;
    panelAttention: string;
    panelHowMoves: string;
    panelAllCases: string;
    emptyNoCases: string;
    emptyAllComplete: string;
  };
  matters: {
    title: string;
    subtitle: string;
    panelAddClient: string;
    panelClients: string;
    empty: string;
  };
  account: {
    title: string;
    subtitle: string;
    colFirm: string;
    colClientCases: string;
    colOpen: string;
    colComplete: string;
    panelByStatus: string;
    colStatus: string;
    colCases: string;
  };
  addClient: {
    labelSlots: (n: number) => string;
    labelNoSlots: string;
    hintNoSlots: string;
    placeholderEnabled: string;
    placeholderDisabled: string;
    submit: string;
    submitting: string;
    errorNameRequired: string;
  };
  errors: {
    casesLoadFailed: string;
    clientCreateFailed: string;
  };
};

const EN: FirmPortalCopy = {
  roleFirm: "Law firm",
  common: {
    yourFirm: "Your firm",
    client: "Client",
    openCase: "Open case",
    matter: "Matter",
    place: "Place",
    waiting: "Waiting",
    openCases: (n) => (n === 1 ? "1 open case" : `${n} open cases`),
  },
  dashboard: {
    subtitle: "Client cases assigned to this firm.",
    statsCases: "Client cases",
    statsCasesHint: "Assigned to this firm",
    statsOpen: "Still open",
    statsOpenHint: "Questionnaire not finished",
    statsComplete: "Complete",
    statsCompleteHint: "Required answers finished",
    panelCases: "Client cases",
    panelAttention: "Needs attention",
    panelHowMoves: "How a client case moves",
    panelAllCases: "All client cases",
    emptyNoCases: "No client cases are assigned to this firm yet.",
    emptyAllComplete: "Every assigned questionnaire is complete.",
  },
  matters: {
    title: "Client matters",
    subtitle: "Purchase slots, then add each client and start their questionnaire.",
    panelAddClient: "Add client",
    panelClients: "Clients",
    empty: "No client cases are assigned to this firm yet.",
  },
  account: {
    title: "Firm profile",
    subtitle: "The firm these client cases belong to.",
    colFirm: "Firm",
    colClientCases: "Client cases",
    colOpen: "Still open",
    colComplete: "Complete",
    panelByStatus: "Cases by status",
    colStatus: "Status",
    colCases: "Cases",
  },
  addClient: {
    labelSlots: (n) => `Client name (${n} slot${n === 1 ? "" : "s"} left)`,
    labelNoSlots: "Add client",
    hintNoSlots:
      "Purchase a firm package first — each paid line adds client slots. Then enter the individual's name here and start their questionnaire.",
    placeholderEnabled: "Individual client full name",
    placeholderDisabled: "Buy slots to enable",
    submit: "Add client",
    submitting: "Adding…",
    errorNameRequired: "Enter the client name.",
  },
  errors: {
    casesLoadFailed: "Cases could not be loaded.",
    clientCreateFailed: "This client could not be created.",
  },
};

const ES: FirmPortalCopy = {
  roleFirm: "Despacho",
  common: {
    yourFirm: "Su despacho",
    client: "Cliente",
    openCase: "Abrir caso",
    matter: "Asunto",
    place: "Lugar",
    waiting: "En espera",
    openCases: (n) => (n === 1 ? "1 caso abierto" : `${n} casos abiertos`),
  },
  dashboard: {
    subtitle: "Casos de clientes asignados a este despacho.",
    statsCases: "Casos de clientes",
    statsCasesHint: "Asignados a este despacho",
    statsOpen: "Aún abiertos",
    statsOpenHint: "Cuestionario sin terminar",
    statsComplete: "Completos",
    statsCompleteHint: "Respuestas obligatorias completas",
    panelCases: "Casos de clientes",
    panelAttention: "Requiere atención",
    panelHowMoves: "Cómo avanza un caso de cliente",
    panelAllCases: "Todos los casos de clientes",
    emptyNoCases: "Aún no hay casos de clientes asignados a este despacho.",
    emptyAllComplete: "Todos los cuestionarios asignados están completos.",
  },
  matters: {
    title: "Asuntos de clientes",
    subtitle: "Compre cupos, luego agregue cada cliente e inicie su cuestionario.",
    panelAddClient: "Agregar cliente",
    panelClients: "Clientes",
    empty: "Aún no hay casos de clientes asignados a este despacho.",
  },
  account: {
    title: "Perfil del despacho",
    subtitle: "El despacho al que pertenecen estos casos de clientes.",
    colFirm: "Despacho",
    colClientCases: "Casos de clientes",
    colOpen: "Aún abiertos",
    colComplete: "Completos",
    panelByStatus: "Casos por estado",
    colStatus: "Estado",
    colCases: "Casos",
  },
  addClient: {
    labelSlots: (n) => `Nombre del cliente (${n} cupo${n === 1 ? "" : "s"} restante${n === 1 ? "" : "s"})`,
    labelNoSlots: "Agregar cliente",
    hintNoSlots:
      "Compre primero un paquete de despacho: cada línea pagada agrega cupos de cliente. Luego ingrese el nombre de la persona e inicie su cuestionario.",
    placeholderEnabled: "Nombre completo del cliente",
    placeholderDisabled: "Compre cupos para habilitar",
    submit: "Agregar cliente",
    submitting: "Agregando…",
    errorNameRequired: "Ingrese el nombre del cliente.",
  },
  errors: {
    casesLoadFailed: "No se pudieron cargar los casos.",
    clientCreateFailed: "No se pudo crear este cliente.",
  },
};

export function firmPortalCopy(language: AppLanguage): FirmPortalCopy {
  return pickLang(language, EN, ES);
}