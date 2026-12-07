"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { Modal } from "@/components/admin/Modal";
import { type StaffRoleOption, staffRoleOptionsFromCatalog } from "@/components/admin/staffRoles";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

export type StaffGrantCandidate = {
  id: string;
  email: string | null;
  display_name: string | null;
};

function personLabel(user: StaffGrantCandidate, noEmail: string) {
  const email = user.email ?? noEmail;
  return user.display_name ? `${email} — ${user.display_name}` : email;
}

export function StaffAddButton({
  locale,
  users: seedUsers,
  roleOptions,
}: {
  locale: string;
  users: StaffGrantCandidate[];
  roleOptions?: StaffRoleOption[];
}) {
  const lang = adminRouteLanguage(locale);
  const f = useMemo(() => adminFormsCopy(lang), [lang]);
  const roles = roleOptions ?? staffRoleOptionsFromCatalog(null, lang);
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
        {f.staff.addRole}
      </button>
      {open ? (
        <Modal title={f.staff.addTitle} onClose={() => setOpen(false)}>
          <StaffRoleForm locale={locale} users={users} roleOptions={roles} onDone={() => setOpen(false)} />
        </Modal>
      ) : null}
    </>
  );
}

export function StaffRoleForm({
  locale,
  users,
  roleOptions,
  onDone,
}: {
  locale: string;
  users: StaffGrantCandidate[];
  roleOptions: StaffRoleOption[];
  onDone?: () => void;
}) {
  const router = useRouter();
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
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
      setMessage(result.message ?? f.staff.grantFailed);
      return;
    }
    router.refresh();
    onDone?.();
  }

  return (
    <div className="qv-form">
      <label>
        {f.staff.staffAccount}
        {users.length === 0 ? (
          <p className="timeline-meta" style={{ margin: "0.35rem 0 0" }}>
            {f.staff.noStaffUsers}
          </p>
        ) : (
          <select value={userId} autoFocus onChange={(event) => setUserId(event.target.value)}>
            <option value="">{f.common.choosePerson}</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {personLabel(user, f.common.noEmail)}
              </option>
            ))}
          </select>
        )}
      </label>
      <label>
        {f.staff.roleLabel}
        <select value={role} onChange={(event) => setRole(event.target.value)}>
          {roleOptions.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {f.common.reason}
        <input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
      </label>
      <button
        className="btn btn--primary"
        type="button"
        disabled={pending || reason.trim().length < 5 || userId.length < 36 || users.length === 0}
        onClick={grant}
      >
        {pending ? f.staff.granting : f.staff.grant}
      </button>
      {message ? <p className="timeline-meta">{message}</p> : null}
    </div>
  );
}

export function RevokeRoleButton({ locale, grantId }: { locale: string; grantId: string }) {
  const router = useRouter();
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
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
      setMessage(result.message ?? f.staff.removeFailed);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <button className="btn" type="button" onClick={() => setOpen(true)}>
        {f.common.remove}
      </button>
      {open ? (
        <Modal title={f.staff.removeTitle} onClose={() => setOpen(false)}>
          <div className="qv-form">
            <label>
              {f.common.reason}
              <input autoFocus value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
            </label>
            <button className="btn btn--primary" type="button" disabled={pending || reason.trim().length < 5} onClick={revoke}>
              {pending ? f.staff.removing : f.staff.removeRole}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}