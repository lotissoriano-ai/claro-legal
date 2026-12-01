/**
 * PropelAuth session on localhost: sign-in mints __pa_* → userinfo → logout clears session.
 * Requires: SMOKE_EMAIL, SMOKE_PASSWORD, running web at SMOKE_BASE_URL
 *
 *   set SMOKE_EMAIL=you@example.com
 *   set SMOKE_PASSWORD=...
 *   node scripts/propelauth-session-cycle.mjs
 */

const base = process.env.SMOKE_BASE_URL?.trim() || "http://localhost:3000";
const email = process.env.SMOKE_EMAIL?.trim();
const password = process.env.SMOKE_PASSWORD ?? "";

function parseSetCookies(headers) {
  const jar = [];
  const raw = typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];
  for (const line of raw) {
    jar.push(line.split(";")[0]);
  }
  const legacy = headers.get("set-cookie");
  if (legacy && jar.length === 0) jar.push(legacy.split(";")[0]);
  return jar;
}

function cookieHeader(parts) {
  return parts.filter(Boolean).join("; ");
}

function mergeCookies(existing, incoming) {
  const map = new Map();
  for (const line of [...existing, ...incoming]) {
    map.set(line.split("=")[0], line);
  }
  return [...map.values()];
}

async function main() {
  if (!email || !password) {
    console.error("Set SMOKE_EMAIL and SMOKE_PASSWORD.");
    process.exit(2);
  }

  const signInPage = await fetch(`${base}/en/sign-in?return_to_path=%2Fen%2Fadmin%2Fdashboard`, {
    redirect: "manual",
  });
  const pageLocation = signInPage.headers.get("location") ?? "";
  const noHostedRedirect = !/propelauth(test)?\.com/i.test(pageLocation);

  let jar = [];
  const login = await fetch(`${base}/api/auth/password-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const loginBody = await login.json().catch(() => ({}));
  jar = mergeCookies(jar, parseSetCookies(login.headers));
  const hasPaCookies = jar.some((c) => c.startsWith("__pa_at=") || c.startsWith("__pa_rt="));

  const userinfo = await fetch(`${base}/api/auth/userinfo`, {
    headers: { cookie: cookieHeader(jar) },
  });
  const userPayload = userinfo.ok ? await userinfo.json().catch(() => ({})) : {};
  const userEmail =
    userPayload?.email ??
    userPayload?.user?.email ??
    userPayload?.userinfo?.email ??
    null;

  const logout = await fetch(`${base}/api/auth/logout`, {
    method: "POST",
    redirect: "manual",
    headers: { cookie: cookieHeader(jar) },
  });
  jar = mergeCookies(jar, parseSetCookies(logout.headers));

  const afterLogout = await fetch(`${base}/api/auth/userinfo`, {
    headers: { cookie: cookieHeader(jar) },
  });

  const ok =
    noHostedRedirect &&
    signInPage.status === 200 &&
    login.status === 200 &&
    loginBody.login_state === "Finished" &&
    hasPaCookies &&
    userinfo.status === 200 &&
    Boolean(userEmail) &&
    afterLogout.status === 401;

  console.log(
    JSON.stringify(
      {
        ok,
        noHostedRedirect,
        signInStatus: signInPage.status,
        login: { status: login.status, login_state: loginBody.login_state, hasPaCookies },
        userinfo: { status: userinfo.status, email: userEmail },
        logout: { status: logout.status },
        userinfoAfterLogout: afterLogout.status,
      },
      null,
      2,
    ),
  );

  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});