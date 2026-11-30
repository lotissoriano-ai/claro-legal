import type { AdminUser } from "@/lib/adminTypes";

export function isSuperAdminPortalUser(user: Pick<AdminUser, "is_platform_admin">): boolean {
  return user.is_platform_admin;
}

export function accessLabel(user: Pick<AdminUser, "is_platform_admin" | "has_staff" | "has_firm" | "has_client">): string {
  const parts: string[] = [];
  if (isSuperAdminPortalUser(user)) {
    parts.push("SuperAdmin");
  } else if (user.has_staff) {
    parts.push("AdminStaff");
  }
  if (user.has_firm) {
    parts.push("Law firm");
  }
  if (user.has_client) {
    parts.push("Client");
  }
  return parts.length > 0 ? parts.join(" · ") : "No portal";
}