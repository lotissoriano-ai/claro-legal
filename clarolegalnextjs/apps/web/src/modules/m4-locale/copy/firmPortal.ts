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
    clientEmail: string;
    clientMobile: string;
    notRecorded: string;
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
    clientEmail: "Client email",
    clientMobile: "Client mobile (WhatsApp)",
    notRecorded: "Not recorded",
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
    title: "My clients",
    subtitle: "Each paid firm order in the online store adds one client here. Open a row to start or resume the questionnaire.",
    panelClients: "Clients",
    empty: "No clients yet. Complete a firm package purchase in the store with the client name and email on the order.",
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
    clientEmail: "Correo del cliente",
    clientMobile: "Móvil del cliente (WhatsApp)",
    notRecorded: "Sin registrar",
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
    title: "Mis clientes",
    subtitle: "Cada pedido pagado del despacho en la tienda agrega un cliente aquí. Abra una fila para iniciar o continuar el cuestionario.",
    panelClients: "Clientes",
    empty: "Aún no hay clientes. Complete una compra de paquete de despacho en la tienda con el nombre y correo del cliente en el pedido.",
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
  errors: {
    casesLoadFailed: "No se pudieron cargar los casos.",
    clientCreateFailed: "No se pudo crear este cliente.",
  },
};

export function firmPortalCopy(language: AppLanguage): FirmPortalCopy {
  return pickLang(language, EN, ES);
}