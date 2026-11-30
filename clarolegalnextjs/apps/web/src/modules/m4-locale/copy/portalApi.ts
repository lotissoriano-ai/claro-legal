import type { AppLanguage } from "@/lib/locale";
import { customerPortalCopy } from "./customerPortal";
import { firmPortalCopy } from "./firmPortal";

/** Localized fallback when list/load APIs fail (M4-03 app messages). */
export function portalCasesLoadError(language: AppLanguage, scope: "me" | "firm"): string {
  return scope === "firm"
    ? firmPortalCopy(language).errors.casesLoadFailed
    : customerPortalCopy(language).errors.casesLoadFailed;
}

export function portalClientCreateError(language: AppLanguage): string {
  return firmPortalCopy(language).errors.clientCreateFailed;
}

const ACCESS_ERROR: Record<AppLanguage, Record<string, string>> = {
  en: {
    CLIENT_NAME_REQUIRED: "Enter a client name before continuing.",
    CLIENT_NAME_TOO_LONG: "Shorten the client name.",
    FIRM_NOT_APPROVED: "No approved firm is linked to this account.",
    NO_CLIENT_SLOTS: "No client slots are available. Purchase a firm package first.",
    FORBIDDEN: "You do not have permission for this action.",
    CONFLICT: "This action conflicts with a recent change. Refresh and try again.",
  },
  es: {
    CLIENT_NAME_REQUIRED: "Ingrese el nombre del cliente antes de continuar.",
    CLIENT_NAME_TOO_LONG: "Acorte el nombre del cliente.",
    FIRM_NOT_APPROVED: "No hay un bufete aprobado vinculado a esta cuenta.",
    NO_CLIENT_SLOTS: "No hay cupos de clientes. Compre un paquete de bufete primero.",
    FORBIDDEN: "No tiene permiso para esta acción.",
    CONFLICT: "Esta acción entra en conflicto con un cambio reciente. Actualice e intente de nuevo.",
  },
};

/** Prefer known codes; otherwise return upstream text or fallback (M4-03). */
export function localizePortalApiError(
  language: AppLanguage,
  code: string | null | undefined,
  upstreamMessage: string | null | undefined,
  fallback: string,
): string {
  if (code) {
    const table = ACCESS_ERROR[language];
    if (table[code]) {
      return table[code];
    }
  }
  const trimmed = upstreamMessage?.trim();
  if (trimmed) {
    return trimmed;
  }
  return fallback;
}