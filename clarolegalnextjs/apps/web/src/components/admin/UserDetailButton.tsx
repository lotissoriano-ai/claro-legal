"use client";

import { useEffect, useState } from "react";
import { AccountActions } from "@/components/admin/AccountActions";
import { Modal } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";

type Membership = {
  membership_id: string;
  firm_name?: string;
  role: string;
  status: string;
};

type Entitlement = {
  entitlement_id: string;
  package_name: string;
  status: string;
  expires_at: string | null;
};

type UserDetail = {
  id: string;
  email: string | null;
  display_name: string | null;
  status: string;
  revision: number;
  is_platform_admin: boolean;
  memberships: Membership[];
  entitlements: Entitlement[];
};

export function UserDetailButton({
  userId,
  canManage,
  canDelete,
}: {
  userId: string;
  canManage: boolean;
  canDelete: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className="btn" type="button" onClick={() => setOpen(true)}>
        View
      </button>
      {open ? (
        <UserDetailModal userId={userId} canManage={canManage} canDelete={canDelete} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}

function UserDetailModal({
  userId,
  canManage,
  canDelete,
  onClose,
}: {
  userId: string;
  canManage: boolean;
  canDelete: boolean;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/admin/access/users/${userId}`, {
      headers: { "x-claro-csrf": "1" },
      cache: "no-store",
    })
      .then(async (response) => {
        const body = (await response.json().catch(() => ({}))) as UserDetail & { error?: { message?: string } };
        if (cancelled) return;
        if (!response.ok) {
          setError(body.error?.message ?? "This account could not be loaded.");
          return;
        }
        setDetail(body);
      })
      .catch(() => {
        if (!cancelled) setError("This account could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  return (
    <Modal title={detail?.email ?? "Account"} wide onClose={onClose}>
      {error ? <p className="timeline-meta">{error}</p> : null}
      {!detail && !error ? <p className="timeline-meta">Loading this account…</p> : null}
      {detail ? (
        <>
          {detail.display_name ? <p className="audit-intro">{detail.display_name}</p> : null}
          <p className="timeline-meta">
            <StatusPill value={detail.status} />
            <span> · revision {detail.revision}</span>
            {detail.is_platform_admin ? <span> · platform administrator</span> : null}
          </p>
          <AccountActions
            userId={detail.id}
            status={detail.status}
            revision={detail.revision}
            canManage={canManage}
            canDelete={canDelete}
            onUpdated={(next) => setDetail({ ...detail, ...next })}
            onDeleted={onClose}
          />
          <section className="modal-section">
            <h3>Firm memberships</h3>
            {detail.memberships.length === 0 ? (
              <p className="timeline-meta">No firm memberships.</p>
            ) : (
              detail.memberships.map((membership) => (
                <p key={membership.membership_id} className="timeline-meta">
                  {membership.firm_name} · {membership.role} · {membership.status}
                </p>
              ))
            )}
          </section>
          <section className="modal-section">
            <h3>Entitlements</h3>
            <p className="timeline-meta">Application access only. Purchases are managed in WooCommerce.</p>
            {detail.entitlements.length === 0 ? (
              <p className="timeline-meta">No entitlements.</p>
            ) : (
              detail.entitlements.map((item) => (
                <p key={item.entitlement_id} className="timeline-meta">
                  {item.package_name} · {item.status}
                  {item.expires_at ? ` · until ${item.expires_at}` : ""}
                </p>
              ))
            )}
          </section>
        </>
      ) : null}
    </Modal>
  );
}
