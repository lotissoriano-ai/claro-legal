import type { AppLanguage } from "@/lib/locale";

const ADMIN_PORTAL = {
  en: {
    common: {
      platformLoadFailed: "Platform data could not be loaded.",
    },
    role: {
      superAdmin: "SuperAdmin",
      adminStaff: "AdminStaff",
    },
  },
  es: {
    common: {
      platformLoadFailed: "No se pudieron cargar los datos de la plataforma.",
    },
    role: {
      superAdmin: "SuperAdmin",
      adminStaff: "AdminStaff",
    },
  },
} as const satisfies Record<AppLanguage, unknown>;

export function adminPortalCopy(language: AppLanguage) {
  return ADMIN_PORTAL[language] ?? ADMIN_PORTAL.en;
}