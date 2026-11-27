"use client";

import { useEffect, useState } from "react";
import { AccountActions } from "@/components/admin/AccountActions";
import { Modal } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";
import { adminCopyForRoute } from "@/modules/m4-locale";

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
  locale,
}: {
  userId: string;
  canManage: boolean;
  canDelete: boolean;
  locale: string;
}) {
  const [open, setOpen] = useState(false);
  const viewLabel = adminCopyForRoute(locale).actions.view;

  return (
    <>
      <button className="btn" type="button" onClick={() => setOpen(true)}>
        {viewLabel}
      </button>
      {open ? (
        <UserDetailModal
          userId={userId}
          canManage={canManage}
          canDelete={canDelete}
          locale={locale}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

function UserDetailModal({
  userId,
  canManage,
  canDelete,
  locale,
  onClose,
}: {
  userId: string;
  canManage: boolean;
  canDelete: boolean;
  locale: string;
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
          setError(body.error?.message ?? adminCopyForRoute(locale).userDetail.loadFailed);
          return;
        }
        setDetail(body);
      })
      .catch(() => {
        if (!cancelled) setError(adminCopyForRoute(locale).userDetail.loadFailed);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, locale]);

  const ui = adminCopyForRoute(locale);

  return (
    <Modal title={detail?.email ?? ui.common.account} wide onClose={onClose}>
      {error ? <p className="timeline-meta">{error}</p> : null}
      {!detail && !error ? <p className="timeline-meta">{ui.userDetail.loading}</p> : null}
      {detail ? (
        <>
          {detail.display_name ? <p className="audit-intro">{detail.display_name}</p> : null}
          <p className="timeline-meta">
            <StatusPill value={detail.status} locale={locale} />
            <span>
              {" "}
              · {ui.common.revision} {detail.revision}
            </span>
            {detail.is_platform_admin ? <span> · {ui.userDetail.platformAdmin}</span> : null}
          </p>
          <AccountActions
            locale={locale}
            userId={detail.id}
            status={detail.status}
            revision={detail.revision}
            canManage={canManage}
            canDelete={canDelete}
            onUpdated={(next) => setDetail({ ...detail, ...next })}
            onDeleted={onClose}
          />
          <section className="modal-section">
            <h3>{ui.users.membershipsPanel}</h3>
            {detail.memberships.length === 0 ? (
              <p className="timeline-meta">{ui.users.noMemberships}</p>
            ) : (
              detail.memberships.map((membership) => (
                <p key={membership.membership_id} className="timeline-meta">
                  {membership.firm_name} · {membership.role} · {membership.status}
                </p>
              ))
            )}
          </section>
          <section className="modal-section">
            <h3>{ui.users.entitlementsPanel}</h3>
            <p className="timeline-meta">{ui.users.entitlementsNote}</p>
            {detail.entitlements.length === 0 ? (
              <p className="timeline-meta">{ui.users.noEntitlements}</p>
            ) : (
              detail.entitlements.map((item) => (
                <p key={item.entitlement_id} className="timeline-meta">
                  {item.package_name} · {item.status}
                  {item.expires_at ? ` · ${ui.common.until} ${item.expires_at}` : ""}
                </p>
              ))
            )}
          </section>
        </>
      ) : null}
    </Modal>
  );
}
