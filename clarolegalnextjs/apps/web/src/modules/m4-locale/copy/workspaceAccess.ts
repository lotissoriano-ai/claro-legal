import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type WorkspaceAccessCopy = {
  bootstrapFailed: string;
  accessLoadFailed: string;
};

const COPY: Record<AppLanguage, WorkspaceAccessCopy> = {
  en: {
    bootstrapFailed: "Your account could not be confirmed. Try signing in again.",
    accessLoadFailed: "Workspace access could not be loaded.",
  },
  es: {
    bootstrapFailed: "No se pudo confirmar su cuenta. Intente iniciar sesión de nuevo.",
    accessLoadFailed: "No se pudo cargar el acceso al espacio de trabajo.",
  },
};

export function workspaceAccessCopy(language: AppLanguage): WorkspaceAccessCopy {
  return pickLang(language, COPY.en, COPY.es);
}