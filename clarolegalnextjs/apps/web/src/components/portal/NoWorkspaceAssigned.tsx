import Link from "next/link";
import { PortalSignOutButton } from "@/components/auth/PortalSignOutButton";
import { CartIcon, LifebuoyIcon, MailIcon } from "@/components/icons/UiIcons";
import type { AppLanguage } from "@/lib/locale";
import { portalHomeCopy } from "@/modules/m4-locale/copy/portalHome";

type NoWorkspaceAssignedProps = {
  email: string | null;
  checkoutUrl: string | null;
  language?: AppLanguage;
  localePath?: string;
};

export function NoWorkspaceAssigned({
  email,
  checkoutUrl,
  language = "en",
  localePath = "en",
}: NoWorkspaceAssignedProps) {
  const copy = portalHomeCopy(language).noWorkspace;
  return (
    <section className="panel signin-panel no-workspace">
      <div className="panel-header no-workspace__header">
        <div className="portal-card-icon portal-card-icon--client no-workspace__icon" aria-hidden>
          §
        </div>
        <h2 className="signin-title">{copy.title}</h2>
        <p className="no-workspace__lead">{copy.lead}</p>
      </div>
      <div className="panel-body">
        {email ? (
          <div className="no-workspace__account">
            <span className="no-workspace__label">{copy.signedInLabel}</span>
            <span className="no-workspace__email">
              <MailIcon />
              <span>{email}</span>
            </span>
          </div>
        ) : null}
        <div>
          <p className="no-workspace__label">{copy.stepsTitle}</p>
          <p className="no-workspace__steps">{copy.steps}</p>
        </div>
        {checkoutUrl ? (
          <a className="btn btn--primary no-workspace__cta" href={checkoutUrl} rel="noopener noreferrer">
            <CartIcon />
            {copy.checkout}
          </a>
        ) : null}
        <Link className="no-workspace__support" href={`/${localePath}/support/access`}>
          <LifebuoyIcon />
          {copy.supportLink}
        </Link>
        <div className="no-workspace__footer">
          <p>{copy.wrongAccount}</p>
          <PortalSignOutButton language={language} />
        </div>
      </div>
    </section>
  );
}
