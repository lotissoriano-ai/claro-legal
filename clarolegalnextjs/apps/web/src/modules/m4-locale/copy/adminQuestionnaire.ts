import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type AdminQuestionnaireCopy = {
  answerTypes: Record<string, string>;
  comparisons: Record<string, string>;
  rules: {
    optional: string;
    required: string;
    alwaysShown: string;
    hidden: string;
    savedCondition: string;
    requiredWhen: (desc: string) => string;
    shownWhen: (desc: string) => string;
    notPrefix: (inner: string) => string;
    andJoin: string;
    orJoin: string;
    countWhen: (group: string, op: string, value: string) => string;
    answerWhen: (question: string, op: string, value?: string) => string;
  };
  answerDisplay: {
    empty: string;
    valueOnFile: string;
    invalidField: string;
    fieldInvalid: (field: string, code: string) => string;
  };
  viewerQuestion: {
    wordingMissing: (languageName: string) => string;
    languageEnglish: string;
    languageSpanish: string;
    technicalDetails: string;
    keyAndType: (key: string, type: string) => string;
    sourceLookup: (binding: string, dataset: string, version: number, count: number) => string;
    sourcePack: (count: number) => string;
    sourceNone: string;
    ruleNone: string;
    optionVisibilityRule: string;
    requiredRule: string;
    visibilityRule: string;
    validationRule: string;
  };
  draftEditor: {
    invalidFieldDefault: string;
    questionKeyInvalid: string;
    questionKeyInvalidMsg: string;
    labelsBothRequired: string;
    labelsBothRequiredAdd: string;
    labelsBothRequiredSave: string;
    helpBothOrEmpty: string;
    questionSaveFailed: string;
    questionAddFailed: string;
    reorderGroupBound: string;
    reorderFailed: string;
    draftValid: string;
    draftInvalid: string;
    fixBeforePublish: string;
    previewFailed: string;
    previewEmpty: string;
    previewCount: (n: number) => string;
    publishFailed: string;
    feedbackAriaLabel: string;
    publishCopyTitle: string;
    publishCopyWaitBody: string;
    publishCopyReadyBody: (revision: number) => string;
    formTitleEditCopy: string;
    formTitleEdit: string;
    formTitleAdd: string;
    formIntroCopy: string;
    formIntroEdit: string;
    formIntroAdd: string;
    questionKeyLabel: string;
    questionKeyHint: string;
    answerTypeLabel: string;
    englishLabel: string;
    spanishLabel: string;
    englishHelp: string;
    spanishHelp: string;
    requiredLabel: string;
    requiredConditionalNote: string;
    lookupLabel: string;
    choicesHeading: string;
    addChoice: string;
    valuePlaceholder: string;
    enPlaceholder: string;
    esPlaceholder: string;
    followCheckbox: string;
    followKeepVisibility: string;
    followEarlierQuestion: string;
    followCondition: string;
    followChooseQuestion: string;
    followChooseValue: string;
    followValue: string;
    draftClosed: (status: string) => string;
    groupingSummary: string;
    groupingBody: string;
    openPublishedVersion: string;
    followOps: {
      equals: string;
      not_equals: string;
      answered: string;
      not_answered: string;
    };
  };
  inspectorDeps: {
    dependencyLine: (
      kind: string,
      sourceType: string,
      sourceKey: string,
      targetType: string,
      targetKey: string,
      targetQuestion?: string,
    ) => string;
    questionSuffix: (key: string) => string;
  };
};

const ANSWER_TYPES_EN: Record<string, string> = {
  short_text: "Short text",
  long_text: "Long text",
  person_name: "Name",
  email: "Email",
  phone: "Phone",
  date: "Date",
  integer: "Whole number",
  decimal: "Number",
  money_period: "Amount and how often",
  address: "Address",
  sensitive_id: "Sensitive identifier",
  yes_no: "Yes or no",
  single_choice: "One choice",
  multi_choice: "Several choices",
  lookup_choice: "Choice from a list",
  calculator_result: "Calculated result",
  info: "Note",
};

const ANSWER_TYPES_ES: Record<string, string> = {
  short_text: "Texto breve",
  long_text: "Texto largo",
  person_name: "Nombre",
  email: "Correo",
  phone: "Teléfono",
  date: "Fecha",
  integer: "Número entero",
  decimal: "Número",
  money_period: "Monto y frecuencia",
  address: "Dirección",
  sensitive_id: "Identificador sensible",
  yes_no: "Sí o no",
  single_choice: "Una opción",
  multi_choice: "Varias opciones",
  lookup_choice: "Opción de lista",
  calculator_result: "Resultado calculado",
  info: "Nota",
};

const COMPARISONS_EN: Record<string, string> = {
  equals: "is",
  not_equals: "is not",
  in: "is one of",
  not_in: "is not one of",
  answered: "is answered",
  not_answered: "is not answered",
  gt: "is greater than",
  gte: "is at least",
  lt: "is less than",
  lte: "is at most",
  after: "is after",
  before: "is before",
};

const COMPARISONS_ES: Record<string, string> = {
  equals: "es",
  not_equals: "no es",
  in: "es uno de",
  not_in: "no es uno de",
  answered: "está respondida",
  not_answered: "no está respondida",
  gt: "es mayor que",
  gte: "es al menos",
  lt: "es menor que",
  lte: "es como máximo",
  after: "es después de",
  before: "es antes de",
};

const EN: AdminQuestionnaireCopy = {
  answerTypes: ANSWER_TYPES_EN,
  comparisons: COMPARISONS_EN,
  rules: {
    optional: "Optional",
    required: "Required",
    alwaysShown: "Always shown",
    hidden: "Hidden",
    savedCondition: "a saved condition",
    requiredWhen: (desc) => `Required when ${desc}`,
    shownWhen: (desc) => `Shown when ${desc}`,
    notPrefix: (inner) => `not (${inner})`,
    andJoin: " and ",
    orJoin: " or ",
    countWhen: (group, op, value) => `the number of ${group} ${op} ${value}`,
    answerWhen: (question, op, value) =>
      value === undefined ? `${question} ${op}` : `${question} ${op} ${value}`,
  },
  answerDisplay: {
    empty: "—",
    valueOnFile: "Value on file",
    invalidField: "This value is not valid.",
    fieldInvalid: (field, code) => (code ? `${field}: ${code}` : field),
  },
  viewerQuestion: {
    wordingMissing: (languageName) => `The ${languageName} wording is missing. The other language is shown.`,
    languageEnglish: "English",
    languageSpanish: "Spanish",
    technicalDetails: "Technical details",
    keyAndType: (key, type) => `Key ${key} · type ${type}`,
    sourceLookup: (binding, dataset, version, count) =>
      `Choices come from lookup "${binding}" (dataset ${dataset}, version ${version}), ${count} items.`,
    sourcePack: (count) => `Choices are written in the questionnaire, ${count}.`,
    sourceNone: "This question has no choices.",
    ruleNone: "none",
    optionVisibilityRule: "Option visibility rule",
    requiredRule: "Required rule",
    visibilityRule: "Visibility rule",
    validationRule: "Validation",
  },
  draftEditor: {
    invalidFieldDefault: "This value is not valid.",
    questionKeyInvalid:
      "Question key: use at least two lowercase characters (letters, digits, or underscores), starting with a letter.",
    questionKeyInvalidMsg: "Enter a valid question key before adding.",
    labelsBothRequired: "English and Spanish labels are both required.",
    labelsBothRequiredAdd: "Enter labels in both languages before adding.",
    labelsBothRequiredSave: "Enter labels in both languages before saving.",
    helpBothOrEmpty: "Help needs both English and Spanish, or leave both empty.",
    questionSaveFailed: "The question could not be saved.",
    questionAddFailed: "The question could not be added.",
    reorderGroupBound: "This question stays in its saved group. Reorder it with the questions beside it.",
    reorderFailed: "The order could not be saved.",
    draftValid: "This draft is valid and can be published.",
    draftInvalid: "This draft is not valid yet.",
    fixBeforePublish: "Fix these issues before publishing.",
    previewFailed: "The preview could not be built.",
    previewEmpty: "No client-visible questions with an empty answer set. Add questions or review visibility rules.",
    previewCount: (n) =>
      `Clients see ${n} questions in this order when no answers are filled in (conditions may change the list later).`,
    publishFailed: "The draft could not be published.",
    feedbackAriaLabel: "Draft actions feedback",
    publishCopyTitle: "Publish copy changes",
    publishCopyWaitBody:
      "Save at least one label or help change first. Each save is recorded in the audit log under Questionnaires and cases.",
    publishCopyReadyBody: (revision) =>
      `This draft has saved copy edits (revision ${revision}). Publish creates the next live version for new questionnaires. Clients and firms already in progress keep the version they started. Publish is recorded in the audit log.`,
    formTitleEditCopy: "Edit label and help",
    formTitleEdit: "Edit question",
    formTitleAdd: "Add a question",
    formIntroCopy:
      "Only English and Spanish labels and help can be changed. Type, options, visibility, and order stay as saved.",
    formIntroEdit: "The key stays the same, so answers already saved for it still match.",
    formIntroAdd: "A new question is added at the end of the flow. No group is required.",
    questionKeyLabel: "Question key",
    questionKeyHint: "Lowercase letters, digits, and underscores only (at least two characters). Example:",
    answerTypeLabel: "Answer type",
    englishLabel: "English label",
    spanishLabel: "Spanish label",
    englishHelp: "English help (optional)",
    spanishHelp: "Spanish help (optional)",
    requiredLabel: "Required",
    requiredConditionalNote:
      "This question is required only in some cases. Leave Required unchanged to keep that rule.",
    lookupLabel: "Lookup",
    choicesHeading: "Choices (at least two)",
    addChoice: "Add a choice",
    valuePlaceholder: "value",
    enPlaceholder: "English",
    esPlaceholder: "Spanish",
    followCheckbox: "Show only after an earlier answer",
    followKeepVisibility: "A saved condition is kept. Turn on the follow-up above to replace it.",
    followEarlierQuestion: "Earlier question",
    followCondition: "Condition",
    followChooseQuestion: "Choose a question",
    followChooseValue: "Choose a value",
    followValue: "Value",
    draftClosed: (status) =>
      `This draft is ${status}. Open the published questionnaire to start another draft.`,
    groupingSummary: "Grouping (optional)",
    groupingBody:
      "Groups are not required and are not shown to clients. Form names, form numbers and PDF field mappings are separate configuration.",
    openPublishedVersion: "Open the published version",
    followOps: {
      equals: "is",
      not_equals: "is not",
      answered: "is answered",
      not_answered: "is not answered",
    },
  },
  inspectorDeps: {
    dependencyLine: (kind, sourceType, sourceKey, targetType, targetKey, targetQuestion) =>
      `${kind}: ${sourceType} ${sourceKey} → ${targetType} ${targetKey}${
        targetQuestion ? ` (question ${targetQuestion})` : ""
      }`,
    questionSuffix: (key) => ` (question ${key})`,
  },
};

const ES: AdminQuestionnaireCopy = {
  answerTypes: ANSWER_TYPES_ES,
  comparisons: COMPARISONS_ES,
  rules: {
    optional: "Opcional",
    required: "Obligatoria",
    alwaysShown: "Siempre visible",
    hidden: "Oculta",
    savedCondition: "una condición guardada",
    requiredWhen: (desc) => `Obligatoria cuando ${desc}`,
    shownWhen: (desc) => `Visible cuando ${desc}`,
    notPrefix: (inner) => `no (${inner})`,
    andJoin: " y ",
    orJoin: " o ",
    countWhen: (group, op, value) => `el número de ${group} ${op} ${value}`,
    answerWhen: (question, op, value) =>
      value === undefined ? `${question} ${op}` : `${question} ${op} ${value}`,
  },
  answerDisplay: {
    empty: "—",
    valueOnFile: "Valor en archivo",
    invalidField: "Este valor no es válido.",
    fieldInvalid: (field, code) => (code ? `${field}: ${code}` : field),
  },
  viewerQuestion: {
    wordingMissing: (languageName) => `Falta el texto en ${languageName}. Se muestra el otro idioma.`,
    languageEnglish: "inglés",
    languageSpanish: "español",
    technicalDetails: "Detalles técnicos",
    keyAndType: (key, type) => `Clave ${key} · tipo ${type}`,
    sourceLookup: (binding, dataset, version, count) =>
      `Las opciones provienen de la tabla "${binding}" (conjunto ${dataset}, versión ${version}), ${count} elementos.`,
    sourcePack: (count) => `Las opciones están en el cuestionario, ${count}.`,
    sourceNone: "Esta pregunta no tiene opciones.",
    ruleNone: "ninguna",
    optionVisibilityRule: "Regla de visibilidad de opción",
    requiredRule: "Regla de obligatoriedad",
    visibilityRule: "Regla de visibilidad",
    validationRule: "Validación",
  },
  draftEditor: {
    invalidFieldDefault: "Este valor no es válido.",
    questionKeyInvalid:
      "Clave de pregunta: al menos dos caracteres en minúsculas (letras, dígitos o guiones bajos), empezando por letra.",
    questionKeyInvalidMsg: "Ingrese una clave válida antes de agregar.",
    labelsBothRequired: "Las etiquetas en inglés y español son obligatorias.",
    labelsBothRequiredAdd: "Ingrese etiquetas en ambos idiomas antes de agregar.",
    labelsBothRequiredSave: "Ingrese etiquetas en ambos idiomas antes de guardar.",
    helpBothOrEmpty: "La ayuda debe estar en inglés y español, o dejar ambas vacías.",
    questionSaveFailed: "No se pudo guardar la pregunta.",
    questionAddFailed: "No se pudo agregar la pregunta.",
    reorderGroupBound: "Esta pregunta permanece en su grupo. Reordénela junto a las preguntas vecinas.",
    reorderFailed: "No se pudo guardar el orden.",
    draftValid: "Este borrador es válido y puede publicarse.",
    draftInvalid: "Este borrador aún no es válido.",
    fixBeforePublish: "Corrija estos problemas antes de publicar.",
    previewFailed: "No se pudo generar la vista previa.",
    previewEmpty:
      "No hay preguntas visibles para el cliente con respuestas vacías. Agregue preguntas o revise las reglas de visibilidad.",
    previewCount: (n) =>
      `Los clientes ven ${n} preguntas en este orden sin respuestas (las condiciones pueden cambiar la lista después).`,
    publishFailed: "No se pudo publicar el borrador.",
    feedbackAriaLabel: "Comentarios de acciones del borrador",
    publishCopyTitle: "Publicar cambios de texto",
    publishCopyWaitBody:
      "Guarde al menos un cambio de etiqueta o ayuda primero. Cada guardado queda en la auditoría en Cuestionarios y casos.",
    publishCopyReadyBody: (revision) =>
      `Este borrador tiene cambios de texto guardados (revisión ${revision}). Publicar crea la siguiente versión activa para nuevos cuestionarios. Clientes y despachos en curso conservan la versión que iniciaron. Publicar queda en la auditoría.`,
    formTitleEditCopy: "Editar etiqueta y ayuda",
    formTitleEdit: "Editar pregunta",
    formTitleAdd: "Agregar pregunta",
    formIntroCopy:
      "Solo pueden cambiar etiquetas y ayuda en inglés y español. Tipo, opciones, visibilidad y orden permanecen como están guardados.",
    formIntroEdit: "La clave no cambia, así las respuestas guardadas siguen coincidiendo.",
    formIntroAdd: "Una nueva pregunta se agrega al final del flujo. No hace falta un grupo.",
    questionKeyLabel: "Clave de pregunta",
    questionKeyHint: "Solo minúsculas, dígitos y guiones bajos (mínimo dos caracteres). Ejemplo:",
    answerTypeLabel: "Tipo de respuesta",
    englishLabel: "Etiqueta en inglés",
    spanishLabel: "Etiqueta en español",
    englishHelp: "Ayuda en inglés (opcional)",
    spanishHelp: "Ayuda en español (opcional)",
    requiredLabel: "Obligatoria",
    requiredConditionalNote:
      "Esta pregunta solo es obligatoria en algunos casos. Deje Obligatoria sin cambiar para conservar la regla.",
    lookupLabel: "Tabla de consulta",
    choicesHeading: "Opciones (al menos dos)",
    addChoice: "Agregar opción",
    valuePlaceholder: "valor",
    enPlaceholder: "Inglés",
    esPlaceholder: "Español",
    followCheckbox: "Mostrar solo después de una respuesta anterior",
    followKeepVisibility: "Se conserva una condición guardada. Active el seguimiento arriba para reemplazarla.",
    followEarlierQuestion: "Pregunta anterior",
    followCondition: "Condición",
    followChooseQuestion: "Elija una pregunta",
    followChooseValue: "Elija un valor",
    followValue: "Valor",
    draftClosed: (status) =>
      `Este borrador está ${status}. Abra el cuestionario publicado para iniciar otro borrador.`,
    groupingSummary: "Agrupación (opcional)",
    groupingBody:
      "Los grupos no son obligatorios y no se muestran a los clientes. Nombres de formularios, números y mapeos PDF son configuración aparte.",
    openPublishedVersion: "Abrir la versión publicada",
    followOps: {
      equals: "es",
      not_equals: "no es",
      answered: "está respondida",
      not_answered: "no está respondida",
    },
  },
  inspectorDeps: {
    dependencyLine: (kind, sourceType, sourceKey, targetType, targetKey, targetQuestion) =>
      `${kind}: ${sourceType} ${sourceKey} → ${targetType} ${targetKey}${
        targetQuestion ? ` (pregunta ${targetQuestion})` : ""
      }`,
    questionSuffix: (key) => ` (pregunta ${key})`,
  },
};

export function adminQuestionnaireCopy(language: AppLanguage): AdminQuestionnaireCopy {
  return pickLang(language, EN, ES);
}