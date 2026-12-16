/**
 * E2E: Claro forgot-password API → PropelAuth reset email.
 * Set SMOKE_BASE_URL (default http://localhost:3000), SMOKE_FORGOT_EMAIL, optional SMOKE_LOCALE=en|es
 */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";
const email = process.env.SMOKE_FORGOT_EMAIL?.trim() || process.env.SMOKE_EMAIL?.trim();
const locale = (process.env.SMOKE_LOCALE?.trim() || "en").toLowerCase().startsWith("es") ? "es" : "en";

async function main() {
  if (!email) {
    throw new Error("Set SMOKE_FORGOT_EMAIL or SMOKE_EMAIL");
  }

  const res = await fetch(`${base}/api/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, locale }),
  });
  const body = await res.json().catch(() => ({}));
  const ok = res.status === 200 && body.email_sent !== false;
  console.log(
    JSON.stringify(
      {
        ok,
        status: res.status,
        locale: body.locale ?? locale,
        email_sent: body.email_sent,
        message: body.message,
      },
      null,
      2,
    ),
  );
  if (!ok) {
    process.exit(1);
  }
  console.log("Check inbox for PropelAuth reset email (dashboard templates must be configured).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});