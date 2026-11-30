import Link from "next/link";
import { PortalSignOutButton } from "@/components/auth/PortalSignOutButton";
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
    <div className="portal-grid">
      <article className="portal-card portal-card--static">
        <div className="portal-card-icon portal-card-icon--client" aria-hidden>
          §
        </div>
        <h2>{copy.title}</h2>
        <p>{email ? copy.signedInAs(email) : copy.signedInGeneric}</p>
        <p>{copy.purchaseHint}</p>
        <p className="timeline-meta" style={{ marginBottom: "1rem" }}>
          {copy.wrongAccount}
        </p>
        <div className="portal-card-actions">
          {checkoutUrl ? (
            <a className="btn btn--primary" href={checkoutUrl} rel="noopener noreferrer">
              {copy.checkout}
            </a>
          ) : null}
          <PortalSignOutButton language={language} className="btn btn--quiet" />
          <Link className="portal-card-link portal-card-link--solo" href={`/${localePath}/support/access`}>
            {copy.supportLink} <span aria-hidden>→</span>
          </Link>
        </div>
      </article>
    </div>
  );
}