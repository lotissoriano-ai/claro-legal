import Link from "next/link";

type NoWorkspaceAssignedProps = {
  email: string | null;
  checkoutUrl: string | null;
};

export function NoWorkspaceAssigned({ email, checkoutUrl }: NoWorkspaceAssignedProps) {
  return (
    <div className="portal-grid">
      <article className="portal-card portal-card--static">
        <div className="portal-card-icon portal-card-icon--client" aria-hidden>
          §
        </div>
        <h2>No active purchase for this account</h2>
        <p>
          {email ? (
            <>
              You are signed in as <strong>{email}</strong>, but we do not see a completed purchase linked to this
              account yet.
            </>
          ) : (
            <>You are signed in, but we do not see a completed purchase linked to this account yet.</>
          )}
        </p>
        <p>
          Complete checkout on the Claro store using this same email, then open the <strong>Start your matter</strong>{" "}
          link from your confirmation email. Access usually appears within a minute after payment.
        </p>
        <div className="portal-card-actions">
          {checkoutUrl ? (
            <a className="btn btn--primary" href={checkoutUrl} rel="noopener noreferrer">
              Go to checkout
            </a>
          ) : null}
          <Link className="portal-card-link portal-card-link--solo" href="/en/support/access">
            Paid but can&apos;t get in? <span aria-hidden>→</span>
          </Link>
        </div>
      </article>
    </div>
  );
}