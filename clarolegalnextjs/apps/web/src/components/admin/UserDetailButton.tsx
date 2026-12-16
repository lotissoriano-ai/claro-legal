"use client";

import { useEffect, useState } from "react";
import { AccountActions } from "@/components/admin/AccountActions";
import { Modal, ModalFetchLoader } from "@/components/admin/Modal";
import { StatusPill } from "@/components/admin/StatusPill";
import { accessLabel } from "@/lib/adminPortalAccess";
import type { AdminEntitlement, AdminMembership, AdminUser } from "@/lib/adminTypes";
import { adminCopyForRoute, adminRouteLanguage } from "@/modules/m4-locale";

type UserDetail = AdminUser & {
  locale?: string | null;
  staff_roles?: string[];
  memberships: AdminMembership[];
  entitlements: AdminEntitlement[];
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
  const c = adminCopyForRoute(locale);

  return (
    <>
      <button className="btn btn--small" type="button" onClick={() => setOpen(true)}>
        {c.users.viewUserDetail}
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setDetail(null);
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
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId, locale]);

  const ui = adminCopyForRoute(locale);
  const modalTitle = loading ? ui.common.account : (detail?.email ?? ui.common.account);

  return (
    <Modal title={modalTitle} wide loading={loading} titleClassName="modal-title--lead" onClose={onClose}>
      {loading ? <ModalFetchLoader message={ui.userDetail.loading} /> : null}
      {!loading && error ? <p className="timeline-meta">{error}</p> : null}
      {!loading && detail ? (
        <div className="modal-body-content--loaded">
          <section className="modal-section">
            <dl className="timeline-meta" style={{ margin: 0, display: "grid", gap: "0.35rem" }}>
              <div>
                <dt style={{ fontWeight: 600 }}>{ui.users.colName}</dt>
                <dd style={{ margin: 0 }}>{detail.display_name?.trim() || ui.common.unassigned}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600 }}>{ui.userDetail.userId}</dt>
                <dd style={{ margin: 0, fontFamily: "monospace", fontSize: "0.9em" }}>{detail.id}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600 }}>{ui.userDetail.language}</dt>
                <dd style={{ margin: 0 }}>{(detail.locale || "en").toUpperCase()}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600 }}>{ui.userDetail.portalAccess}</dt>
                <dd style={{ margin: 0 }}>{accessLabel(detail, adminRouteLanguage(locale))}</dd>
              </div>
              <div>
                <dt style={{ fontWeight: 600 }}>{ui.users.colStatus}</dt>
                <dd style={{ margin: 0 }}>
                  <StatusPill value={detail.status} locale={locale} />
                  <span>
                    {" "}
                    · {ui.common.revision} {detail.revision}
                  </span>
                  {detail.is_platform_admin ? <span> · {ui.userDetail.platformAdmin}</span> : null}
                </dd>
              </div>
              {detail.has_firm ? (
                <div>
                  <dt style={{ fontWeight: 600 }}>{ui.users.colLawFirm}</dt>
                  <dd style={{ margin: 0 }}>{detail.primary_firm_name ?? ui.common.unassigned}</dd>
                </div>
              ) : null}
              {detail.has_firm ? (
                <div>
                  <dt style={{ fontWeight: 600 }}>{ui.userDetail.firmClients}</dt>
                  <dd style={{ margin: 0 }}>{detail.firm_client_count ?? 0}</dd>
                </div>
              ) : null}
            </dl>
          </section>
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
            <h3>{ui.userDetail.staffRoles}</h3>
            {!detail.staff_roles?.length ? (
              <p className="timeline-meta">{ui.userDetail.noStaffRoles}</p>
            ) : (
              detail.staff_roles.map((role) => (
                <p key={role} className="timeline-meta">
                  {role}
                </p>
              ))
            )}
          </section>
          <section className="modal-section">
            <h3>{ui.users.membershipsPanel}</h3>
            {detail.memberships.length === 0 ? (
              <p className="timeline-meta">{ui.users.noMemberships}</p>
            ) : (
              detail.memberships.map((membership) => (
                <p key={membership.membership_id} className="timeline-meta">
                  {membership.firm_name ?? membership.firm_id} · {membership.role} · {membership.status}
                  {membership.firm_status
                    ? ` · ${ui.userDetail.membershipFirmStatus}: ${membership.firm_status}`
                    : null}
                  {membership.revision != null ? ` · ${ui.common.revision} ${membership.revision}` : null}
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
                  {item.matter_id ? ` · ${ui.userDetail.matterId}: ${item.matter_id}` : ""}
                  {item.client_name ? ` · ${item.client_name}` : ""}
                </p>
              ))
            )}
          </section>
        </div>
      ) : null}
    </Modal>
  );
}