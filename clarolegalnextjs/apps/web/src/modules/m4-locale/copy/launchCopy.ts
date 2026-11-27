import type { AppLanguage } from "@/lib/locale";
import { pickLang } from "./pick";

export type LaunchCopy = {
  incompleteTitle: string;
  incompleteMessage: string;
  titles: Record<string, string>;
  messages: Record<string, string>;
  supportHint: string;
  signIn: string;
  forgotPassword: string;
  home: string;
};

const EN: LaunchCopy = {
  incompleteTitle: "Link incomplete",
  incompleteMessage:
    "This page needs the sign-in link from your purchase email. Open the full link or request a new one from support.",
  titles: {
    TOKEN_EXPIRED: "Link expired",
    TOKEN_ALREADY_USED: "Link already used",
    ENTITLEMENT_INACTIVE: "Access no longer active",
    TOKEN_INVALID: "Link invalid",
    LAUNCH_FAILED: "Could not open your workspace",
    DEPENDENCY_UNAVAILABLE: "Sign-in setup unavailable",
  },
  messages: {
    TOKEN_INVALID: "This link is missing or invalid.",
    LAUNCH_FAILED: "This link could not be used.",
    DEPENDENCY_UNAVAILABLE: "Sign-in setup is temporarily unavailable. Try again in a few minutes.",
  },
  supportHint: "paid but can't get in",
  signIn: "Sign in",
  forgotPassword: "Forgot password",
  home: "Home",
};

const ES: LaunchCopy = {
  incompleteTitle: "Enlace incompleto",
  incompleteMessage:
    "Esta página necesita el enlace de inicio de sesión de su correo de compra. Abra el enlace completo o solicite uno nuevo al soporte.",
  titles: {
    TOKEN_EXPIRED: "Enlace vencido",
    TOKEN_ALREADY_USED: "Enlace ya usado",
    ENTITLEMENT_INACTIVE: "Acceso ya no activo",
    TOKEN_INVALID: "Enlace no válido",
    LAUNCH_FAILED: "No se pudo abrir su espacio",
    DEPENDENCY_UNAVAILABLE: "Configuración de acceso no disponible",
  },
  messages: {
    TOKEN_INVALID: "Falta este enlace o no es válido.",
    LAUNCH_FAILED: "No se pudo usar este enlace.",
    DEPENDENCY_UNAVAILABLE: "El acceso no está disponible temporalmente. Intente de nuevo en unos minutos.",
  },
  supportHint: "pagó y no puede entrar",
  signIn: "Iniciar sesión",
  forgotPassword: "Olvidé mi contraseña",
  home: "Inicio",
};

export function launchCopy(language: AppLanguage): LaunchCopy {
  return pickLang(language, EN, ES);
}

export function launchErrorTitle(code: string | undefined, language: AppLanguage): string {
  const copy = launchCopy(language);
  return (code && copy.titles[code]) || copy.titles.LAUNCH_FAILED;
}

export function launchErrorMessage(
  code: string | undefined,
  upstream: string | undefined,
  language: AppLanguage,
): string {
  const copy = launchCopy(language);
  if (code && copy.messages[code]) {
    return copy.messages[code];
  }
  if (upstream?.trim()) {
    return upstream;
  }
  return copy.messages.LAUNCH_FAILED;
}