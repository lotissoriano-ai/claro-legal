"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useUser } from "@propelauth/nextjs/client";
import { roleLabel } from "@/components/admin/staffRoles";
import { CustomerDisplayNameControl } from "@/components/portal/CustomerDisplayNameControl";
import { CustomerMobilePhoneControl } from "@/components/portal/CustomerMobilePhoneControl";
import { PreferredLanguageControl } from "@/components/portal/PreferredLanguageControl";
import { languageOf, portalSettingsCopy } from "@/modules/m4-locale";
import type { AppLanguage } from "@/lib/locale";

export function PortalSettingsGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const gridClass = `portal-settings__grid${className ? ` ${className}` : ""}`;
  return (
    <div className="portal-settings">
      <div className={gridClass}>{children}</div>
    </div>
  );
}

export function PortalAccountPanel({
  locale,
  email: emailOverride,
  staffRoles,
  showMobilePhone,
  mobilePhone,
  showDisplayName,
  displayName,
}: {
  locale: string;
  email?: string | null;
  staffRoles?: readonly string[];
  showMobilePhone?: boolean;
  mobilePhone?: string | null;
  showDisplayName?: boolean;
  displayName?: string | null;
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
      {showDisplayName ? (
        <CustomerDisplayNameControl
          initial={displayName}
          labels={{
            label: s.accountNameLabel,
            hint: s.accountNameHint,
            placeholder: s.accountNamePlaceholder,
            save: s.accountNameSave,
            saved: s.accountNameSaved,
            error: s.accountNameError,
            invalid: s.accountNameInvalid,
            clear: s.accountNameClear,
          }}
        />
      ) : null}
      {showMobilePhone ? (
        <CustomerMobilePhoneControl
          initial={mobilePhone}
          labels={{
            label: s.accountMobileLabel,
            hint: s.accountMobileHint,
            placeholder: s.accountMobilePlaceholder,
            save: s.accountMobileSave,
            saved: s.accountMobileSaved,
            error: s.accountMobileError,
            invalid: s.accountMobileInvalid,
            clear: s.accountMobileClear,
          }}
        />
      ) : null}
      <div className="portal-settings-actions">
        <p className="portal-settings-note">{s.accountPasswordLead}</p>
        <Link className="btn btn--small" href={`/${locale}/forgot-password`}>
          {s.accountPasswordLink}
        </Link>
      </div>
    </div>
  );
}

export function PortalCommunicationPanel({
  locale,
  preferredLocale,
  showWhatsappLink,
}: {
  locale: string;
  /** Saved account locale; falls back to URL locale so client, firm, and staff always get the toggle. */
  preferredLocale?: AppLanguage;
  showWhatsappLink?: boolean;
}) {
  const lang = languageOf(locale);
  const s = portalSettingsCopy(lang);
  const initial = preferredLocale ?? lang;
  return (
    <div className="portal-settings-notify">
      <p className="portal-settings-notify__intro">{s.communicationLead}</p>
      <PreferredLanguageControl
        initial={initial}
        localeLabel={s.communicationPreferredLanguageLabel}
        localeHint={s.communicationPreferredLanguageHint}
        saved={s.communicationPreferredLanguageSaved}
        error={s.communicationPreferredLanguageError}
      />
      {showWhatsappLink ? (
        <div className="portal-settings-actions">
          <Link className="btn btn--small" href={`/${locale}/account/whatsapp`}>
            {s.communicationWhatsappLink}
          </Link>
          <p className="portal-settings-note">{s.communicationWhatsappHint}</p>
        </div>
      ) : null}
      <p className="portal-settings-notify__privacy">{s.communicationPrivacy}</p>
    </div>
  );
}