"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { Modal } from "@/components/admin/Modal";
import { type StaffRoleOption, staffRoleOptionsFromCatalog } from "@/components/admin/staffRoles";

export type StaffGrantCandidate = {
  id: string;
  email: string | null;
  display_name: string | null;
};

function personLabel(user: StaffGrantCandidate) {
  const email = user.email ?? "No email";
  return user.display_name ? `${email} — ${user.display_name}` : email;
}

export function StaffAddButton({
  users: seedUsers,
  roleOptions = staffRoleOptionsFromCatalog(null),
}: {
  users: StaffGrantCandidate[];
  roleOptions?: StaffRoleOption[];
}) {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState(seedUsers);

  useEffect(() => {
    setUsers(seedUsers);
  }, [seedUsers]);

  useEffect(() => {
    if (!open) {
      return;
    }
    let cancelled = false;
    (async () => {
      const response = await fetch("/api/admin/staff-candidates", {
        headers: { "x-claro-csrf": "1" },
        cache: "no-store",
      });
      if (!response.ok || cancelled) {
        return;
      }
      const payload = (await response.json()) as { users?: StaffGrantCandidate[] };
      if (!cancelled && Array.isArray(payload.users)) {
        setUsers(payload.users);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  return (
    <>
      <button className="btn btn--primary" type="button" onClick={() => setOpen(true)}>
        Add role
      </button>
      {open ? (
        <Modal title="Add a staff role" onClose={() => setOpen(false)}>
          <StaffRoleForm users={users} roleOptions={roleOptions} onDone={() => setOpen(false)} />
        </Modal>
      ) : null}
    </>
  );
}

export function StaffRoleForm({
  users,
  roleOptions,
  onDone,
}: {
  users: StaffGrantCandidate[];
  roleOptions: StaffRoleOption[];
  onDone?: () => void;
}) {
  const router = useRouter();
  const [userId, setUserId] = useState(users[0]?.id ?? "");
  const [role, setRole] = useState(roleOptions[0]?.value ?? "support");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function grant() {
    setPending(true);
    setMessage(null);
    const result = await postAccess("staff/roles", { user_id: userId.trim(), role, reason });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "The role could not be granted.");
      return;
    }
    router.refresh();
    onDone?.();
  }

  return (
    <div className="qv-form">
      <label>
        Staff account
        {users.length === 0 ? (
          <p className="timeline-meta" style={{ margin: "0.35rem 0 0" }}>
            No staff-console accounts match. Create a staff user under Users first (not client or law firm).
          </p>
        ) : (
          <select value={userId} autoFocus onChange={(event) => setUserId(event.target.value)}>
            <option value="">Choose a person</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {personLabel(user)}
              </option>
            ))}
          </select>
        )}
      </label>
      <label>
        Role
        <select value={role} onChange={(event) => setRole(event.target.value)}>
          {roleOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Reason
        <input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
      </label>
      <button
        className="btn btn--primary"
        type="button"
        disabled={pending || reason.trim().length < 5 || userId.length < 36 || users.length === 0}
        onClick={grant}
      >
        {pending ? "Saving…" : "Grant role"}
      </button>
      {message ? <p className="timeline-meta">{message}</p> : null}
    </div>
  );
}

export function RevokeRoleButton({ grantId }: { grantId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function revoke() {
    setPending(true);
    setMessage(null);
    const result = await postAccess(`staff/roles/${grantId}/revoke`, { reason });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "The role could not be removed.");
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button className="btn" type="button" onClick={() => setOpen(true)}>
        Remove
      </button>
      {open ? (
        <Modal title="Remove staff role" onClose={() => setOpen(false)}>
          <div className="qv-form">
            <label>
              Reason
              <input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
            </label>
            <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={revoke}>
              {pending ? "Removing…" : "Remove role"}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}
