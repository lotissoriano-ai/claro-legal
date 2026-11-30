import type { AppLanguage } from "@/lib/locale";

type ShellCopy = {
  nav: {
    overview: string;
    matters: string;
    settings: string;
    clients: string;
    signOut: string;
    portalHome: string;
    menu: string;
    closeMenu: string;
  };
  language: {
    label: string;
    en: string;
    es: string;
  };
};

const COPY: Record<AppLanguage, ShellCopy> = {
  en: {
    nav: {
      overview: "Overview",
      matters: "My matters",
      settings: "Settings",
      clients: "Client matters",
      signOut: "Sign out",
      portalHome: "← Portal home",
      menu: "Menu",
      closeMenu: "Close",
    },
    language: { label: "Language", en: "English", es: "Spanish" },
  },
  es: {
    nav: {
      overview: "Resumen",
      matters: "Mis asuntos",
      settings: "Configuración",
      clients: "Asuntos de clientes",
      signOut: "Cerrar sesión",
      portalHome: "← Inicio del portal",
      menu: "Menú",
      closeMenu: "Cerrar",
    },
    language: { label: "Idioma", en: "English", es: "Español" },
  },
};

export function shellCopy(language: AppLanguage): ShellCopy {
  return COPY[language];
}