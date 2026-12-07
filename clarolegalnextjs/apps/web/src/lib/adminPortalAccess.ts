import type { AppLanguage } from "@/lib/locale";
import type { AdminUser } from "@/lib/adminTypes";
import { adminPortalAccessLabel } from "@/modules/m4-locale/copy/adminPortal";

export function isSuperAdminPortalUser(user: Pick<AdminUser, "is_platform_admin">): boolean {
  return user.is_platform_admin;
}

export function accessLabel(
  user: Pick<AdminUser, "is_platform_admin" | "has_staff" | "has_firm" | "has_client">,
  language: AppLanguage = "en",
): string {
  return adminPortalAccessLabel(user, language);
}