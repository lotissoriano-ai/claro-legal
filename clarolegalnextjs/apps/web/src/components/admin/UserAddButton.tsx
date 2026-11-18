"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { Modal } from "@/components/admin/Modal";
import { type StaffRoleOption, staffRoleOptionsFromCatalog } from "@/components/admin/staffRoles";

const PORTALS = [
  { value: "client", label: "Client" },
  { value: "firm", label: "Law firm" },
  { value: "staff", label: "Staff" },
] as const;

export function UserAddButton({
  canCreate,
  canCreateEndUser,
  canCreateStaff,
  firms,
  roleOptions = staffRoleOptionsFromCatalog(null),
}: {
  canCreate: boolean;
  canCreateEndUser: boolean;
  canCreateStaff: boolean;
  firms: { id: string; name: string }[];
  roleOptions?: StaffRoleOption[];
}) {
  const [open, setOpen] = useState(false);
  if (!canCreate) {
    return null;
  }
  return (
    <>
      <button className="btn btn--primary" type="button" onClick={() => setOpen(true)}>
        Add user
      </button>
      {open ? (
        <Modal title="Add a user" wide onClose={() => setOpen(false)}>
          <UserAddForm
            firms={firms}
            canCreateEndUser={canCreateEndUser}
            canCreateStaff={canCreateStaff}
            roleOptions={roleOptions}
            onDone={() => setOpen(false)}
          />
        </Modal>
      ) : null}
    </>
  );
}

function UserAddForm({
  firms,
  canCreateEndUser,
  canCreateStaff,
  roleOptions,
  onDone,
}: {
  firms: { id: string; name: string }[];
  canCreateEndUser: boolean;
  canCreateStaff: boolean;
  roleOptions: StaffRoleOption[];
  onDone: () => void;
}) {
  const router = useRouter();
  const allowedPortals = PORTALS.filter(
    (item) =>
      (item.value === "staff" && canCreateStaff) ||
      ((item.value === "client" || item.value === "firm") && canCreateEndUser),
  );
  const defaultPortal = allowedPortals[0]?.value ?? "staff";
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [portal, setPortal] = useState<(typeof PORTALS)[number]["value"]>(defaultPortal);
  const [firmId, setFirmId] = useState(firms[0]?.id ?? "");
  const [staffRole, setStaffRole] = useState(roleOptions[0]?.value ?? "support");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const effectivePortal = allowedPortals.some((item) => item.value === portal) ? portal : defaultPortal;

  const ready =
    allowedPortals.length > 0 &&
    reason.trim().length >= 5 &&
    email.trim().length >= 5 &&
    (effectivePortal !== "firm" || firmId.length > 0);

  async function submit() {
    setPending(true);
    setMessage(null);
    const body: Record<string, unknown> = {
      email: email.trim(),
      portal: effectivePortal,
      reason,
    };
    const name = displayName.trim();
    if (name) body.display_name = name;
    if (effectivePortal === "firm") body.firm_id = firmId;
    if (effectivePortal === "staff") body.staff_role = staffRole;
    const result = await postAccess("users", body);
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "The account could not be created.");
      return;
    }
    const invite = result.payload.invite_sent === true;
    setMessage(
      invite
        ? "Account created. PropelAuth emailed them so they can set a password and sign in."
        : "Account created. They can sign in with PropelAuth using this email.",
    );
    router.refresh();
    setTimeout(() => onDone(), 1200);
  }

  return (
    <div className="qv-form">
      <p className="audit-intro">
        Creates a new sign-in for PropelAuth and links access in Claro. Staff accounts use the admin console; client and law-firm
        accounts are limited to platform administrators.
      </p>
      <label>
        Email
        <input
          className="qn-input"
          type="email"
          autoFocus
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="name@example.com"
        />
      </label>
      <label>
        Display name <span className="admin-sub">(optional)</span>
        <input className="qn-input" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={200} />
      </label>
      {allowedPortals.length > 1 ? (
        <label>
          Portal
          <select
            className="qn-input"
            value={portal}
            onChange={(event) => setPortal(event.target.value as (typeof PORTALS)[number]["value"])}
          >
            {allowedPortals.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      ) : allowedPortals.length === 1 ? (
        <p className="timeline-meta">Account type: {allowedPortals[0].label}</p>
      ) : null}
      {effectivePortal === "firm" ? (
        <label>
          Firm
          <select className="qn-input" value={firmId} onChange={(event) => setFirmId(event.target.value)}>
            {firms.length === 0 ? <option value="">No approved firms</option> : null}
            {firms.map((firm) => (
              <option key={firm.id} value={firm.id}>
                {firm.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      {effectivePortal === "staff" ? (
        <label>
          Staff role
          <select className="qn-input" value={staffRole} onChange={(event) => setStaffRole(event.target.value)}>
            {roleOptions.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Reason
        <input className="qn-input" value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={500} />
      </label>
      <div className="qv-actions">
        <button className="btn btn--primary" type="button" disabled={pending || !ready} onClick={() => void submit()}>
          {pending ? "Creating…" : "Create account"}
        </button>
      </div>
      {message ? <p className="timeline-meta">{message}</p> : null}
    </div>
  );
}
