import { redirect, unstable_rethrow } from "next/navigation";
import { getAccessTokenAsync, getUserOrRedirect } from "@propelauth/nextjs/server/app-router";
import { signInRedirectUrl } from "@/lib/signIn";
import { requireEnv } from "@/lib/requiredEnv";
import { displayLanguageFromRequest } from "@/lib/requestLocale";
import { workspaceAccessCopy } from "@/modules/m4-locale/copy/workspaceAccess";

export type PortalAccess = {
  user: {
    id: string;
    email: string | null;
    display_name: string | null;
    status: string;
    locale: string;
    mobile_phone: string | null;
    is_platform_admin: boolean;
  };
  portals: {
    client: boolean;
    firm: boolean;
    admin: boolean;
  };
  actions: {
    can_view: boolean;
    can_edit: boolean;
    can_generate: boolean;
    can_download: boolean;
  };
  notifications: {
    questionnaire_reminder_whatsapp_enabled: boolean;
  };
};

export type AccessResult =
  | { ok: true; access: PortalAccess }
  | { ok: false; message: string };

const apiUrl = requireEnv("ACCESS_API_URL");

export async function loadAccess(): Promise<AccessResult> {
  await getUserOrRedirect({ returnToCurrentPath: true });
  const token = await getAccessTokenAsync();
  if (!token) {
    redirect(signInRedirectUrl("/"));
  }
  const language = await displayLanguageFromRequest();
  const errors = workspaceAccessCopy(language);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  try {
    const bootstrap = await fetch(`${apiUrl}/api/v1/auth/bootstrap`, {
      method: "POST",
      headers,
      body: "{}",
      cache: "no-store",
    });
    if (bootstrap.status === 401) {
      redirect(signInRedirectUrl("/"));
    }
    if (!bootstrap.ok) {
      return { ok: false, message: errors.bootstrapFailed };
    }

    const accessResponse = await fetch(`${apiUrl}/api/v1/me/access`, {
      headers,
      cache: "no-store",
    });
    if (accessResponse.status === 401) {
      redirect(signInRedirectUrl("/"));
    }
    if (!accessResponse.ok) {
      return { ok: false, message: errors.accessLoadFailed };
    }
    const access = (await accessResponse.json()) as PortalAccess;
    return { ok: true, access };
  } catch (error) {
    unstable_rethrow(error);
    return { ok: false, message: errors.accessLoadFailed };
  }
}
