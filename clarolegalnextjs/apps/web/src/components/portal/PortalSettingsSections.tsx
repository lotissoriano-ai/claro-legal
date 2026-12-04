"use client";

import Link from "next/link";
import { useUser } from "@propelauth/nextjs/client";
import { roleLabel } from "@/components/admin/staffRoles";
import { languageOf, portalSettingsCopy } from "@/modules/m4-locale";

export function PortalAccountPanel({
  locale,
  email: emailOverride,
  staffRoles,
}: {
  locale: string;
  email?: string | null;
  staffRoles?: readonly string[];
}) {
  const lang = languageOf(locale);
  const s = portalSettingsCopy(lang);
  const auth = useUser();
  const email = emailOverride ?? auth.user?.email ?? null;

  return (
    <div className="signin-form">
      <dl className="fact-grid" style={{ margin: 0 }}>
        <div>
          <dt>{s.accountEmailLabel}</dt>
          <dd>{email?.trim() || s.accountNoEmail}</dd>
        </div>
        {staffRoles && staffRoles.length > 0 ? (
          <div>
            <dt>{s.accountStaffRolesLabel}</dt>
            <dd>{staffRoles.map((r) => roleLabel(r, undefined, lang)).join(", ")}</dd>
          </div>
        ) : null}
      </dl>
      <p className="timeline-meta" style={{ margin: "0.75rem 0 0" }}>
        {s.accountPasswordLead}{" "}
        <Link className="admin-link" href={`/${locale}/forgot-password`}>
          {s.accountPasswordLink}
        </Link>
      </p>
    </div>
  );
}

export function PortalCommunicationPanel({ locale }: { locale: string }) {
  const s = portalSettingsCopy(languageOf(locale));
  return (
    <div className="signin-form">
      <p className="timeline-meta" style={{ margin: 0 }}>
        {s.communicationLead}
      </p>
      <p className="timeline-meta" style={{ margin: "0.65rem 0 0" }}>
        <strong>{s.communicationComingSoon}</strong>
      </p>
      <p className="timeline-meta" style={{ margin: "0.65rem 0 0" }}>
        {s.communicationPrivacy}
      </p>
    </div>
  );
}