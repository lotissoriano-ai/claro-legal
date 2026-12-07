import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

/** Case API + engine validation codes (questionnaire fields). */
const QUESTIONNAIRE: Record<AppLanguage, Record<string, string>> = {
  en: {
    REQUIRED: "This question is required. Please enter your answer.",
    REQUIRED_CHOICE: "This question is required. Please choose an answer.",
    REQUIRED_MULTI: "This question is required. Select at least one option.",
    REQUIRED_DATE: "This question is required. Please enter a date.",
    REQUIRED_NUMBER: "This question is required. Please enter a number.",
    TOO_LONG: "Shorten this answer.",
    TOO_SHORT: "Add a little more detail.",
    INVALID_EMAIL: "Enter an email address like name@example.com.",
    INVALID_PHONE: "Enter a phone number with 7 to 15 digits.",
    INVALID_IDENTIFIER: "Use 4 to 32 letters, numbers, or dashes.",
    NAME_INCOMPLETE: "Enter at least a first and last name.",
    ADDRESS_INCOMPLETE: "Enter the street, city, state, and ZIP code.",
    OPTION_NOT_AVAILABLE: "This choice no longer applies. Please choose again.",
    TOO_FEW_CHOICES: "Select more options.",
    TOO_MANY_CHOICES: "Select fewer options.",
    INVALID_DATE: "Enter a valid date.",
    DATE_TOO_LATE: "This date is too late.",
    DATE_TOO_EARLY: "This date is too early.",
    DATE_NOT_AFTER_REFERENCE: "This date must be after the earlier date you entered.",
    DATE_NOT_BEFORE_REFERENCE: "This date must be before the related date.",
    INVALID_PERIOD: "Choose how often this applies.",
    INVALID_NUMBER: "Enter a number.",
    NOT_WHOLE_NUMBER: "Enter a whole number.",
    BELOW_MINIMUM: "This number is too small.",
    ABOVE_MAXIMUM: "This number is too large.",
    BELOW_REFERENCE: "This number is lower than allowed by an earlier answer.",
    ABOVE_REFERENCE: "This number is higher than allowed by an earlier answer.",
    MIN_ITEMS: "Add at least one item before continuing.",
    REVIEW: "Please review this answer.",
  },
  es: {
    REQUIRED: "Esta pregunta es obligatoria. Escriba su respuesta.",
    REQUIRED_CHOICE: "Esta pregunta es obligatoria. Elija una respuesta.",
    REQUIRED_MULTI: "Esta pregunta es obligatoria. Seleccione al menos una opción.",
    REQUIRED_DATE: "Esta pregunta es obligatoria. Ingrese una fecha.",
    REQUIRED_NUMBER: "Esta pregunta es obligatoria. Ingrese un número.",
    TOO_LONG: "Acorte esta respuesta.",
    TOO_SHORT: "Agregue un poco más de detalle.",
    INVALID_EMAIL: "Ingrese un correo como nombre@ejemplo.com.",
    INVALID_PHONE: "Ingrese un teléfono de 7 a 15 dígitos.",
    INVALID_IDENTIFIER: "Use de 4 a 32 letras, números o guiones.",
    NAME_INCOMPLETE: "Ingrese al menos nombre y apellido.",
    ADDRESS_INCOMPLETE: "Ingrese calle, ciudad, estado y código postal.",
    OPTION_NOT_AVAILABLE: "Esta opción ya no aplica. Elija otra.",
    TOO_FEW_CHOICES: "Seleccione más opciones.",
    TOO_MANY_CHOICES: "Seleccione menos opciones.",
    INVALID_DATE: "Ingrese una fecha válida.",
    DATE_TOO_LATE: "Esta fecha es demasiado tarde.",
    DATE_TOO_EARLY: "Esta fecha es demasiado temprana.",
    DATE_NOT_AFTER_REFERENCE: "Esta fecha debe ser posterior a la fecha anterior.",
    DATE_NOT_BEFORE_REFERENCE: "Esta fecha debe ser anterior a la fecha relacionada.",
    INVALID_PERIOD: "Elija con qué frecuencia aplica.",
    INVALID_NUMBER: "Ingrese un número.",
    NOT_WHOLE_NUMBER: "Ingrese un número entero.",
    BELOW_MINIMUM: "Este número es demasiado pequeño.",
    ABOVE_MAXIMUM: "Este número es demasiado grande.",
    BELOW_REFERENCE: "Este número es menor que lo permitido por una respuesta anterior.",
    ABOVE_REFERENCE: "Este número es mayor que lo permitido por una respuesta anterior.",
    MIN_ITEMS: "Agregue al menos un elemento antes de continuar.",
    REVIEW: "Revise esta respuesta.",
  },
};

/** HTML5 constraint validation for auth forms (sign-in, forgot password). */
const AUTH_INPUT: Record<AppLanguage, { emailRequired: string; emailInvalid: string; passwordRequired: string }> = {
  en: {
    emailRequired: "Enter your email address.",
    emailInvalid: "Enter a valid email address.",
    passwordRequired: "Enter your password.",
  },
  es: {
    emailRequired: "Ingrese su correo electrónico.",
    emailInvalid: "Ingrese un correo válido.",
    passwordRequired: "Ingrese su contraseña.",
  },
};

export function questionnaireValidationMessage(
  code: string | null | undefined,
  language: AppLanguage = "en",
): string | null {
  if (!code) return null;
  const table = QUESTIONNAIRE[language];
  return table[code] ?? table.REVIEW;
}

export function authInputValidation(language: AppLanguage) {
  return AUTH_INPUT[language];
}

export function applyInputValidationMessages(
  input: HTMLInputElement,
  language: AppLanguage,
  field: "email" | "password",
) {
  const v = AUTH_INPUT[language];
  if (field === "email") {
    input.oninvalid = () => {
      if (input.validity.valueMissing) {
        input.setCustomValidity(v.emailRequired);
      } else if (input.validity.typeMismatch) {
        input.setCustomValidity(v.emailInvalid);
      } else {
        input.setCustomValidity("");
      }
    };
    input.oninput = () => input.setCustomValidity("");
  } else {
    input.oninvalid = () => {
      input.setCustomValidity(input.validity.valueMissing ? v.passwordRequired : "");
    };
    input.oninput = () => input.setCustomValidity("");
  }
}