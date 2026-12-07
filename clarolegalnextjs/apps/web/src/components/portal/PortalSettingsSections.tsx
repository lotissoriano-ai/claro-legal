"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useUser } from "@propelauth/nextjs/client";
import { roleLabel } from "@/components/admin/staffRoles";
import { languageOf, portalSettingsCopy } from "@/modules/m4-locale";

export function PortalSettingsGrid({ children }: { children: ReactNode }) {
  return <div className="portal-settings"><div className="portal-settings__grid">{children}</div></div>;
}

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
    <div className="portal-settings-account">
      <dl className="portal-settings-fields">
        <div className="portal-settings-field portal-settings-field--wide">
          <dt>{s.accountEmailLabel}</dt>
          <dd className="portal-settings-value">{email?.trim() || s.accountNoEmail}</dd>
        </div>
        {staffRoles && staffRoles.length > 0 ? (
          <div className="portal-settings-field">
            <dt>{s.accountStaffRolesLabel}</dt>
            <dd>
              <ul className="portal-settings-tags">
                {staffRoles.map((r) => (
                  <li key={r} className="portal-settings-tag">
                    {roleLabel(r, undefined, lang)}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ) : null}
      </dl>
      <div className="portal-settings-actions">
        <p className="portal-settings-note">{s.accountPasswordLead}</p>
        <Link className="btn btn--small" href={`/${locale}/forgot-password`}>
          {s.accountPasswordLink}
        </Link>
      </div>
    </div>
  );
}

export function PortalCommunicationPanel({ locale }: { locale: string }) {
  const s = portalSettingsCopy(languageOf(locale));
  return (
    <div className="portal-settings-notify">
      <p className="portal-settings-lead">{s.communicationLead}</p>
      <div className="portal-settings-callout">
        <span className="portal-settings-badge">{s.communicationSoonBadge}</span>
        <p>{s.communicationComingSoon}</p>
      </div>
      <p className="portal-settings-footnote">{s.communicationPrivacy}</p>
    </div>
  );
}