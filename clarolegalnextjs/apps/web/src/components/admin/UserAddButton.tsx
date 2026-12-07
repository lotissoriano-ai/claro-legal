"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { postAccess } from "@/components/admin/accessClient";
import { Modal } from "@/components/admin/Modal";
import { type StaffRoleOption, staffRoleOptionsFromCatalog } from "@/components/admin/staffRoles";
import { adminFormsCopy, adminRouteLanguage } from "@/modules/m4-locale";

const PORTAL_VALUES = ["client", "firm", "staff"] as const;

export function UserAddButton({
  locale,
  canCreate,
  canCreateEndUser,
  canCreateStaff,
  firms,
  roleOptions,
}: {
  locale: string;
  canCreate: boolean;
  canCreateEndUser: boolean;
  canCreateStaff: boolean;
  firms: { id: string; name: string }[];
  roleOptions?: StaffRoleOption[];
}) {
  const lang = adminRouteLanguage(locale);
  const f = useMemo(() => adminFormsCopy(lang), [lang]);
  const roles = roleOptions ?? staffRoleOptionsFromCatalog(null, lang);
  const [open, setOpen] = useState(false);
  if (!canCreate) {
    return null;
  }
  return (
    <>
      <button className="btn btn--primary" type="button" onClick={() => setOpen(true)}>
        {f.userAdd.button}
      </button>
      {open ? (
        <Modal title={f.userAdd.title} wide onClose={() => setOpen(false)}>
          <UserAddForm
            locale={locale}
            firms={firms}
            canCreateEndUser={canCreateEndUser}
            canCreateStaff={canCreateStaff}
            roleOptions={roles}
            onDone={() => setOpen(false)}
          />
        </Modal>
      ) : null}
    </>
  );
}

function UserAddForm({
  locale,
  firms,
  canCreateEndUser,
  canCreateStaff,
  roleOptions,
  onDone,
}: {
  locale: string;
  firms: { id: string; name: string }[];
  canCreateEndUser: boolean;
  canCreateStaff: boolean;
  roleOptions: StaffRoleOption[];
  onDone: () => void;
}) {
  const router = useRouter();
  const f = useMemo(() => adminFormsCopy(adminRouteLanguage(locale)), [locale]);
  const portals = useMemo(
    () =>
      PORTAL_VALUES.map((value) => ({
        value,
        label: f.userAdd.portals[value],
      })),
    [f],
  );
  const allowedPortals = portals.filter(
    (item) =>
      (item.value === "staff" && canCreateStaff) ||
      ((item.value === "client" || item.value === "firm") && canCreateEndUser),
  );
  const defaultPortal = allowedPortals[0]?.value ?? "staff";
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [portal, setPortal] = useState<(typeof PORTAL_VALUES)[number]>(defaultPortal);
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
      setMessage(result.message ?? f.userAdd.createFailed);
      return;
    }
    const invite = result.payload.invite_sent === true;
    setMessage(invite ? f.userAdd.createdInvite : f.userAdd.createdNoInvite);
    router.refresh();
    setTimeout(() => onDone(), 1200);
  }

  return (
    <div className="qv-form">
      <p className="audit-intro">{f.userAdd.intro}</p>
      <label>
        {f.common.email}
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
        {f.userAdd.displayName} <span className="admin-sub">{f.common.optional}</span>
        <input className="qn-input" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={200} />
      </label>
      {allowedPortals.length > 1 ? (
        <label>
          {f.userAdd.portal}
          <select
            className="qn-input"
            value={portal}
            onChange={(event) => setPortal(event.target.value as (typeof PORTAL_VALUES)[number])}
          >
            {allowedPortals.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      ) : allowedPortals.length === 1 ? (
        <p className="timeline-meta">{f.userAdd.accountType(allowedPortals[0].label)}</p>
      ) : null}
      {effectivePortal === "firm" ? (
        <label>
          {f.userAdd.firm}
          <select className="qn-input" value={firmId} onChange={(event) => setFirmId(event.target.value)}>
            {firms.length === 0 ? <option value="">{f.userAdd.noApprovedFirms}</option> : null}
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
          {f.userAdd.staffRole}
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
        {f.common.reason}
        <input className="qn-input" value={reason} onChange={(event) => setReason(event.target.value)} minLength={5} maxLength={500} />
      </label>
      <div className="qv-actions">
        <button className="btn btn--primary" type="button" disabled={pending || !ready} onClick={() => void submit()}>
          {pending ? f.userAdd.creating : f.userAdd.create}
        </button>
      </div>
      {message ? <p className="timeline-meta">{message}</p> : null}
    </div>
  );
}