import { requireEnv } from "@/lib/requiredEnv";

function authHeaders(): Record<string, string> {
  const key = requireEnv("PROPELAUTH_ADMIN_API_KEY");
  return {
    Authorization: `Bearer ${key}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

function readUserId(payload: Record<string, unknown>): string | null {
  const id = payload.user_id ?? payload.userId;
  return typeof id === "string" && id.length > 0 ? id : null;
}

export async function propelAuthUserIdByEmail(email: string): Promise<string | null> {
  const authUrl = requireEnv("NEXT_PUBLIC_AUTH_URL").replace(/\/$/, "");
  const normalized = email.trim().toLowerCase();
  const encoded = encodeURIComponent(normalized);

  const direct = await fetch(`${authUrl}/api/backend/v1/user/email/${encoded}`, {
    headers: authHeaders(),
    cache: "no-store",
  });
  if (direct.status === 404) {
    return null;
  }
  if (direct.ok) {
    const payload = (await direct.json()) as Record<string, unknown>;
    return readUserId(payload);
  }

  const query = await fetch(`${authUrl}/api/backend/v1/user/query`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({
      page_size: 10,
      page_number: 0,
      email_or_username: normalized,
    }),
    cache: "no-store",
  });
  if (!query.ok) {
    throw new Error(`propelauth_lookup_${query.status}`);
  }
  const data = (await query.json()) as { users?: Record<string, unknown>[] };
  const users = data.users ?? [];
  const exact = users.find((user) => String(user.email ?? "").toLowerCase() === normalized);
  return exact ? readUserId(exact) : null;
}

export async function propelAuthUpdatePassword(userId: string, password: string): Promise<void> {
  const authUrl = requireEnv("NEXT_PUBLIC_AUTH_URL").replace(/\/$/, "");
  const response = await fetch(`${authUrl}/api/backend/v1/user/${encodeURIComponent(userId)}/password`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({
      password,
      ask_user_to_update_password_on_login: false,
      askUserToUpdatePasswordOnLogin: false,
    }),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`propelauth_password_${response.status}`);
  }
}