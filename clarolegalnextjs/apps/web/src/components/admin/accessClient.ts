export async function putAccess(path: string, body: unknown) {
  const response = await fetch(`/api/admin/access/${path}`, {
    method: "PUT",
    headers: {
      "content-type": "application/json",
      "x-claro-csrf": "1",
      "idempotency-key": crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  const message = payload?.error?.message as string | undefined;
  return { ok: response.ok, payload, message };
}

export async function postAccess(path: string, body: unknown) {
  const response = await fetch(`/api/admin/access/${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-claro-csrf": "1",
      "idempotency-key": crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  const message = payload?.error?.message as string | undefined;
  return { ok: response.ok, payload, message };
}

export type AccessAssignee = {
  grant_id: string;
  user_id: string;
  email: string | null;
  display_name: string | null;
  status: string;
  granted_at: string;
};

export async function deleteAccess(path: string, body: unknown) {
  const response = await fetch(`/api/admin/access/${path}`, {
    method: "DELETE",
    headers: {
      "content-type": "application/json",
      "x-claro-csrf": "1",
      "idempotency-key": crypto.randomUUID(),
    },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  const err = payload?.error as Record<string, unknown> | undefined;
  const message = err?.message as string | undefined;
  const assignees = Array.isArray(err?.assignees) ? (err.assignees as AccessAssignee[]) : undefined;
  return { ok: response.ok, payload, message, assignees };
}
