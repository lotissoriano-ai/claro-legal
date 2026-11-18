/** Smoke checks for Claro-hosted sign-in (run with web on localhost:3000). */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";

async function main() {
  const page = await fetch(`${base}/en/sign-in`);
  if (!page.ok) {
    throw new Error(`sign-in page: ${page.status}`);
  }
  const html = await page.text();
  if (!html.includes("Sign in") || !html.includes("signin-form")) {
    throw new Error("sign-in page markup missing");
  }

  const state = await fetch(`${base}/api/auth/fe/login_state`, {
    headers: { "X-CSRF-Token": "-.-" },
  });
  if (!state.ok) {
    throw new Error(`login_state proxy: ${state.status}`);
  }
  const body = await state.json();
  if (!body.login_state) {
    throw new Error(`login_state body unexpected: ${JSON.stringify(body)}`);
  }

  const loginRedirect = await fetch(`${base}/api/auth/login?return_to_path=%2F`, { redirect: "manual" });
  if (loginRedirect.status !== 307 && loginRedirect.status !== 302) {
    throw new Error(`login redirect: ${loginRedirect.status}`);
  }
  const location = loginRedirect.headers.get("location") || "";
  if (!location.includes("/en/sign-in")) {
    throw new Error(`login redirect location unexpected: ${location}`);
  }
  if (!location.includes("return_to_path")) {
    throw new Error(`login redirect should include return_to_path: ${location}`);
  }
  if (!location.includes("%2Fen%2Fdashboard") && !location.includes("/en/dashboard")) {
    throw new Error(`login redirect should default to dashboard: ${location}`);
  }
  if (location.includes("0.0.0.0")) {
    throw new Error(`login redirect must not use 0.0.0.0: ${location}`);
  }
  if (location.startsWith("http") && !location.startsWith(`${base}/`)) {
    throw new Error(`login redirect origin must match ${base}: ${location}`);
  }

  console.log("ok sign-in smoke", { login_state: body.login_state });
}

main().catch((error) => {
  console.error(error.message || error);
  process.exit(1);
});