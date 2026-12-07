import type { AppLanguage } from "@/lib/locale";

type Notices = {
  actions: {
    back: string;
    saveLater: string;
    continue: string;
    finish: string;
    addGroupItem: (label: string, max: number) => string;
    addGroup: (label: string) => string;
    removeGroup: string;
  };
  confirmRemoveGroup: string;
  confirmLeaveUnsaved: string;
  loadCaseServiceDown: string;
  loadAuthorizationUnavailable: string;
  loadNotAvailable: string;
  loadFailed: string;
  startFailed: string;
  conflictMerge: string;
  validationReject: string;
  saveFailedFields: string;
  signedOut: string;
  saveFailed: string;
  completeHighlighted: string;
  revisionUpdated: string;
  continueFailed: string;
  sensitivePlaceholder: string;
  invalidatedBranch: string;
  groupNoneYet: string;
};

const EN: Notices = {
  actions: {
    back: "Back",
    saveLater: "Save and continue later",
    continue: "Continue",
    finish: "Finish questionnaire",
    addGroupItem: (label, max) => `Add each ${label.toLowerCase()} here, up to ${max}. Continue to answer the questions for each one.`,
    addGroup: (label) => `Add ${label.toLowerCase()}`,
    removeGroup: "Remove",
  },
  confirmRemoveGroup: "Remove this item and every answer in it?",
  confirmLeaveUnsaved: "Some answers are not saved yet. Leave anyway and lose them?",
  loadCaseServiceDown:
    "The case service is not running. Start the stack case-api container (port 8011), then reload this page.",
  loadAuthorizationUnavailable:
    "Your access to this case could not be verified. Sign out and sign in again, or try again in a moment.",
  loadNotAvailable: "This case is not available.",
  loadFailed: "The questionnaire could not be loaded.",
  startFailed: "The questionnaire could not be started.",
  conflictMerge:
    "These answers were also changed somewhere else. The latest version was loaded and your edits were saved on top of it.",
  validationReject: "This value did not pass validation. Your last saved answers are still on the server.",
  saveFailedFields: "Some answers could not be saved. Please check the highlighted fields.",
  signedOut: "You were signed out. Sign in again; unsaved answers on this page will be lost if you close it.",
  saveFailed: "Your answers could not be saved.",
  completeHighlighted: "Some required questions still need an answer. Answer the questions marked below to continue.",
  revisionUpdated: "The questionnaire was updated. Check this page and continue again.",
  continueFailed: "Could not continue. Try again.",
  sensitivePlaceholder: "Saved and hidden — type to replace",
  invalidatedBranch: "A change affected later answers. They are kept, but marked where they no longer apply.",
  groupNoneYet: "None added yet.",
};

const ES: Notices = {
  actions: {
    back: "Atrás",
    saveLater: "Guardar y continuar después",
    continue: "Continuar",
    finish: "Finalizar cuestionario",
    addGroupItem: (label, max) =>
      `Agregue cada ${label.toLowerCase()} aquí, hasta ${max}. Continúe respondiendo las preguntas de cada uno.`,
    addGroup: (label) => `Agregar ${label.toLowerCase()}`,
    removeGroup: "Eliminar",
  },
  confirmRemoveGroup: "¿Eliminar este elemento y todas sus respuestas?",
  confirmLeaveUnsaved: "Hay respuestas sin guardar. ¿Salir de todos modos y perderlas?",
  loadCaseServiceDown:
    "El servicio de casos no está en ejecución. Inicie el contenedor case-api (puerto 8011) y recargue la página.",
  loadAuthorizationUnavailable:
    "No se pudo verificar su acceso a este caso. Cierre sesión y vuelva a entrar, o inténtelo de nuevo en un momento.",
  loadNotAvailable: "Este caso no está disponible.",
  loadFailed: "No se pudo cargar el cuestionario.",
  startFailed: "No se pudo iniciar el cuestionario.",
  conflictMerge:
    "Estas respuestas también se cambiaron en otro lugar. Se cargó la última versión y sus cambios se guardaron encima.",
  validationReject: "Este valor no pasó la validación. Sus últimas respuestas guardadas siguen en el servidor.",
  saveFailedFields: "Algunas respuestas no se guardaron. Revise los campos resaltados.",
  signedOut: "Su sesión terminó. Vuelva a iniciar sesión; las respuestas no guardadas en esta página se perderán si la cierra.",
  saveFailed: "No se pudieron guardar sus respuestas.",
  completeHighlighted: "Algunas preguntas obligatorias aún no tienen respuesta. Responda las preguntas marcadas abajo para continuar.",
  revisionUpdated: "El cuestionario se actualizó. Revise esta página y continúe.",
  continueFailed: "No se pudo continuar. Inténtelo de nuevo.",
  sensitivePlaceholder: "Guardado y oculto — escriba para reemplazar",
  invalidatedBranch:
    "Un cambio afectó respuestas posteriores. Se conservan, pero se marcan donde ya no aplican.",
  groupNoneYet: "Ninguno agregado aún.",
};

export function questionnaireNotices(language: AppLanguage): Notices {
  return language === "es" ? ES : EN;
}