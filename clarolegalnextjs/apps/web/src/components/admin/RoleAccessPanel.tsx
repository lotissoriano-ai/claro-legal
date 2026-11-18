"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteAccess, postAccess, putAccess, type AccessAssignee } from "@/components/admin/accessClient";
import { Modal } from "@/components/admin/Modal";
import styles from "@/components/admin/roleAccessPanel.module.css";
import type { RolePermissionCatalog } from "@/lib/admin";

const PERM_LABELS: Record<string, string> = {
  "questionnaire.copy_edit": "Edit label & help",
  "users.create_end_user": "Create end user",
  "users.create_staff": "Create staff",
  "users.manage_status": "Manage status",
  "firms.manage_status": "Manage status",
  "firms.manage_members": "Manage members",
  "entitlements.adjust": "Adjust entitlements",
  "answers.reveal": "Reveal sensitive answers",
  "access.roles_view": "View role access",
  "access.roles_manage": "Manage role access",
};

const GENERIC_ACTIONS = new Set(["view", "draft", "publish"]);

function permLabel(code: string) {
  if (PERM_LABELS[code]) {
    return PERM_LABELS[code];
  }
  const dot = code.indexOf(".");
  if (dot === -1) {
    return code.replaceAll("_", " ");
  }
  const domain = code.slice(0, dot).replaceAll("_", " ");
  const action = code.slice(dot + 1).replaceAll("_", " ");
  if (GENERIC_ACTIONS.has(code.slice(dot + 1))) {
    return `${action.charAt(0).toUpperCase() + action.slice(1)} ${domain}`;
  }
  return action.charAt(0).toUpperCase() + action.slice(1);
}

function slugifyCode(label: string) {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/_+/g, "_");
  return slug.length >= 2 ? slug.slice(0, 39) : "";
}

function PermissionMatrix({
  catalog,
  selected,
  readOnly,
  onToggle,
}: {
  catalog: RolePermissionCatalog;
  selected: string[];
  readOnly: boolean;
  onToggle?: (perm: string) => void;
}) {
  return (
    <div className={styles.matrix}>
      {catalog.modules.map((module) => (
        <fieldset key={module} className={styles.module}>
          <legend>{module}</legend>
          {(catalog.module_permissions[module] ?? []).map((perm) => {
            const on = selected.includes(perm);
            return (
              <label
                key={perm}
                className={`${styles.row} ${on ? styles.rowOn : styles.rowOff}`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  disabled={readOnly}
                  onChange={readOnly ? undefined : () => onToggle?.(perm)}
                />
                <span className={styles.labelText} title={perm}>
                  {permLabel(perm)}
                </span>
                {readOnly && on ? <span className={styles.grantedPill}>Granted</span> : null}
              </label>
            );
          })}
        </fieldset>
      ))}
    </div>
  );
}

export function RoleAccessPanel({
  catalog,
  canManage,
}: {
  catalog: RolePermissionCatalog;
  canManage: boolean;
}) {
  const router = useRouter();
  const [viewingCode, setViewingCode] = useState<string | null>(null);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newCode, setNewCode] = useState("");
  const [codeTouched, setCodeTouched] = useState(false);
  const [newPerms, setNewPerms] = useState<string[]>([]);
  const [addReason, setAddReason] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [deleteAssignees, setDeleteAssignees] = useState<AccessAssignee[] | null>(null);

  const viewing = useMemo(
    () => catalog.roles.find((role) => role.role === viewingCode) ?? null,
    [catalog.roles, viewingCode],
  );

  const editing = useMemo(
    () => catalog.roles.find((role) => role.role === editingCode) ?? null,
    [catalog.roles, editingCode],
  );

  const deleteRole = useMemo(
    () => catalog.roles.find((role) => role.role === deleteTarget) ?? null,
    [catalog.roles, deleteTarget],
  );

  const effectiveNewCode = (codeTouched ? newCode : slugifyCode(newLabel) || newCode).trim();

  const sortedRoles = useMemo(
  () => [...catalog.roles].sort((a, b) => a.label.localeCompare(b.label)),
    [catalog.roles],
  );

  function openView(roleCode: string) {
    const role = catalog.roles.find((item) => item.role === roleCode);
    if (!role) {
      return;
    }
    setViewingCode(roleCode);
    setMessage(null);
  }

  function openEdit(roleCode: string) {
    const role = catalog.roles.find((item) => item.role === roleCode);
    if (!role?.editable || !canManage) {
      return;
    }
    setEditingCode(roleCode);
    setSelected([...role.permissions]);
    setReason("");
    setMessage(null);
  }

  function openDelete(roleCode: string) {
    const role = catalog.roles.find((item) => item.role === roleCode);
    if (!canManage || !role || role.role === "platform_admin") {
      return;
    }
    setDeleteTarget(roleCode);
    setDeleteReason("");
    setDeleteAssignees(null);
    setMessage(null);
  }

  function togglePermission(perm: string) {
    setSelected((current) => (current.includes(perm) ? current.filter((p) => p !== perm) : [...current, perm]));
  }

  function toggleNewPermission(perm: string) {
    setNewPerms((current) => (current.includes(perm) ? current.filter((p) => p !== perm) : [...current, perm]));
  }

  async function save() {
    if (!editing) {
      return;
    }
    setPending(true);
    setMessage(null);
    const result = await putAccess(`role-permissions/${encodeURIComponent(editing.role)}`, {
      permissions: selected,
      reason: reason.trim(),
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "Permissions could not be saved.");
      return;
    }
    setEditingCode(null);
    router.refresh();
  }

  async function createRole() {
    setPending(true);
    setMessage(null);
    const result = await postAccess("role-definitions", {
      code: effectiveNewCode,
      label: newLabel.trim(),
      permissions: newPerms,
      reason: addReason.trim(),
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "The role could not be created.");
      return;
    }
    setAddOpen(false);
    setNewLabel("");
    setNewCode("");
    setCodeTouched(false);
    setNewPerms([]);
    setAddReason("");
    router.refresh();
  }

  async function confirmDelete() {
    if (!deleteRole) {
      return;
    }
    setPending(true);
    setMessage(null);
    setDeleteAssignees(null);
    const result = await deleteAccess(`role-permissions/${encodeURIComponent(deleteRole.role)}`, {
      reason: deleteReason.trim(),
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message ?? "The role could not be deleted.");
      if (result.assignees?.length) {
        setDeleteAssignees(result.assignees);
      }
      return;
    }
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <>
      <p className="panel-actions" style={{ marginBottom: "0.75rem" }}>
        {canManage ? (
          <button className="btn btn--primary btn--small" type="button" onClick={() => setAddOpen(true)}>
            Add role
          </button>
        ) : null}
      </p>
      <div className="audit-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">Role</th>
              <th scope="col">Code</th>
              <th scope="col">Permissions</th>
              <th scope="col">Assigned</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sortedRoles.map((role) => (
              <tr key={role.role}>
                <td>
                  <span className="audit-action">{role.label}</span>
                  {role.role === "platform_admin" ? <span className="admin-sub">Fixed</span> : null}
                  {role.is_system && role.role !== "platform_admin" ? <span className="admin-sub">System role</span> : null}
                </td>
                <td className="audit-when">{role.role}</td>
                <td>{role.permissions.length}</td>
                <td>{role.active_grants ? role.active_grants : "—"}</td>
                <td>
                  <span className="admin-row-actions">
                    <button type="button" className="btn btn--ghost btn--small" onClick={() => openView(role.role)}>
                      View
                    </button>
                    {canManage && role.editable ? (
                      <button type="button" className="btn btn--ghost btn--small" onClick={() => openEdit(role.role)}>
                        Edit
                      </button>
                    ) : null}
                    {canManage && role.role !== "platform_admin" ? (
                      <button type="button" className="btn btn--ghost btn--small" onClick={() => openDelete(role.role)}>
                        Delete
                      </button>
                    ) : null}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {viewing ? (
        <Modal title={`View — ${viewing.label}`} wide onClose={() => setViewingCode(null)}>
          <p className="timeline-meta" style={{ marginTop: 0 }}>
            <code>{viewing.role}</code>
            {" · "}
            {viewing.permissions.length} permissions
            {viewing.active_grants ? ` · ${viewing.active_grants} staff assigned` : ""}
          </p>
          <PermissionMatrix catalog={catalog} selected={viewing.permissions} readOnly />
          {canManage && viewing.editable ? (
            <div className="qv-actions" style={{ marginTop: "1rem" }}>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  setViewingCode(null);
                  openEdit(viewing.role);
                }}
              >
                Edit permissions
              </button>
            </div>
          ) : null}
        </Modal>
      ) : null}
      {editing ? (
        <Modal title={`Edit — ${editing.label}`} wide onClose={() => setEditingCode(null)}>
          <div className="qv-form admin-role-edit">
            <PermissionMatrix
              catalog={catalog}
              selected={selected}
              readOnly={false}
              onToggle={togglePermission}
            />
            <label>
              Reason
              <input value={reason} onChange={(event) => setReason(event.target.value)} maxLength={500} />
            </label>
            <button
              className="btn btn--primary"
              type="button"
              disabled={pending || reason.trim().length < 5}
              onClick={save}
            >
              {pending ? "Saving…" : "Save permissions"}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
      {addOpen ? (
        <Modal title="Add staff role" wide onClose={() => setAddOpen(false)}>
          <div className="qv-form admin-role-edit">
            <label>
              Display name
              <input
                autoFocus
                value={newLabel}
                onChange={(event) => setNewLabel(event.target.value)}
                maxLength={80}
                placeholder="e.g. Billing reviewer"
              />
            </label>
            <label>
              Role code
              <input
                value={codeTouched ? newCode : effectiveNewCode}
                onChange={(event) => {
                  setCodeTouched(true);
                  setNewCode(event.target.value);
                }}
                maxLength={40}
                placeholder="billing_reviewer"
              />
              <span className="admin-sub">Lowercase letters, numbers, and underscores.</span>
            </label>
            <PermissionMatrix
              catalog={catalog}
              selected={newPerms}
              readOnly={false}
              onToggle={toggleNewPermission}
            />
            <label>
              Reason
              <input value={addReason} onChange={(event) => setAddReason(event.target.value)} maxLength={500} />
            </label>
            <button
              className="btn btn--primary"
              type="button"
              disabled={
                pending ||
                addReason.trim().length < 5 ||
                newLabel.trim().length < 1 ||
                !/^[a-z][a-z0-9_]{1,38}$/.test(effectiveNewCode)
              }
              onClick={createRole}
            >
              {pending ? "Creating…" : "Create role"}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
          </div>
        </Modal>
      ) : null}
      {deleteRole ? (
        <Modal title={`Delete ${deleteRole.label}`} onClose={() => setDeleteTarget(null)}>
          <div className="qv-form">
            {deleteRole.deletable ? (
              <p className="timeline-meta">This role has no assignments. Deletion is permanent.</p>
            ) : (
              <p className="timeline-meta">
                This role cannot be deleted while assignments exist
                {deleteRole.active_grants
                  ? ` (${deleteRole.active_grants} active on Staff). Revoke them first, then try again.`
                  : deleteRole.revoked_grants
                    ? " (historical grants remain on record)."
                    : "."}
              </p>
            )}
            <label>
              Reason
              <input
                autoFocus
                value={deleteReason}
                onChange={(event) => setDeleteReason(event.target.value)}
                maxLength={500}
              />
            </label>
            <button
              className="btn btn--primary"
              type="button"
              disabled={pending || deleteReason.trim().length < 5}
              onClick={confirmDelete}
            >
              {pending ? "Deleting…" : "Delete role"}
            </button>
            {message ? <p className="timeline-meta">{message}</p> : null}
            {deleteAssignees?.length ? (
              <div className="audit-scroll" style={{ marginTop: "0.75rem" }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Person</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deleteAssignees.map((row) => (
                      <tr key={row.grant_id}>
                        <td>
                          <span className="audit-action">{row.email ?? "No email"}</span>
                          {row.display_name ? <span className="admin-sub">{row.display_name}</span> : null}
                        </td>
                        <td>{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}
